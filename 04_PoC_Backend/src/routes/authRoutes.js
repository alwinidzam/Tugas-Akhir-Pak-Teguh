import { ROLE_PERMISSIONS, ROLES, signToken } from "../middleware/authJwt.js";

function enrichPatientUser(user, encounterRepo) {
  if (!user.patientId) return user;
  const linkedIds = Array.isArray(user.linkedPatientIds) && user.linkedPatientIds.length > 0
    ? user.linkedPatientIds
    : [user.patientId];
  const familyProfiles = linkedIds
    .map((pid) => encounterRepo.findPatient(pid))
    .filter(Boolean)
    .map((p) => ({
      patientId: p.patientId,
      fullName: p.fullName,
      relation: p.relation || (p.patientId === user.patientId ? "Saya Sendiri" : "Anggota Keluarga"),
      birthDate: p.birthDate || null,
      weightKg: p.weightKg || null,
      gender: p.gender || "L",
      payerType: p.payerType || "UMUM",
      bpjsNumber: p.bpjsNumber || null,
      allergies: [...(p.allergies || [])],
    }));
  const primary = encounterRepo.findPatient(user.patientId);
  return {
    ...user,
    linkedPatientIds: linkedIds,
    allergies: primary?.allergies || [],
    familyProfiles,
  };
}

