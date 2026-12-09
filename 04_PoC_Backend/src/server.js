import http from "node:http";
import fsSync from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { EventEmitter } from "node:events";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  authenticateRequest,
  LoginRateLimiter,
  resolveJwtSecret,
  ROLE_PERMISSIONS,
  ROLES,
  signToken,
  TokenRevocationList,
} from "./middleware/authJwt.js";
import { UserRepository } from "./repositories/UserRepository.js";
import { EncounterRepository, ENCOUNTER_STATES } from "./repositories/EncounterRepository.js";
import { InventoryRepository } from "./repositories/InventoryRepository.js";
import { PrescriptionRepository } from "./repositories/PrescriptionRepository.js";
import { BillingObserver } from "./observers/BillingObserver.js";
import { AuditTrailObserver } from "./observers/AuditTrailObserver.js";
import { EPrescriptionFacade } from "./facades/EPrescriptionFacade.js";
import { ExecutiveAnalyticsService } from "./services/ExecutiveAnalyticsService.js";

const MAX_BODY_BYTES = 128 * 1024;
const STATIC_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
const DEFAULT_DATA_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../data/simrs-state.json");
const WEB_DEMO_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../03_UI_UX/web_demo");
const STATIC_ALLOWLIST = new Map([
  ["/", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/index.html", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/brand-tokens.css", { file: "brand-tokens.css", type: "text/css; charset=utf-8" }],
  ["/app.js", { file: "app.js", type: "application/javascript; charset=utf-8" }],
  ["/assets/fons-vitae-logo.png", { file: "assets/fons-vitae-logo.png", type: "image/png" }],
  ["/assets/fons-vitae-emblem.png", { file: "assets/fons-vitae-emblem.png", type: "image/png" }],
  ["/assets/fv-monogram-badge.svg", { file: "assets/fv-monogram-badge.svg", type: "image/svg+xml; charset=utf-8" }],
  ["/assets/fv-monogram-reversed.svg", { file: "assets/fv-monogram-reversed.svg", type: "image/svg+xml; charset=utf-8" }],
  ["/assets/fons-vitae-pavilion.jpg", { file: "assets/fons-vitae-pavilion.jpg", type: "image/jpeg" }],
]);

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      const err = new Error("Payload melebihi batas 128KB");
      err.statusCode = 413;
      err.code = "PAYLOAD_TOO_LARGE";
      throw err;
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error("Format JSON tidak valid");
    err.statusCode = 400;
    err.code = "INVALID_JSON";
    throw err;
  }
}

function getClientIp(req) {
  return req.socket?.remoteAddress || "127.0.0.1";
}

