import { isOwnedPatient, ROLES } from "../middleware/authJwt.js";

function verifyClinicalPinWithLockout(ctx, user, body, { action, resourceId, label, ip, res }) {
  const { enforceClinicalPin, pinRateLimiter, userRepo, auditObserver, sendJson } = ctx;
  const supplied = body.clinicalPin !== undefined && body.clinicalPin !== null && String(body.clinicalPin).trim() !== "";
  if (!enforceClinicalPin && !supplied) {
    return true;
  }
  const key = `pin:${user.sub}`;
  const check = pinRateLimiter.check(key);
  if (!check.allowed) {
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action,
      resourceType: "PRESCRIPTION",
      resourceId,
      status: "RATE_LIMITED_429",
      detail: `${label} terkunci sementara (${check.retryAfterSec} dtk)`,
      ip,
    });
    sendJson(res, 429, {
      error: "TOO_MANY_PIN_ATTEMPTS",
      message: `PIN klinis terkunci sementara karena terlalu banyak percobaan salah. Coba lagi dalam ${check.retryAfterSec} detik.`,
    });
    return false;
  }
  if (!supplied || !userRepo.verifyClinicalPin(user.sub, String(body.clinicalPin))) {
    pinRateLimiter.recordFailure(key);
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action,
      resourceType: "PRESCRIPTION",
      resourceId,
      status: "UNAUTHORIZED_401",
      detail: `${label} tidak valid atau kosong`,
      ip,
    });
    sendJson(res, 401, {
      error: "INVALID_CLINICAL_PIN",
      message: supplied ? `${label} salah` : `${label} (6 digit) wajib diisi`,
    });
    return false;
  }
  pinRateLimiter.reset(key);
  return true;
}