export async function handleAuthAndAdminRoutes(ctx, req, res, url, method, pathname, ip) {
  const {
    jwtSecret,
    allowTestReset,
    userRepo,
    encounterRepo,
    inventoryRepo,
    prescriptionRepo,
    billingObserver,
    auditObserver,
    executiveService,
    rateLimiter,
    pinRateLimiter,
    revokedTokens,
    sseTickets,
    guard,
    sendJson,
    readJsonBody,
    seedOperationalShowcase,
    writeSnapshotNow,
  } = ctx;

  // Health & Public Waiting-Room Queue Display
  if (method === "GET" && pathname === "/health") {
    sendJson(res, 200, {
      status: "UP",
      service: "fons-vitae-simrs-core",
      rolesSupported: Object.values(ROLES),
      timestamp: new Date().toISOString(),
    });
    return true;
  }

  if (method === "GET" && pathname === "/api/queue/display") {
    sendJson(res, 200, {
      status: "OK",
      hospital: "Fons Vitae Foundation",
      data: encounterRepo.getPublicQueueDisplay(),
    });
    return true;
  }

  if (method === "GET" && pathname === "/api/public/clinics") {
    const clinics = encounterRepo.listClinics();
    const schedules = encounterRepo.listSchedules();
    const merged = clinics.map((c) => {
      const s = schedules.find((sch) => sch.clinicId === c.clinicId);
      return {
        id: c.clinicId,
        name: c.clinicName,
        category: c.category || "Umum & Gigi",
        doctor: s?.doctorName || "-",
        session: s?.session || "Pagi",
        status: c.status || "LIVE",
        quota: s?.quotaRemaining ?? 10,
        fee: c.consultationFeeIdr,
        room: c.room,
        desc: c.desc || "",
        scheduleId: s?.scheduleId || null,
      };
    });
    sendJson(res, 200, { status: "OK", data: merged });
    return true;
  }

  // Unified Authoritative Login
  if (method === "POST" && pathname === "/api/auth/login") {
    const body = await readJsonBody(req);
    const identifier = String(body.identifier || body.email || body.username || "").trim();
    const password = String(body.password || "");
    const limiterKey = `${ip}:${identifier.toLowerCase()}`;
    const limitCheck = rateLimiter.check(limiterKey);
    if (!limitCheck.allowed) {
      auditObserver.record({
        actorId: identifier || "UNKNOWN",
        role: "anonymous",
        action: "AUTH_LOGIN_LOCKED",
        resourceType: "AUTH",
        status: "RATE_LIMITED_429",
        detail: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${limitCheck.retryAfterSec} detik.`,
        ip,
      });
      sendJson(res, 429, {
        error: "TOO_MANY_ATTEMPTS",
        message: `Akun dikunci sementara. Coba lagi dalam ${limitCheck.retryAfterSec} detik.`,
      });
      return true;
    }

    const user = userRepo.authenticate(identifier, password);
    if (!user) {
      rateLimiter.recordFailure(limiterKey);
      auditObserver.record({
        actorId: identifier || "UNKNOWN",
        role: "anonymous",
        action: "AUTH_LOGIN_FAILED",
        resourceType: "AUTH",
        status: "UNAUTHORIZED_401",
        detail: "Email/NIP/No. RM atau kata sandi salah",
        ip,
      });
      sendJson(res, 401, {
        error: "INVALID_CREDENTIALS",
        message: "Email / NIP / No. RM atau kata sandi tidak valid.",
      });
      return true;
    }

    rateLimiter.reset(limiterKey);
    const token = signToken(
      {
        sub: user.userId,
        fullName: user.fullName,
        role: user.role,
        unitId: user.unitId,
        unitName: user.unitName,
        patientId: user.patientId,
        linkedPatientIds: user.linkedPatientIds || (user.patientId ? [user.patientId] : []),
      },
      jwtSecret,
      7200,
    );
    auditObserver.record({
      actorId: user.userId,
      role: user.role,
      action: "AUTH_LOGIN",
      resourceType: "AUTH",
      resourceId: user.userId,
      detail: `Masuk portal terverifikasi (${user.unitName})`,
      ip,
    });
    sendJson(res, 200, {
      tokenType: "Bearer",
      expiresIn: 7200,
      accessToken: token,
      user: enrichPatientUser(user, encounterRepo),
    });
    return true;
  }

  if (method === "POST" && pathname === "/api/auth/register-patient") {
    const body = await readJsonBody(req);
    const patient = encounterRepo.registerPatient(body);
    const user = userRepo.createUser({
      email: body.email,
      nip: patient.patientId,
      patientId: patient.patientId,
      fullName: patient.fullName,
      role: ROLES.PASIEN,
      password: body.password,
    });
    auditObserver.record({
      actorId: user.userId,
      role: ROLES.PASIEN,
      action: "PATIENT_SELF_REGISTER",
      resourceType: "PATIENT",
      resourceId: patient.patientId,
      detail: `Registrasi mandiri pasien ${patient.fullName} (${patient.payerType})`,
      ip,
    });
    sendJson(res, 201, { status: "CREATED", data: { user: enrichPatientUser(user, encounterRepo), patient } });
    return true;
  }

  if (method === "GET" && pathname === "/api/auth/me") {
    const user = guard(req, res, [], "AUTH_ME", "AUTH");
    if (!user) return true;
    const profile = userRepo.findById(user.sub) || user;
    sendJson(res, 200, { status: "OK", data: enrichPatientUser(profile, encounterRepo) });
    return true;
  }

  if (method === "POST" && pathname === "/api/auth/logout") {
    const user = guard(req, res, [], "AUTH_LOGOUT", "AUTH");
    if (!user) return true;
    revokedTokens.revoke(user.jti, user.exp);
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "AUTH_LOGOUT",
      resourceType: "AUTH",
      resourceId: user.sub,
      detail: "Keluar dari sesi portal (token JWT dicabut server)",
      ip,
    });
    sendJson(res, 200, { status: "LOGGED_OUT" });
    return true;
  }

  if (method === "POST" && pathname === "/api/auth/change-password") {
    const user = guard(req, res, [], "AUTH_PASSWORD_CHANGED", "AUTH");
    if (!user) return true;
    const body = await readJsonBody(req);
    const updated = userRepo.changeCredentials(user.sub, {
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
      newPin: body.newPin,
    });
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "AUTH_PASSWORD_CHANGED",
      resourceType: "AUTH",
      resourceId: user.sub,
      detail: body.newPin ? "Pembaruan kata sandi / PIN klinis akun" : "Pembaruan kata sandi akun",
      ip,
    });
    sendJson(res, 200, { status: "UPDATED", data: updated });
    return true;
  }

  // Single-Use Ephemeral SSE Ticket (prevents leaking long-lived JWT in EventSource URL)
  if (method === "POST" && pathname === "/api/events/ticket") {
    const user = guard(req, res, [], "SSE_TICKET_ISSUE", "EVENTS");
    if (!user) return true;
    const issued = sseTickets.issue(user);
    sendJson(res, 200, { status: "OK", data: issued });
    return true;
  }

  // Real-Time SSE Notifications (Role & Family Ownership Filtered)
  if (method === "GET" && pathname === "/api/events/stream") {
    const user = guard(req, res, [], "SSE_CONNECT", "EVENTS");
    if (!user) return true;
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Content-Type-Options": "nosniff",
    });
    res.write(`event: CONNECTED\ndata: ${JSON.stringify({ role: user.role, unitId: user.unitId })}\n\n`);
    const unregister = auditObserver.registerSseClient({
      res,
      role: user.role,
      userId: user.sub,
      patientId: user.patientId,
      linkedPatientIds: user.linkedPatientIds || (user.patientId ? [user.patientId] : []),
    });
    req.on("close", unregister);
    return true;
  }

  // Master Clinics & Schedules
  if (method === "GET" && pathname === "/api/clinics") {
    const user = guard(req, res, [], "CLINICS_LIST", "MASTER");
    if (!user) return true;
    sendJson(res, 200, { status: "OK", data: encounterRepo.listClinics() });
    return true;
  }

  if (method === "GET" && pathname === "/api/schedules") {
    const user = guard(req, res, [], "SCHEDULES_LIST", "MASTER");
    if (!user) return true;
    sendJson(res, 200, { status: "OK", data: encounterRepo.listSchedules() });
    return true;
  }

  if (method === "POST" && pathname === "/api/admin/schedules") {
    const user = guard(req, res, [ROLES.ADMIN], "SCHEDULE_UPSERT", "MASTER");
    if (!user) return true;
    const body = await readJsonBody(req);
    const saved = encounterRepo.upsertSchedule(body);
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "SCHEDULE_UPSERT",
      resourceType: "SCHEDULE",
      resourceId: saved.scheduleId,
      detail: `Jadwal ${saved.doctorName} (${saved.clinicName}) kuota ${saved.quotaMax}`,
      ip,
    });
    sendJson(res, 201, { status: "SAVED", data: saved });
    return true;
  }

  // Admin: User & RBAC Management + Immutable Audit Trail
  if (method === "GET" && pathname === "/api/admin/users") {
    const user = guard(req, res, [ROLES.ADMIN], "USERS_LIST", "USER");
    if (!user) return true;
    sendJson(res, 200, {
      status: "OK",
      roles: ROLE_PERMISSIONS,
      data: userRepo.listUsers(),
    });
    return true;
  }

  if (method === "POST" && pathname === "/api/admin/users") {
    const user = guard(req, res, [ROLES.ADMIN], "USER_CREATE", "USER");
    if (!user) return true;
    const body = await readJsonBody(req);
    const created = userRepo.createUser(body);
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "USER_CREATE",
      resourceType: "USER",
      resourceId: created.userId,
      detail: `Akun baru ${created.email} dengan role ${created.role}`,
      ip,
    });
    sendJson(res, 201, { status: "CREATED", data: created });
    return true;
  }

  const adminUserMatch = pathname.match(/^\/api\/admin\/users\/([A-Za-z0-9_-]+)$/);
  if (method === "PATCH" && adminUserMatch) {
    const user = guard(req, res, [ROLES.ADMIN], "USER_UPDATE", "USER", adminUserMatch[1]);
    if (!user) return true;
    const body = await readJsonBody(req);
    if (adminUserMatch[1] === user.sub && body.active === false) {
      sendJson(res, 400, {
        error: "SELF_LOCKOUT_FORBIDDEN",
        message: "Admin tidak dapat menonaktifkan akunnya sendiri saat sesi sedang aktif.",
      });
      return true;
    }
    const targetAcc = userRepo.findById(adminUserMatch[1]);
    if (targetAcc?.role === ROLES.DIREKTUR && body.active === false) {
      sendJson(res, 403, {
        error: "EXECUTIVE_PROTECTED",
        message: "Akun Direksi Rumah Sakit dilindungi dan memerlukan otorisasi dewan untuk penonaktifan.",
      });
      return true;
    }
    const updated = userRepo.updateUserStatus(adminUserMatch[1], body);
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "USER_UPDATE",
      resourceType: "USER",
      resourceId: updated.userId,
      detail: `Status aktif=${updated.active}, role=${updated.role}`,
      ip,
    });
    sendJson(res, 200, { status: "UPDATED", data: updated });
    return true;
  }

  if (method === "GET" && pathname === "/api/audit-logs") {
    const user = guard(req, res, [ROLES.ADMIN], "AUDIT_READ", "AUDIT");
    if (!user) return true;
    const limit = Number(url.searchParams.get("limit") || 100);
    const breakGlassOnly = url.searchParams.get("breakGlass") === "true";
    sendJson(res, 200, {
      status: "OK",
      integrity: auditObserver.verifyChainIntegrity(),
      summary: auditObserver.getSummary(),
      data: auditObserver.list({ limit, breakGlassOnly }),
    });
    return true;
  }

  // Direktur RS (Owner): Read-Only Executive Analytics
  if (method === "GET" && pathname === "/api/reports/executive") {
    const user = guard(req, res, [ROLES.DIREKTUR, ROLES.ADMIN], "EXECUTIVE_REPORT_READ", "REPORT");
    if (!user) return true;
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "EXECUTIVE_REPORT_READ",
      resourceType: "REPORT",
      detail: "Akses ringkasan KPI eksekutif (Read-Only agregat)",
      ip,
    });
    sendJson(res, 200, { status: "OK", data: executiveService.getExecutiveReport() });
    return true;
  }

  // Local Demo/Test Reset (Disabled in Production)
  if (method === "POST" && (pathname === "/api/test/reset" || pathname === "/api/admin/reset-demo")) {
    const isLocalAdmin = pathname === "/api/admin/reset-demo" && process.env.NODE_ENV !== "production";
    if (!allowTestReset && !isLocalAdmin) {
      sendJson(res, 403, { error: "FORBIDDEN", message: "Reset demo dinonaktifkan di mode produksi" });
      return true;
    }
    if (pathname === "/api/admin/reset-demo") {
      const user = guard(req, res, [ROLES.ADMIN], "DEMO_RESET", "SYSTEM");
      if (!user) return true;
    }
    userRepo.resetDefaults();
    encounterRepo.resetDefaults();
    inventoryRepo.resetDefaults();
    prescriptionRepo.resetDefaults();
    billingObserver.reset();
    auditObserver.reset();
    revokedTokens.clear();
    sseTickets.clear();
    pinRateLimiter.resetAll?.();
    if (pathname === "/api/admin/reset-demo") {
      seedOperationalShowcase();
      await writeSnapshotNow();
    }
    sendJson(res, 200, { status: "RESET_OK" });
    return true;
  }

  return false;
}