export function createAppServer({
  jwtSecret = resolveJwtSecret(),
  allowTestReset = process.env.ALLOW_TEST_RESET === "true",
  simulateIoMs = Number(process.env.SIMULATE_IO_MS ?? 0),
  persistPath = null,
} = {}) {
  const eventBus = new EventEmitter();
  const userRepo = new UserRepository();
  const encounterRepo = new EncounterRepository();
  const inventoryRepo = new InventoryRepository();
  const prescriptionRepo = new PrescriptionRepository();
  const billingObserver = new BillingObserver(eventBus);
  const auditObserver = new AuditTrailObserver();
  const rateLimiter = new LoginRateLimiter({ maxAttempts: 5, windowMs: 60_000 });
  const revokedTokens = new TokenRevocationList();
  const activePersistPath = allowTestReset ? null : persistPath;
  let saveTimer = null;
  let saveInFlight = Promise.resolve();

  function writeSnapshotNow() {
    if (!activePersistPath) return Promise.resolve();
    const payload = JSON.stringify({
      version: 1,
      savedAt: new Date().toISOString(),
      users: userRepo.exportSnapshot(),
      encounters: encounterRepo.exportSnapshot(),
      inventory: inventoryRepo.exportSnapshot(),
      prescriptions: prescriptionRepo.exportSnapshot(),
      billing: billingObserver.exportSnapshot(),
      audit: auditObserver.exportSnapshot(),
    });
    const dir = path.dirname(activePersistPath);
    const tmp = `${activePersistPath}.tmp`;
    saveInFlight = saveInFlight
      .then(() => fs.mkdir(dir, { recursive: true }))
      .then(() => fs.writeFile(tmp, payload, "utf8"))
      .then(() => fs.rename(tmp, activePersistPath))
      .catch((err) => console.warn("[SIMRS] Gagal menyimpan snapshot:", err.message));
    return saveInFlight;
  }

  function schedulePersist() {
    if (!activePersistPath) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = null;
      writeSnapshotNow();
    }, 200);
    saveTimer.unref?.();
  }
  const facade = new EPrescriptionFacade({
    prescriptionRepo,
    inventoryRepo,
    encounterRepo,
    eventBus,
    simulateIoMs,
  });
  const executiveService = new ExecutiveAnalyticsService({
    encounterRepo,
    prescriptionRepo,
    inventoryRepo,
    billingObserver,
    auditObserver,
  });

  // In live operational server mode (not unit tests / JMeter test-reset), pre-populate realistic
  // multi-clinic encounters, pharmacy queue, and cashier invoices so no role opens empty.
  function seedOperationalShowcase() {
    encounterRepo.seedOperationalEncounters();
    prescriptionRepo.seedOperationalPrescriptions();

    const paidInv = billingObserver.handlePrescriptionDispensed({
      prescriptionId: "RX-2026-801",
      encounterId: "ENC-2026-003",
      patientId: "RM-2026-00414",
      drugCode: "DRUG-ATOR-20",
      drugName: "Atorvastatin 20mg",
      qty: 30,
      items: [{ drugCode: "DRUG-ATOR-20", drugName: "Atorvastatin 20mg", qty: 30, subtotalIdr: 345000 }],
      consultationFeeIdr: 165000,
      labFeeIdr: 65000,
      totalAmountIdr: 345000,
      payerType: "ASURANSI",
      sepNumber: "GL-INT-2026-8821",
    });
    billingObserver.payInvoice(paidInv.invoiceId, {
      paymentMethod: "CARD",
      tenderedAmountIdr: paidInv.patientPayableIdr,
      cashierId: "RES-001",
    });

    billingObserver.handlePrescriptionDispensed({
      prescriptionId: "RX-2026-802",
      encounterId: "ENC-2026-004",
      patientId: "RM-2026-00412",
      drugCode: "DRUG-PARA-500",
      drugName: "Paracetamol 500mg + Cetirizine 10mg",
      qty: 20,
      items: [
        { drugCode: "DRUG-PARA-500", drugName: "Paracetamol 500mg", qty: 10, subtotalIdr: 25000 },
        { drugCode: "DRUG-CETIR-10", drugName: "Cetirizine 10mg", qty: 10, subtotalIdr: 32000 },
      ],
      consultationFeeIdr: 95000,
      labFeeIdr: 0,
      totalAmountIdr: 57000,
      payerType: "UMUM",
    });

    auditObserver.record({
      actorId: "DOC-005",
      role: ROLES.DOKTER,
      action: "EHR_CONSULTATION_WRITE",
      resourceType: "ENCOUNTER",
      resourceId: "ENC-2026-003",
      detail: "CPPT/SOAP ICD-10 Z13.6 (Skrining Kardiovaskular Preventif)",
      ip: "127.0.0.1",
    });
    auditObserver.record({
      actorId: "APT-001",
      role: ROLES.APOTEKER,
      action: "PRESCRIPTION_DISPENSE",
      resourceType: "PRESCRIPTION",
      resourceId: "RX-2026-802",
      detail: "Penyerahan FEFO selesai (2 item obat, E-Etiket diterbitkan)",
      ip: "127.0.0.1",
    });
  }
  if (!allowTestReset) {
    let loaded = false;
    if (activePersistPath && fsSync.existsSync(activePersistPath)) {
      try {
        const snap = JSON.parse(fsSync.readFileSync(activePersistPath, "utf8"));
        userRepo.importSnapshot(snap.users);
        encounterRepo.importSnapshot(snap.encounters);
        inventoryRepo.importSnapshot(snap.inventory);
        prescriptionRepo.importSnapshot(snap.prescriptions);
        billingObserver.importSnapshot(snap.billing);
        auditObserver.importSnapshot(snap.audit);
        loaded = true;
      } catch (err) {
        console.warn("[SIMRS] Snapshot tidak valid, memuat seed awal:", err.message);
      }
    }
    if (!loaded) seedOperationalShowcase();
  }

  function guard(req, res, allowedRoles, action, resourceType, resourceId = null) {
    const auth = authenticateRequest(req, jwtSecret, allowedRoles, {
      isRevoked: (jti) => revokedTokens.has(jti),
    });
    if (!auth.ok) {
      auditObserver.record({
        actorId: auth.user?.sub || "ANONYMOUS",
        role: auth.user?.role || "anonymous",
        action,
        resourceType,
        resourceId,
        status: auth.status === 401 ? "UNAUTHORIZED_401" : "FORBIDDEN_403",
        detail: auth.message,
        ip: getClientIp(req),
      });
      sendJson(res, auth.status, { error: auth.error, message: auth.message });
      return null;
    }
    return auth.user;
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      const { pathname } = url;
      const method = req.method || "GET";
      const ip = getClientIp(req);

      if (activePersistPath && method !== "GET" && pathname !== "/api/auth/login" && pathname !== "/api/auth/logout") {
        res.on("finish", () => {
          if (res.statusCode < 400) schedulePersist();
        });
      }

      // ── Static Web App ───────────────────────────────────────────────
      const staticEntry = method === "GET" ? STATIC_ALLOWLIST.get(pathname) : undefined;
      if (staticEntry) {
        const content = await fs.readFile(path.join(WEB_DEMO_DIR, staticEntry.file));
        const headers = {
          "Content-Type": staticEntry.type,
          "Content-Length": content.length,
          "X-Content-Type-Options": "nosniff",
          "X-Frame-Options": "DENY",
          "Referrer-Policy": "no-referrer",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        };
        if (staticEntry.file === "index.html") headers["Content-Security-Policy"] = STATIC_CSP;
        res.writeHead(200, headers);
        return res.end(content);
      }

      // ── Health & Public Waiting-Room Queue Display ───────────────────
      if (method === "GET" && pathname === "/health") {
        return sendJson(res, 200, {
          status: "UP",
          service: "fons-vitae-simrs-core",
          rolesSupported: Object.values(ROLES),
          timestamp: new Date().toISOString(),
        });
      }

      if (method === "GET" && pathname === "/api/queue/display") {
        return sendJson(res, 200, {
          status: "OK",
          hospital: "Fons Vitae Foundation",
          data: encounterRepo.getPublicQueueDisplay(),
        });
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
        return sendJson(res, 200, { status: "OK", data: merged });
      }

      // ── Unified Authoritative Login (Server Resolves Role — Zero Role-Picker!) ──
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
          return sendJson(res, 429, {
            error: "TOO_MANY_ATTEMPTS",
            message: `Akun dikunci sementara. Coba lagi dalam ${limitCheck.retryAfterSec} detik.`,
          });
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
          return sendJson(res, 401, {
            error: "INVALID_CREDENTIALS",
            message: "Email / NIP / No. RM atau kata sandi tidak valid.",
          });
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
        const enrichedUser = user.patientId
          ? { ...user, allergies: encounterRepo.findPatient(user.patientId)?.allergies || [] }
          : user;
        return sendJson(res, 200, {
          tokenType: "Bearer",
          expiresIn: 7200,
          accessToken: token,
          user: enrichedUser,
        });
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
        return sendJson(res, 201, { status: "CREATED", data: { user, patient } });
      }

      if (method === "GET" && pathname === "/api/auth/me") {
        const user = guard(req, res, [], "AUTH_ME", "AUTH");
        if (!user) return;
        const profile = userRepo.findById(user.sub) || user;
        const data = profile.patientId
          ? { ...profile, allergies: encounterRepo.findPatient(profile.patientId)?.allergies || [] }
          : profile;
        return sendJson(res, 200, { status: "OK", data });
      }

      if (method === "POST" && pathname === "/api/auth/logout") {
        const user = guard(req, res, [], "AUTH_LOGOUT", "AUTH");
        if (!user) return;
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
        return sendJson(res, 200, { status: "LOGGED_OUT" });
      }

      if (method === "POST" && pathname === "/api/auth/change-password") {
        const user = guard(req, res, [], "AUTH_PASSWORD_CHANGED", "AUTH");
        if (!user) return;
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
        return sendJson(res, 200, { status: "UPDATED", data: updated });
      }

      // ── Real-Time SSE Notifications (Role & Ownership Filtered) ──────
      if (method === "GET" && pathname === "/api/events/stream") {
        const user = guard(req, res, [], "SSE_CONNECT", "EVENTS");
        if (!user) return;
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
        });
        req.on("close", unregister);
        return;
      }

      // ── Master Clinics & Schedules (All Authenticated Roles Read; Admin Writes) ──
      if (method === "GET" && pathname === "/api/clinics") {
        const user = guard(req, res, [], "CLINICS_LIST", "MASTER");
        if (!user) return;
        return sendJson(res, 200, { status: "OK", data: encounterRepo.listClinics() });
      }

      if (method === "GET" && pathname === "/api/schedules") {
        const user = guard(req, res, [], "SCHEDULES_LIST", "MASTER");
        if (!user) return;
        return sendJson(res, 200, { status: "OK", data: encounterRepo.listSchedules() });
      }

      if (method === "POST" && pathname === "/api/admin/schedules") {
        const user = guard(req, res, [ROLES.ADMIN], "SCHEDULE_UPSERT", "MASTER");
        if (!user) return;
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
        return sendJson(res, 201, { status: "SAVED", data: saved });
      }

      // ── Admin: User & RBAC Management + Immutable Audit Trail ────────
      if (method === "GET" && pathname === "/api/admin/users") {
        const user = guard(req, res, [ROLES.ADMIN], "USERS_LIST", "USER");
        if (!user) return;
        return sendJson(res, 200, {
          status: "OK",
          roles: ROLE_PERMISSIONS,
          data: userRepo.listUsers(),
        });
      }

      if (method === "POST" && pathname === "/api/admin/users") {
        const user = guard(req, res, [ROLES.ADMIN], "USER_CREATE", "USER");
        if (!user) return;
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
        return sendJson(res, 201, { status: "CREATED", data: created });
      }

      const adminUserMatch = pathname.match(/^\/api\/admin\/users\/([A-Za-z0-9_-]+)$/);
      if (method === "PATCH" && adminUserMatch) {
        const user = guard(req, res, [ROLES.ADMIN], "USER_UPDATE", "USER", adminUserMatch[1]);
        if (!user) return;
        const body = await readJsonBody(req);
        if (adminUserMatch[1] === user.sub && body.active === false) {
          return sendJson(res, 400, {
            error: "SELF_LOCKOUT_FORBIDDEN",
            message: "Admin tidak dapat menonaktifkan akunnya sendiri saat sesi sedang aktif.",
          });
        }
        const targetAcc = userRepo.findById(adminUserMatch[1]);
        if (targetAcc?.role === ROLES.DIREKTUR && body.active === false) {
          return sendJson(res, 403, {
            error: "EXECUTIVE_PROTECTED",
            message: "Akun Direksi Rumah Sakit dilindungi dan memerlukan otorisasi dewan untuk penonaktifan.",
          });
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
        return sendJson(res, 200, { status: "UPDATED", data: updated });
      }

      // ── Acute Hospital Operations: IGD 24 Jam, Inpatient Bed Board & Lab/Radiology ──
      if (method === "GET" && pathname === "/api/hospital/operations") {
        const user = guard(
          req,
          res,
          [ROLES.DIREKTUR, ROLES.ADMIN, ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.DOKTER],
          "HOSPITAL_OPS_READ",
          "OPERATIONS",
        );
        if (!user) return;
        const ops = encounterRepo.getHospitalOperations();
        // Mask sensitive clinical detail for non-clinical roles
        if (user.role === ROLES.DIREKTUR || user.role === ROLES.ADMIN) {
          ops.diagnostics = [];
        }
        return sendJson(res, 200, { status: "OK", data: ops });
      }

      const bedMatch = pathname.match(/^\/api\/hospital\/beds\/([A-Za-z0-9_-]+)$/);
      if (method === "PATCH" && bedMatch) {
        const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PERAWAT], "BED_STATUS_UPDATE", "BED", bedMatch[1]);
        if (!user) return;
        const body = await readJsonBody(req);
        const updated = encounterRepo.updateBedStatus(bedMatch[1], body.status, {
          patientName: body.patientName,
          payerType: body.payerType,
          attending: body.attending,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "BED_STATUS_UPDATE",
          resourceType: "BED",
          resourceId: updated.bedId,
          detail: `Kamar ${updated.bedId} (${updated.roomClass}) diubah menjadi ${updated.status}${updated.patientName ? ` (${updated.patientName})` : ""}`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.DIREKTUR, ROLES.RESEPSIONIS, ROLES.PERAWAT],
          eventType: "HOSPITAL_OPS_UPDATED",
          title: `Status Kamar ${updated.bedId}`,
          message: `Diubah menjadi ${updated.status}.`,
          resourceId: updated.bedId,
        });
        return sendJson(res, 200, { status: "UPDATED", data: updated });
      }

      if (method === "POST" && pathname === "/api/hospital/igd") {
        const user = guard(req, res, [ROLES.PERAWAT, ROLES.DOKTER, ROLES.RESEPSIONIS], "IGD_CASE_CREATE", "IGD");
        if (!user) return;
        const body = await readJsonBody(req);
        const created = encounterRepo.addIgdCase(body);
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "IGD_CASE_CREATE",
          resourceType: "IGD",
          resourceId: created.caseId,
          detail: `Kasus IGD baru ${created.bay} (${created.triageLevel}) untuk ${created.patientName}`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.DIREKTUR, ROLES.PERAWAT, ROLES.DOKTER],
          eventType: "HOSPITAL_OPS_UPDATED",
          title: `Kasus IGD Baru (${created.bay})`,
          message: `${created.patientName}: ${created.complaint}`,
          resourceId: created.caseId,
        });
        return sendJson(res, 201, { status: "CREATED", data: created });
      }

      if (method === "POST" && pathname === "/api/hospital/diagnostics") {
        const user = guard(req, res, [ROLES.DOKTER], "DIAGNOSTIC_CREATE", "DIAGNOSTIC");
        if (!user) return;
        const body = await readJsonBody(req);
        const created = encounterRepo.addDiagnosticOrder({
          patientId: body.patientId,
          modality: body.modality,
          testName: body.testName,
          summary: body.summary,
          flag: body.flag,
          orderedBy: user.fullName || user.sub,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "DIAGNOSTIC_CREATE",
          resourceType: "DIAGNOSTIC",
          resourceId: created.orderId,
          detail: `Order ${created.modality}: ${created.testName} untuk ${created.patientId}`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.DOKTER, ROLES.PERAWAT, ROLES.PASIEN],
          targetPatientId: created.patientId,
          eventType: "HOSPITAL_OPS_UPDATED",
          title: `Order Penunjang Baru (${created.orderId})`,
          message: `${created.testName} untuk ${created.patientName}.`,
          resourceId: created.orderId,
        });
        return sendJson(res, 201, { status: "CREATED", data: created });
      }

      const diagMatch = pathname.match(/^\/api\/hospital\/diagnostics\/([A-Za-z0-9_-]+)\/verify$/);
      if (method === "POST" && diagMatch) {
        const user = guard(req, res, [ROLES.DOKTER], "DIAGNOSTIC_VERIFY", "DIAGNOSTIC", diagMatch[1]);
        if (!user) return;
        const updated = encounterRepo.verifyDiagnosticOrder(diagMatch[1], user.fullName || user.sub);
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "DIAGNOSTIC_VERIFY",
          resourceType: "DIAGNOSTIC",
          resourceId: updated.orderId,
          detail: `Verifikasi hasil ${updated.modality}: ${updated.testName}`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.DOKTER, ROLES.PASIEN],
          targetPatientId: updated.patientId,
          eventType: "HOSPITAL_OPS_UPDATED",
          title: `Hasil Penunjang Terverifikasi`,
          message: `${updated.testName} telah diverifikasi oleh ${updated.verifiedBy}.`,
          resourceId: updated.orderId,
        });
        return sendJson(res, 200, { status: "VERIFIED", data: updated });
      }

      if (method === "GET" && pathname === "/api/audit-logs") {
        const user = guard(req, res, [ROLES.ADMIN], "AUDIT_READ", "AUDIT");
        if (!user) return;
        const limit = Number(url.searchParams.get("limit") || 100);
        const breakGlassOnly = url.searchParams.get("breakGlass") === "true";
        return sendJson(res, 200, {
          status: "OK",
          integrity: auditObserver.verifyChainIntegrity(),
          summary: auditObserver.getSummary(),
          data: auditObserver.list({ limit, breakGlassOnly }),
        });
      }

      // ── Direktur RS (Owner): Read-Only Executive Analytics ───────────
      if (method === "GET" && pathname === "/api/reports/executive") {
        const user = guard(req, res, [ROLES.DIREKTUR, ROLES.ADMIN], "EXECUTIVE_REPORT_READ", "REPORT");
        if (!user) return;
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "EXECUTIVE_REPORT_READ",
          resourceType: "REPORT",
          detail: "Akses ringkasan KPI eksekutif (Read-Only agregat)",
          ip,
        });
        return sendJson(res, 200, { status: "OK", data: executiveService.getExecutiveReport() });
      }

      // ── Master Patient Index (Resepsionis CRUD; Perawat/Dokter Read) ──
      if (method === "GET" && pathname === "/api/patients") {
        const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.DOKTER], "PATIENTS_LIST", "PATIENT");
        if (!user) return;
        return sendJson(res, 200, { status: "OK", data: encounterRepo.listPatients() });
      }

      if (method === "POST" && pathname === "/api/patients") {
        const user = guard(req, res, [ROLES.RESEPSIONIS], "PATIENT_REGISTER", "PATIENT");
        if (!user) return;
        const body = await readJsonBody(req);
        const created = encounterRepo.registerPatient(body);
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "PATIENT_REGISTER",
          resourceType: "PATIENT",
          resourceId: created.patientId,
          detail: `Pendaftaran MPI ${created.fullName} (${created.payerType})`,
          ip,
        });
        return sendJson(res, 201, { status: "CREATED", data: created });
      }

      // ── Encounters: Booking, Check-In, Cancel/No-Show, Triage, CPPT ──
      if (method === "GET" && pathname === "/api/encounters") {
        const user = guard(
          req,
          res,
          [ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.DOKTER, ROLES.PASIEN],
          "ENCOUNTERS_LIST",
          "ENCOUNTER",
        );
        if (!user) return;

        // Enforce ABAC Unit Scoping + Patient Ownership + Medical Privacy.
        if (user.role === ROLES.PASIEN) {
          return sendJson(res, 200, {
            status: "OK",
            data: encounterRepo.listEncounters({ patientId: user.patientId, includeClinical: true }),
          });
        }
        if (user.role === ROLES.RESEPSIONIS) {
          return sendJson(res, 200, {
            status: "OK",
            data: encounterRepo.listEncounters({ includeClinical: false }),
          });
        }
        const clinicScope = url.searchParams.get("allUnits") === "true" ? undefined : user.unitId;
        return sendJson(res, 200, {
          status: "OK",
          unitScope: clinicScope,
          data: encounterRepo.listEncounters({ clinicId: clinicScope, includeClinical: true }),
        });
      }

      if (method === "POST" && pathname === "/api/encounters") {
        const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "ENCOUNTER_BOOK", "ENCOUNTER");
        if (!user) return;
        const body = await readJsonBody(req);
        const patientId = user.role === ROLES.PASIEN ? user.patientId : body.patientId;
        const created = encounterRepo.bookEncounter({
          patientId,
          scheduleId: body.scheduleId,
          payerType: body.payerType,
          sepNumber: body.sepNumber,
          chiefComplaint: body.chiefComplaint,
          actorId: user.sub,
          autoCheckIn: user.role === ROLES.RESEPSIONIS && Boolean(body.autoCheckIn),
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "ENCOUNTER_BOOK",
          resourceType: "ENCOUNTER",
          resourceId: created.encounterId,
          detail: `Antrean ${created.queueNumber} - ${created.clinicName} (${created.payerType})`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.RESEPSIONIS, ROLES.PERAWAT],
          eventType: "ENCOUNTER_BOOKED",
          title: `Antrean Baru ${created.queueNumber}`,
          message: `${created.patientName} terdaftar di ${created.clinicName} (${created.status})`,
          resourceId: created.encounterId,
        });
        return sendJson(res, 201, { status: "CREATED", data: created });
      }

      const checkInMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/check-in$/);
      if (method === "POST" && checkInMatch) {
        const user = guard(req, res, [ROLES.RESEPSIONIS], "ENCOUNTER_CHECKIN", "ENCOUNTER", checkInMatch[1]);
        if (!user) return;
        const body = await readJsonBody(req);
        const updated = encounterRepo.checkInEncounter(checkInMatch[1], {
          sepNumber: body.sepNumber,
          actorId: user.sub,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "ENCOUNTER_CHECKIN",
          resourceType: "ENCOUNTER",
          resourceId: updated.encounterId,
          detail: `Check-in antrean ${updated.queueNumber} ke ${updated.clinicName}`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.PERAWAT, ROLES.PASIEN],
          targetPatientId: updated.patientId,
          eventType: "ENCOUNTER_CHECKED_IN",
          title: `Check-In Selesai (${updated.queueNumber})`,
          message: `Pasien ${updated.patientName} siap menjalani Triase Perawat di ${updated.clinicName}.`,
          resourceId: updated.encounterId,
        });
        return sendJson(res, 200, { status: "CHECKED_IN", data: updated });
      }

      const cancelMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/cancel$/);
      if (method === "POST" && cancelMatch) {
        const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "ENCOUNTER_CANCEL", "ENCOUNTER", cancelMatch[1]);
        if (!user) return;
        const existing = encounterRepo.findById(cancelMatch[1]);
        if (!existing) return sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: "Kunjungan tidak ditemukan" });
        if (user.role === ROLES.PASIEN && existing.patientId !== user.patientId) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "ENCOUNTER_CANCEL",
            resourceType: "ENCOUNTER",
            resourceId: existing.encounterId,
            status: "FORBIDDEN_403",
            detail: "Percobaan IDOR membatalkan antrean pasien lain",
            ip,
          });
          return sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat membatalkan antrean milik sendiri" });
        }
        const body = await readJsonBody(req);
        const updated = encounterRepo.cancelEncounter(cancelMatch[1], {
          reason: body.reason || "Dibatalkan",
          noShow: user.role === ROLES.RESEPSIONIS && Boolean(body.noShow),
          actorId: user.sub,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "ENCOUNTER_CANCEL",
          resourceType: "ENCOUNTER",
          resourceId: updated.encounterId,
          detail: `Status=${updated.status} (kuota dokter dikembalikan)`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.PASIEN],
          targetPatientId: updated.patientId,
          eventType: "ENCOUNTER_CANCELLED",
          title: `Antrean Dibatalkan (${updated.queueNumber})`,
          message: `${updated.clinicName} dibatalkan dan kuota dikembalikan.`,
          resourceId: updated.encounterId,
        });
        return sendJson(res, 200, { status: updated.status, data: updated });
      }

      // ── Perawat: Triase & Asesmen Awal (NEWS2 / BMI / MAP / Alergi) ──
      const triageMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/triage$/);
      if (method === "POST" && triageMatch) {
        const user = guard(req, res, [ROLES.PERAWAT], "TRIAGE_RECORD", "ENCOUNTER", triageMatch[1]);
        if (!user) return;
        const existing = encounterRepo.findById(triageMatch[1]);
        if (!existing) return sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: "Kunjungan tidak ditemukan" });
        if (existing.clinicId !== user.unitId) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "TRIAGE_RECORD",
            resourceType: "ENCOUNTER",
            resourceId: existing.encounterId,
            status: "FORBIDDEN_403",
            detail: `Pelanggaran ABAC Unit Scope: Perawat unit ${user.unitId} mencoba akses unit ${existing.clinicId}`,
            ip,
          });
          return sendJson(res, 403, {
            error: "UNIT_SCOPE_FORBIDDEN",
            message: `Perawat unit ${user.unitId} tidak berwenang melakukan triase pasien di ${existing.clinicName}`,
          });
        }

        const body = await readJsonBody(req);
        const updated = encounterRepo.recordTriage(triageMatch[1], body, {
          nurseId: user.sub,
          nurseName: user.fullName || user.sub,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "TRIAGE_RECORD",
          resourceType: "ENCOUNTER",
          resourceId: updated.encounterId,
          detail: `NEWS2=${updated.triage.assessment.news2Score} (${updated.triage.assessment.acuityLevel}), alergi=[${updated.triage.allergies.join(", ")}]`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.DOKTER, ROLES.PASIEN],
          targetPatientId: updated.patientId,
          eventType: "TRIAGE_DONE",
          title: `Triase Selesai (${updated.queueNumber})`,
          message: `${updated.patientName} siap diperiksa Dokter (${updated.triage.assessment.priorityLabel}).`,
          resourceId: updated.encounterId,
        });
        return sendJson(res, 200, { status: "TRIAGE_DONE", data: updated });
      }

      // ── Dokter: CPPT/SOAP + ICD-10 + Emergency Break-Glass Support ───
      const consultMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/consultation$/);
      if (method === "POST" && consultMatch) {
        const user = guard(req, res, [ROLES.DOKTER], "EHR_CONSULTATION_WRITE", "ENCOUNTER", consultMatch[1]);
        if (!user) return;
        const existing = encounterRepo.findById(consultMatch[1]);
        if (!existing) return sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: "Kunjungan tidak ditemukan" });

        const body = await readJsonBody(req);
        const isCrossUnit = existing.clinicId !== user.unitId;
        const breakGlass = Boolean(body.breakGlass);
        if (isCrossUnit && (!breakGlass || !String(body.breakGlassReason || "").trim())) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "EHR_CONSULTATION_WRITE",
            resourceType: "ENCOUNTER",
            resourceId: existing.encounterId,
            status: "FORBIDDEN_403",
            detail: `ABAC Unit Scope menolak dokter ${user.unitId} mengakses ${existing.clinicId} tanpa Break-Glass`,
            ip,
          });
          return sendJson(res, 403, {
            error: "UNIT_SCOPE_FORBIDDEN",
            message: `Dokter unit ${user.unitId} tidak memiliki akses ke ${existing.clinicName}. Gunakan prosedur darurat Break-Glass dengan alasan klinis jika gawat darurat.`,
          });
        }

        const updated = encounterRepo.recordConsultation(consultMatch[1], body, {
          doctorId: user.sub,
          doctorName: user.fullName || user.sub,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: breakGlass ? "EHR_BREAK_GLASS_WRITE" : "EHR_CONSULTATION_WRITE",
          resourceType: "ENCOUNTER",
          resourceId: updated.encounterId,
          detail: breakGlass
            ? `BREAK-GLASS lintas poli (${user.unitId} -> ${existing.clinicId}): ${body.breakGlassReason}`
            : `CPPT/SOAP ICD-10 ${updated.clinicalRecord.diagnosisCode} (${updated.clinicalRecord.diagnosisName})`,
          breakGlass,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.RESEPSIONIS, ROLES.DOKTER, ROLES.PASIEN],
          targetPatientId: updated.patientId,
          eventType: "CONSULTATION_SAVED",
          title: `CPPT/SOAP Tersimpan (${updated.queueNumber})`,
          message: `Diagnosis ${updated.clinicalRecord.diagnosisCode} dicatat oleh ${user.fullName || user.sub}.`,
          resourceId: updated.encounterId,
        });
        return sendJson(res, 200, { status: "CONSULTATION_SAVED", data: updated });
      }

      // ── E-Prescriptions: STRICTLY Dokter Creates/Revises; Apoteker Verifies/Clarifies/Dispenses/Returns ──
      if (method === "GET" && pathname === "/api/prescriptions") {
        const user = guard(
          req,
          res,
          [ROLES.DOKTER, ROLES.APOTEKER, ROLES.PASIEN],
          "PRESCRIPTIONS_LIST",
          "PRESCRIPTION",
        );
        if (!user) return;
        const statusFilter = url.searchParams.get("status") || undefined;
        const rows = prescriptionRepo.list({
          patientId: user.role === ROLES.PASIEN ? user.patientId : undefined,
          doctorId: user.role === ROLES.DOKTER && url.searchParams.get("mine") === "true" ? user.sub : undefined,
          status: statusFilter,
          includeRaceSeed: url.searchParams.get("includeRace") === "true",
        });
        return sendJson(res, 200, { status: "OK", count: rows.length, data: rows });
      }

      if (method === "POST" && pathname === "/api/prescriptions") {
        // STRICT RBAC: ONLY Dokter may issue prescriptions (never Apoteker, Admin, or Perawat!).
        const user = guard(req, res, [ROLES.DOKTER], "PRESCRIPTION_CREATE", "PRESCRIPTION");
        if (!user) return;
        const body = await readJsonBody(req);
        if (body.clinicalPin !== undefined && !userRepo.verifyClinicalPin(user.sub, body.clinicalPin)) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "PRESCRIPTION_CREATE",
            resourceType: "PRESCRIPTION",
            status: "UNAUTHORIZED_401",
            detail: "PIN Konfirmasi Klinis (TTE) Dokter tidak valid",
            ip,
          });
          return sendJson(res, 401, { error: "INVALID_CLINICAL_PIN", message: "PIN Tanda Tangan Elektronik Dokter salah" });
        }

        const rx = facade.createPrescription({
          patientId: body.patientId,
          doctorId: user.sub,
          encounterId: body.encounterId || null,
          items: body.items,
          drugCode: body.drugCode,
          qty: body.qty !== undefined ? Number(body.qty) : undefined,
          dosage: body.dosage,
          overrideAllergy: Boolean(body.overrideAllergy),
          overrideReason: body.overrideReason || "",
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "PRESCRIPTION_CREATE",
          resourceType: "PRESCRIPTION",
          resourceId: rx.prescriptionId,
          detail: `${rx.items.length} item obat untuk ${rx.patientId}${rx.safetyReport?.overrideApplied ? ` [ALLERGY OVERRIDE: ${rx.safetyReport.overrideReason}]` : ""}`,
          breakGlass: Boolean(rx.safetyReport?.overrideApplied),
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.APOTEKER, ROLES.PASIEN],
          targetPatientId: rx.patientId,
          eventType: "PRESCRIPTION_CREATED",
          title: `E-Resep Masuk (${rx.prescriptionId})`,
          message: `${rx.items.length} item obat menunggu telaah 7 Benar di Instalasi Farmasi.`,
          resourceId: rx.prescriptionId,
        });
        return sendJson(res, 201, { status: "CREATED", data: rx });
      }

      const clarifyMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/clarify$/);
      if (method === "POST" && clarifyMatch) {
        const user = guard(req, res, [ROLES.APOTEKER], "PRESCRIPTION_CLARIFY", "PRESCRIPTION", clarifyMatch[1]);
        if (!user) return;
        const body = await readJsonBody(req);
        const updated = facade.clarifyPrescription({
          prescriptionId: clarifyMatch[1],
          pharmacistId: user.sub,
          reason: body.reason,
          checklist: body.checklist || null,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "PRESCRIPTION_CLARIFY",
          resourceType: "PRESCRIPTION",
          resourceId: updated.prescriptionId,
          detail: `Klarifikasi ke dokter: ${body.reason}`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.DOKTER],
          eventType: "PHARMACY_CLARIFICATION",
          title: `Permintaan Klarifikasi Resep (${updated.prescriptionId})`,
          message: `Apoteker ${user.fullName || user.sub}: ${body.reason}`,
          resourceId: updated.prescriptionId,
        });
        return sendJson(res, 200, { status: "NEEDS_CLARIFICATION", data: updated });
      }

      const reviseMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/revise$/);
      if (method === "POST" && reviseMatch) {
        const user = guard(req, res, [ROLES.DOKTER], "PRESCRIPTION_REVISE", "PRESCRIPTION", reviseMatch[1]);
        if (!user) return;
        const body = await readJsonBody(req);
        const result = facade.revisePrescription({
          prescriptionId: reviseMatch[1],
          doctorId: user.sub,
          items: body.items,
          overrideAllergy: Boolean(body.overrideAllergy),
          overrideReason: body.overrideReason || "",
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "PRESCRIPTION_REVISE",
          resourceType: "PRESCRIPTION",
          resourceId: result.activeNew.prescriptionId,
          detail: `Revisi resep ${result.revisedOld.prescriptionId} -> ${result.activeNew.prescriptionId} (v${result.activeNew.version})`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.APOTEKER],
          eventType: "PRESCRIPTION_REVISED",
          title: `Resep Direvisi Dokter (${result.activeNew.prescriptionId})`,
          message: `Pengganti ${result.revisedOld.prescriptionId} siap ditelaah ulang.`,
          resourceId: result.activeNew.prescriptionId,
        });
        return sendJson(res, 201, { status: "REVISED", data: result });
      }

      const dispenseMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/dispense$/);
      if (method === "POST" && dispenseMatch) {
        const user = guard(req, res, [ROLES.APOTEKER], "PRESCRIPTION_DISPENSE", "PRESCRIPTION", dispenseMatch[1]);
        if (!user) return;

        const body = await readJsonBody(req);
        if (body.clinicalPin !== undefined && !userRepo.verifyClinicalPin(user.sub, body.clinicalPin)) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "PRESCRIPTION_DISPENSE",
            resourceType: "PRESCRIPTION",
            resourceId: dispenseMatch[1],
            status: "UNAUTHORIZED_401",
            detail: "PIN Verifikasi Apoteker tidak valid",
            ip,
          });
          return sendJson(res, 401, { error: "INVALID_CLINICAL_PIN", message: "PIN Verifikasi Apoteker salah" });
        }

        const prescriptionId = dispenseMatch[1];
        const rawIdemp = req.headers["idempotency-key"];
        const idempotencyKey = typeof rawIdemp === "string" ? rawIdemp.trim() : "";

        const result = await facade.dispensePrescription({
          prescriptionId,
          pharmacistId: user.sub,
          pharmacistName: user.fullName || user.sub,
          idempotencyKey,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "PRESCRIPTION_DISPENSE",
          resourceType: "PRESCRIPTION",
          resourceId: prescriptionId,
          detail: result.idempotentReplay ? "Idempotent replay (zero duplicate stock deduction)" : `FEFO dispense selesai (${result.dispensing.items.length} item)`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.RESEPSIONIS, ROLES.PASIEN],
          targetPatientId: result.prescription.patientId,
          eventType: "PRESCRIPTION_DISPENSED",
          title: `Obat Siap Diambil (${prescriptionId})`,
          message: `E-Etiket telah diterbitkan dan tagihan otomatis tersedia di Kasir.`,
          resourceId: prescriptionId,
        });
        return sendJson(res, 200, { status: "DISPENSED", data: result });
      }

      const returnMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/return$/);
      if (method === "POST" && returnMatch) {
        const user = guard(req, res, [ROLES.APOTEKER], "PRESCRIPTION_RETURN", "PRESCRIPTION", returnMatch[1]);
        if (!user) return;
        const body = await readJsonBody(req);
        const result = await facade.returnPrescription({
          prescriptionId: returnMatch[1],
          pharmacistId: user.sub,
          reason: body.reason,
        });
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "PRESCRIPTION_RETURN",
          resourceType: "PRESCRIPTION",
          resourceId: returnMatch[1],
          detail: `Retur obat: ${body.reason || "Pembatalan pasien"} (stok FEFO & invoice disesuaikan)`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.RESEPSIONIS, ROLES.DOKTER, ROLES.PASIEN],
          targetPatientId: result.prescription.patientId,
          eventType: "PRESCRIPTION_RETURNED",
          title: `Retur Obat (${returnMatch[1]})`,
          message: `Stok FEFO dikembalikan dan tagihan disesuaikan.`,
          resourceId: returnMatch[1],
        });
        return sendJson(res, 200, { status: "RETURNED", data: result });
      }

      // ── Inventory: Public DTO vs Pharmacy FEFO Batches & Restock ─────
      if (method === "GET" && pathname === "/api/inventory") {
        const user = guard(req, res, [ROLES.DOKTER, ROLES.APOTEKER], "INVENTORY_LIST", "INVENTORY");
        if (!user) return;
        const data = user.role === ROLES.APOTEKER
          ? inventoryRepo.listPharmacyInventory()
          : inventoryRepo.listPublicCatalog();
        return sendJson(res, 200, { status: "OK", scope: user.role === ROLES.APOTEKER ? "PHARMACY_FEFO" : "PUBLIC_DTO", data });
      }

      const invMatch = pathname.match(/^\/api\/inventory\/([A-Za-z0-9_-]+)$/);
      if (method === "GET" && invMatch) {
        const user = guard(req, res, [ROLES.DOKTER, ROLES.APOTEKER, ROLES.RESEPSIONIS], "INVENTORY_READ_DTO", "INVENTORY", invMatch[1]);
        if (!user) return;
        const stock = inventoryRepo.getPublicStock(invMatch[1]);
        if (!stock) return sendJson(res, 404, { error: "DRUG_NOT_FOUND", message: "Obat tidak ditemukan" });
        return sendJson(res, 200, { status: "OK", data: stock });
      }

      const restockMatch = pathname.match(/^\/api\/inventory\/([A-Za-z0-9_-]+)\/restock$/);
      if (method === "POST" && restockMatch) {
        const user = guard(req, res, [ROLES.APOTEKER], "INVENTORY_RESTOCK", "INVENTORY", restockMatch[1]);
        if (!user) return;
        const body = await readJsonBody(req);
        const updated = await inventoryRepo.restockBatch(restockMatch[1], body);
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "INVENTORY_RESTOCK",
          resourceType: "INVENTORY",
          resourceId: restockMatch[1],
          detail: `Restock batch ${body.batchNo} (+${body.qty}, exp ${body.expiryDate})`,
          ip,
        });
        return sendJson(res, 200, { status: "RESTOCKED", data: updated });
      }

      // ── Billing & Cashier: STRICT Segregation (NO Apoteker Access!) ──
      if (method === "GET" && pathname === "/api/billing/invoices") {
        // STRICT RBAC: Only Resepsionis/Kasir and Patient (own invoices only!) can list invoices.
        const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "BILLING_LIST", "BILLING");
        if (!user) return;
        const invoices = billingObserver.listInvoices({
          patientId: user.role === ROLES.PASIEN ? user.patientId : undefined,
        });
        return sendJson(res, 200, {
          status: "OK",
          count: invoices.length,
          data: invoices,
        });
      }

      const payMatch = pathname.match(/^\/api\/billing\/invoices\/([A-Za-z0-9_-]+)\/pay$/);
      if (method === "POST" && payMatch) {
        const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "BILLING_PAY", "BILLING", payMatch[1]);
        if (!user) return;
        const existing = billingObserver.findById(payMatch[1]);
        if (!existing) return sendJson(res, 404, { error: "INVOICE_NOT_FOUND", message: "Tagihan tidak ditemukan" });
        if (user.role === ROLES.PASIEN && existing.patientId !== user.patientId) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "BILLING_PAY",
            resourceType: "BILLING",
            resourceId: existing.invoiceId,
            status: "FORBIDDEN_403",
            detail: "Percobaan IDOR membayar/mengakses tagihan pasien lain",
            ip,
          });
          return sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat mengakses tagihan milik sendiri" });
        }

        const body = await readJsonBody(req);
        const paid = billingObserver.payInvoice(payMatch[1], {
          paymentMethod: body.paymentMethod,
          tenderedAmountIdr: body.tenderedAmountIdr,
          cashierId: user.sub,
        });
        if (paid.encounterId) {
          encounterRepo.transitionBySystem(paid.encounterId, ENCOUNTER_STATES.PAID, { actorId: user.sub });
        }
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "BILLING_PAY",
          resourceType: "BILLING",
          resourceId: paid.invoiceId,
          detail: `Lunas via ${paid.paymentMethod} (Rp ${paid.patientPayableIdr}, kuitansi ${paid.receiptNumber})`,
          ip,
        });
        auditObserver.broadcastNotification({
          targetRoles: [ROLES.DIREKTUR, ROLES.RESEPSIONIS, ROLES.PASIEN],
          targetPatientId: paid.patientId,
          eventType: "INVOICE_PAID",
          title: `Tagihan Lunas (${paid.invoiceId})`,
          message: `Pembayaran via ${paid.paymentMethod} berhasil (${paid.receiptNumber}).`,
          resourceId: paid.invoiceId,
        });
        return sendJson(res, 200, { status: "PAID", data: paid });
      }

      // ── Local Demo/Test Reset (Disabled in Production) ──────────────
      if (method === "POST" && (pathname === "/api/test/reset" || pathname === "/api/admin/reset-demo")) {
        const isLocalAdmin = pathname === "/api/admin/reset-demo" && process.env.NODE_ENV !== "production";
        if (!allowTestReset && !isLocalAdmin) {
          return sendJson(res, 403, { error: "FORBIDDEN", message: "Reset demo dinonaktifkan di mode produksi" });
        }
        if (pathname === "/api/admin/reset-demo") {
          const user = guard(req, res, [ROLES.ADMIN], "DEMO_RESET", "SYSTEM");
          if (!user) return;
        }
        userRepo.resetDefaults();
        encounterRepo.resetDefaults();
        inventoryRepo.resetDefaults();
        prescriptionRepo.resetDefaults();
        billingObserver.reset();
        auditObserver.reset();
        revokedTokens.clear();
        if (pathname === "/api/admin/reset-demo") {
          seedOperationalShowcase();
          await writeSnapshotNow();
        }
        return sendJson(res, 200, { status: "RESET_OK" });
      }

      return sendJson(res, 404, { error: "NOT_FOUND", message: "Endpoint tidak ditemukan" });
    } catch (err) {
      const status = err.statusCode || 500;
      const code = err.code || "INTERNAL_ERROR";
      const message = status >= 500 ? "Terjadi kesalahan internal server" : err.message;
      const payload = { error: code, message };
      if (err.details) payload.details = err.details;
      return sendJson(res, status, payload);
    }
  });

  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  server.maxRequestsPerSocket = 0;

  return {
    server,
    userRepo,
    encounterRepo,
    inventoryRepo,
    prescriptionRepo,
    billingObserver,
    auditObserver,
    executiveService,
    flushPersistence: async () => {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
      }
      await writeSnapshotNow();
    },
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const host = process.env.HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 3000);
  const persistPath =
    process.env.ALLOW_TEST_RESET === "true" || process.env.DISABLE_PERSIST === "true"
      ? null
      : process.env.DATA_FILE || DEFAULT_DATA_FILE;
  const { server } = createAppServer({ persistPath });
  server.listen(port, host, () => {
    console.log(`Fons Vitae Foundation SIMRS Core listening at http://${host}:${port}${persistPath ? ` (persist: ${path.basename(persistPath)})` : " (in-memory)"}`);
  });
}