export async function handlePharmacyRoutes(ctx, req, res, url, method, pathname, ip) {
  const { prescriptionRepo, inventoryRepo, facade, auditObserver, guard, sendJson, readJsonBody } = ctx;

  if (method === "GET" && pathname === "/api/prescriptions") {
    const user = guard(
      req,
      res,
      [ROLES.DOKTER, ROLES.APOTEKER, ROLES.PASIEN],
      "PRESCRIPTIONS_LIST",
      "PRESCRIPTION",
    );
    if (!user) return true;
    const statusFilter = url.searchParams.get("status") || undefined;

    if (user.role === ROLES.PASIEN) {
      const requestedPid = (url.searchParams.get("patientId") || "").trim();
      if (requestedPid) {
        if (!isOwnedPatient(user, requestedPid)) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "PRESCRIPTIONS_LIST",
            resourceType: "PRESCRIPTION",
            resourceId: requestedPid,
            status: "FORBIDDEN_403",
            detail: "Percobaan IDOR membaca resep pasien di luar akun keluarga",
            ip,
          });
          sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat mengakses resep milik sendiri atau keluarga terdaftar" });
          return true;
        }
        const rows = prescriptionRepo.list({ patientId: requestedPid, status: statusFilter });
        sendJson(res, 200, { status: "OK", count: rows.length, data: rows });
        return true;
      }
      const allowedIds = Array.isArray(user.linkedPatientIds) && user.linkedPatientIds.length > 0
        ? user.linkedPatientIds
        : [user.patientId];
      const rows = prescriptionRepo.list({ patientIds: allowedIds, status: statusFilter });
      sendJson(res, 200, { status: "OK", count: rows.length, data: rows });
      return true;
    }

    const rows = prescriptionRepo.list({
      doctorId: user.role === ROLES.DOKTER && url.searchParams.get("mine") === "true" ? user.sub : undefined,
      status: statusFilter,
      includeRaceSeed: url.searchParams.get("includeRace") === "true",
    });
    sendJson(res, 200, { status: "OK", count: rows.length, data: rows });
    return true;
  }

  if (method === "POST" && pathname === "/api/prescriptions") {
    const user = guard(req, res, [ROLES.DOKTER], "PRESCRIPTION_CREATE", "PRESCRIPTION");
    if (!user) return true;
    const body = await readJsonBody(req);
    if (!verifyClinicalPinWithLockout(ctx, user, body, {
      action: "PRESCRIPTION_CREATE",
      resourceId: null,
      label: "PIN Tanda Tangan Elektronik Dokter",
      ip,
      res,
    })) {
      return true;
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
      detail: `${rx.items.length} item obat untuk ${rx.patientId}${rx.safetyReport?.overrideApplied ? ` [CDSS OVERRIDE: ${rx.safetyReport.overrideReason}]` : ""}`,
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
    sendJson(res, 201, { status: "CREATED", data: rx });
    return true;
  }

  const clarifyMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/clarify$/);
  if (method === "POST" && clarifyMatch) {
    const user = guard(req, res, [ROLES.APOTEKER], "PRESCRIPTION_CLARIFY", "PRESCRIPTION", clarifyMatch[1]);
    if (!user) return true;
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
    sendJson(res, 200, { status: "NEEDS_CLARIFICATION", data: updated });
    return true;
  }

  const reviseMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/revise$/);
  if (method === "POST" && reviseMatch) {
    const user = guard(req, res, [ROLES.DOKTER], "PRESCRIPTION_REVISE", "PRESCRIPTION", reviseMatch[1]);
    if (!user) return true;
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
    sendJson(res, 201, { status: "REVISED", data: result });
    return true;
  }

  const dispenseMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/dispense$/);
  if (method === "POST" && dispenseMatch) {
    const user = guard(req, res, [ROLES.APOTEKER], "PRESCRIPTION_DISPENSE", "PRESCRIPTION", dispenseMatch[1]);
    if (!user) return true;

    const body = await readJsonBody(req);
    if (!verifyClinicalPinWithLockout(ctx, user, body, {
      action: "PRESCRIPTION_DISPENSE",
      resourceId: dispenseMatch[1],
      label: "PIN Verifikasi Apoteker",
      ip,
      res,
    })) {
      return true;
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
      message: "E-Etiket telah diterbitkan dan tagihan otomatis tersedia di Kasir.",
      resourceId: prescriptionId,
    });
    sendJson(res, 200, { status: "DISPENSED", data: result });
    return true;
  }

  const returnMatch = pathname.match(/^\/api\/prescriptions\/([A-Za-z0-9_-]+)\/return$/);
  if (method === "POST" && returnMatch) {
    const user = guard(req, res, [ROLES.APOTEKER], "PRESCRIPTION_RETURN", "PRESCRIPTION", returnMatch[1]);
    if (!user) return true;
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
      message: "Stok FEFO dikembalikan dan tagihan disesuaikan.",
      resourceId: returnMatch[1],
    });
    sendJson(res, 200, { status: "RETURNED", data: result });
    return true;
  }

  // Inventory: Public DTO vs Pharmacy FEFO Batches & Restock
  if (method === "GET" && pathname === "/api/inventory") {
    const user = guard(req, res, [ROLES.DOKTER, ROLES.APOTEKER], "INVENTORY_LIST", "INVENTORY");
    if (!user) return true;
    const data = user.role === ROLES.APOTEKER
      ? inventoryRepo.listPharmacyInventory()
      : inventoryRepo.listPublicCatalog();
    sendJson(res, 200, { status: "OK", scope: user.role === ROLES.APOTEKER ? "PHARMACY_FEFO" : "PUBLIC_DTO", data });
    return true;
  }

  const invMatch = pathname.match(/^\/api\/inventory\/([A-Za-z0-9_-]+)$/);
  if (method === "GET" && invMatch) {
    const user = guard(req, res, [ROLES.DOKTER, ROLES.APOTEKER, ROLES.RESEPSIONIS], "INVENTORY_READ_DTO", "INVENTORY", invMatch[1]);
    if (!user) return true;
    const stock = inventoryRepo.getPublicStock(invMatch[1]);
    if (!stock) {
      sendJson(res, 404, { error: "DRUG_NOT_FOUND", message: "Obat tidak ditemukan" });
      return true;
    }
    sendJson(res, 200, { status: "OK", data: stock });
    return true;
  }

  const restockMatch = pathname.match(/^\/api\/inventory\/([A-Za-z0-9_-]+)\/restock$/);
  if (method === "POST" && restockMatch) {
    const user = guard(req, res, [ROLES.APOTEKER], "INVENTORY_RESTOCK", "INVENTORY", restockMatch[1]);
    if (!user) return true;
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
    sendJson(res, 200, { status: "RESTOCKED", data: updated });
    return true;
  }

  return false;
}
