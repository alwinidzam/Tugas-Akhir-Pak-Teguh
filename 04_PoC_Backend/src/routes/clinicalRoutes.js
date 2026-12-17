import { isOwnedPatient, ROLES } from "../middleware/authJwt.js";
import { ENCOUNTER_BILLABLE_EVENT } from "../observers/BillingObserver.js";
import { ENCOUNTER_STATES } from "../repositories/EncounterRepository.js";

export async function handleClinicalRoutes(ctx, req, res, url, method, pathname, ip) {
  const { encounterRepo, auditObserver, eventBus, guard, sendJson, readJsonBody } = ctx;

  // Master Patient Index (Resepsionis CRUD; Perawat/Dokter Read)
  if (method === "GET" && pathname === "/api/patients") {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.DOKTER], "PATIENTS_LIST", "PATIENT");
    if (!user) return true;
    sendJson(res, 200, { status: "OK", data: encounterRepo.listPatients() });
    return true;
  }

  if (method === "GET" && pathname === "/api/patients/family") {
    const user = guard(req, res, [ROLES.PASIEN], "PATIENT_FAMILY_READ", "PATIENT");
    if (!user) return true;
    const ids = Array.isArray(user.linkedPatientIds) && user.linkedPatientIds.length > 0
      ? user.linkedPatientIds
      : [user.patientId];
    const profiles = ids.map((pid) => encounterRepo.findPatient(pid)).filter(Boolean);
    sendJson(res, 200, { status: "OK", data: profiles });
    return true;
  }

  if (method === "POST" && pathname === "/api/patients") {
    const user = guard(req, res, [ROLES.RESEPSIONIS], "PATIENT_REGISTER", "PATIENT");
    if (!user) return true;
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
    sendJson(res, 201, { status: "CREATED", data: created });
    return true;
  }

  // Receptionist QR Ticket Lookup & One-Click Check-In by Code
  if (method === "GET" && pathname === "/api/encounters/lookup") {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PERAWAT], "ENCOUNTER_LOOKUP", "ENCOUNTER");
    if (!user) return true;
    const code = (url.searchParams.get("code") || "").trim();
    if (!code) {
      sendJson(res, 400, { error: "VALIDATION_ERROR", message: "Kode tiket, nomor antrean, atau No. RM wajib diisi" });
      return true;
    }
    const found = encounterRepo.lookupEncounterByCode(code);
    if (!found) {
      sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: `Tiket atau antrean '${code}' tidak ditemukan` });
      return true;
    }
    if (user.role === ROLES.RESEPSIONIS) {
      found.triage = found.triage ? { acuityLevel: found.triage.assessment.acuityLevel, recordedAt: found.triage.recordedAt } : null;
      found.clinicalRecord = null;
    }
    sendJson(res, 200, { status: "OK", data: found });
    return true;
  }

  if (method === "POST" && pathname === "/api/encounters/check-in-by-code") {
    const user = guard(req, res, [ROLES.RESEPSIONIS], "ENCOUNTER_CHECKIN_CODE", "ENCOUNTER");
    if (!user) return true;
    const body = await readJsonBody(req);
    const code = String(body.code || "").trim();
    if (!code) {
      sendJson(res, 400, { error: "VALIDATION_ERROR", message: "Kode tiket QR atau nomor antrean wajib diisi" });
      return true;
    }
    const found = encounterRepo.lookupEncounterByCode(code);
    if (!found) {
      sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: `Tiket '${code}' tidak ditemukan` });
      return true;
    }
    const updated = encounterRepo.checkInEncounter(found.encounterId, {
      sepNumber: body.sepNumber,
      actorId: user.sub,
    });
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "ENCOUNTER_CHECKIN",
      resourceType: "ENCOUNTER",
      resourceId: updated.encounterId,
      detail: `Check-in QR (${code}) -> antrean ${updated.queueNumber} ke ${updated.clinicName}`,
      ip,
    });
    auditObserver.broadcastNotification({
      targetRoles: [ROLES.PERAWAT, ROLES.PASIEN],
      targetPatientId: updated.patientId,
      eventType: "ENCOUNTER_CHECKED_IN",
      title: `Check-In QR Selesai (${updated.queueNumber})`,
      message: `Pasien ${updated.patientName} siap menjalani Triase Perawat di ${updated.clinicName}.`,
      resourceId: updated.encounterId,
    });
    sendJson(res, 200, { status: "CHECKED_IN", data: updated });
    return true;
  }

  // Encounters List & Booking
  if (method === "GET" && pathname === "/api/encounters") {
    const user = guard(
      req,
      res,
      [ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.DOKTER, ROLES.PASIEN],
      "ENCOUNTERS_LIST",
      "ENCOUNTER",
    );
    if (!user) return true;

    if (user.role === ROLES.PASIEN) {
      const requestedPid = (url.searchParams.get("patientId") || "").trim();
      if (requestedPid) {
        if (!isOwnedPatient(user, requestedPid)) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "ENCOUNTERS_LIST",
            resourceType: "ENCOUNTER",
            resourceId: requestedPid,
            status: "FORBIDDEN_403",
            detail: "Percobaan IDOR membaca riwayat kunjungan pasien di luar akun keluarga",
            ip,
          });
          sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat mengakses kunjungan milik sendiri atau keluarga terdaftar" });
          return true;
        }
        sendJson(res, 200, {
          status: "OK",
          data: encounterRepo.listEncounters({ patientId: requestedPid, includeClinical: true }),
        });
        return true;
      }
      const allowedIds = Array.isArray(user.linkedPatientIds) && user.linkedPatientIds.length > 0
        ? user.linkedPatientIds
        : [user.patientId];
      sendJson(res, 200, {
        status: "OK",
        data: encounterRepo.listEncounters({ patientIds: allowedIds, includeClinical: true }),
      });
      return true;
    }
    if (user.role === ROLES.RESEPSIONIS) {
      sendJson(res, 200, {
        status: "OK",
        data: encounterRepo.listEncounters({ includeClinical: false }),
      });
      return true;
    }
    const clinicScope = url.searchParams.get("allUnits") === "true" ? undefined : user.unitId;
    sendJson(res, 200, {
      status: "OK",
      unitScope: clinicScope,
      data: encounterRepo.listEncounters({ clinicId: clinicScope, includeClinical: true }),
    });
    return true;
  }

  if (method === "POST" && pathname === "/api/encounters") {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "ENCOUNTER_BOOK", "ENCOUNTER");
    if (!user) return true;
    const body = await readJsonBody(req);
    let patientId = body.patientId;
    if (user.role === ROLES.PASIEN) {
      patientId = body.patientId || user.patientId;
      if (!isOwnedPatient(user, patientId)) {
        auditObserver.record({
          actorId: user.sub,
          role: user.role,
          action: "ENCOUNTER_BOOK",
          resourceType: "ENCOUNTER",
          resourceId: patientId,
          status: "FORBIDDEN_403",
          detail: "Percobaan IDOR membuat reservasi atas nama pasien di luar akun keluarga",
          ip,
        });
        sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat memesan jadwal untuk diri sendiri atau anggota keluarga terdaftar" });
        return true;
      }
    }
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
    sendJson(res, 201, { status: "CREATED", data: created });
    return true;
  }

  const checkInMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/check-in$/);
  if (method === "POST" && checkInMatch) {
    const user = guard(req, res, [ROLES.RESEPSIONIS], "ENCOUNTER_CHECKIN", "ENCOUNTER", checkInMatch[1]);
    if (!user) return true;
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
    sendJson(res, 200, { status: "CHECKED_IN", data: updated });
    return true;
  }

  const rescheduleMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/reschedule$/);
  if (method === "POST" && rescheduleMatch) {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "ENCOUNTER_RESCHEDULE", "ENCOUNTER", rescheduleMatch[1]);
    if (!user) return true;
    const existing = encounterRepo.findById(rescheduleMatch[1]);
    if (!existing) {
      sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: "Kunjungan tidak ditemukan" });
      return true;
    }
    if (user.role === ROLES.PASIEN && !isOwnedPatient(user, existing.patientId)) {
      auditObserver.record({
        actorId: user.sub,
        role: user.role,
        action: "ENCOUNTER_RESCHEDULE",
        resourceType: "ENCOUNTER",
        resourceId: existing.encounterId,
        status: "FORBIDDEN_403",
        detail: "Percobaan IDOR menjadwal ulang antrean pasien lain",
        ip,
      });
      sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat menjadwal ulang antrean milik sendiri atau keluarga" });
      return true;
    }
    const body = await readJsonBody(req);
    const updated = encounterRepo.rescheduleEncounter(rescheduleMatch[1], {
      newScheduleId: body.newScheduleId,
      reason: body.reason || "Perubahan jadwal",
      actorId: user.sub,
    });
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "ENCOUNTER_RESCHEDULE",
      resourceType: "ENCOUNTER",
      resourceId: updated.encounterId,
      detail: `Jadwal ulang ke ${updated.clinicName} (${updated.queueNumber}, kode ${updated.ticketCode})`,
      ip,
    });
    auditObserver.broadcastNotification({
      targetRoles: [ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.PASIEN],
      targetPatientId: updated.patientId,
      eventType: "ENCOUNTER_RESCHEDULED",
      title: `Jadwal Diubah (${updated.queueNumber})`,
      message: `${updated.patientName} dipindahkan ke ${updated.clinicName} (${updated.doctorName}).`,
      resourceId: updated.encounterId,
    });
    sendJson(res, 200, { status: "RESCHEDULED", data: updated });
    return true;
  }

  const cancelMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/cancel$/);
  if (method === "POST" && cancelMatch) {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "ENCOUNTER_CANCEL", "ENCOUNTER", cancelMatch[1]);
    if (!user) return true;
    const existing = encounterRepo.findById(cancelMatch[1]);
    if (!existing) {
      sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: "Kunjungan tidak ditemukan" });
      return true;
    }
    if (user.role === ROLES.PASIEN && !isOwnedPatient(user, existing.patientId)) {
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
      sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat membatalkan antrean milik sendiri" });
      return true;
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
    sendJson(res, 200, { status: updated.status, data: updated });
    return true;
  }

  // Perawat: Triase & Asesmen Awal (NEWS2 / BMI / MAP / Alergi)
  const triageMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/triage$/);
  if (method === "POST" && triageMatch) {
    const user = guard(req, res, [ROLES.PERAWAT], "TRIAGE_RECORD", "ENCOUNTER", triageMatch[1]);
    if (!user) return true;
    const existing = encounterRepo.findById(triageMatch[1]);
    if (!existing) {
      sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: "Kunjungan tidak ditemukan" });
      return true;
    }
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
      sendJson(res, 403, {
        error: "UNIT_SCOPE_FORBIDDEN",
        message: `Perawat unit ${user.unitId} tidak berwenang melakukan triase pasien di ${existing.clinicName}`,
      });
      return true;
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
    sendJson(res, 200, { status: "TRIAGE_DONE", data: updated });
    return true;
  }

  // Dokter: CPPT/SOAP + ICD-10 + Odontogram + Consultation-Only Billing + Emergency Break-Glass
  const consultMatch = pathname.match(/^\/api\/encounters\/([A-Za-z0-9_-]+)\/consultation$/);
  if (method === "POST" && consultMatch) {
    const user = guard(req, res, [ROLES.DOKTER], "EHR_CONSULTATION_WRITE", "ENCOUNTER", consultMatch[1]);
    if (!user) return true;
    const existing = encounterRepo.findById(consultMatch[1]);
    if (!existing) {
      sendJson(res, 404, { error: "ENCOUNTER_NOT_FOUND", message: "Kunjungan tidak ditemukan" });
      return true;
    }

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
      sendJson(res, 403, {
        error: "UNIT_SCOPE_FORBIDDEN",
        message: `Dokter unit ${user.unitId} tidak memiliki akses ke ${existing.clinicName}. Gunakan prosedur darurat Break-Glass dengan alasan klinis jika gawat darurat.`,
      });
      return true;
    }

    const updated = encounterRepo.recordConsultation(consultMatch[1], body, {
      doctorId: user.sub,
      doctorName: user.fullName || user.sub,
    });

    if (updated.status === ENCOUNTER_STATES.READY_FOR_PAYMENT) {
      eventBus.emit(ENCOUNTER_BILLABLE_EVENT, {
        encounterId: updated.encounterId,
        patientId: updated.patientId,
        clinicName: updated.clinicName,
        serviceLabel: `Konsultasi ${updated.clinicName} (${updated.clinicalRecord.diagnosisCode})`,
        consultationFeeIdr: updated.consultationFeeIdr,
        labFeeIdr: updated.clinicalRecord.labFeeIdr || 0,
        payerType: updated.payerType,
        sepNumber: updated.sepNumber || null,
      });
    }

    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: breakGlass ? "EHR_BREAK_GLASS_WRITE" : "EHR_CONSULTATION_WRITE",
      resourceType: "ENCOUNTER",
      resourceId: updated.encounterId,
      detail: breakGlass
        ? `BREAK-GLASS lintas poli (${user.unitId} -> ${existing.clinicId}): ${body.breakGlassReason}`
        : `CPPT/SOAP ICD-10 ${updated.clinicalRecord.diagnosisCode} (${updated.clinicalRecord.diagnosisName})${updated.clinicalRecord.completeWithoutRx ? " [Tanpa Resep -> Kasir]" : ""}`,
      breakGlass,
      ip,
    });
    auditObserver.broadcastNotification({
      targetRoles: [ROLES.RESEPSIONIS, ROLES.DOKTER, ROLES.PASIEN],
      targetPatientId: updated.patientId,
      eventType: updated.status === ENCOUNTER_STATES.READY_FOR_PAYMENT ? "ENCOUNTER_BILLABLE" : "CONSULTATION_SAVED",
      title: updated.status === ENCOUNTER_STATES.READY_FOR_PAYMENT
        ? `Siap Pembayaran Kasir (${updated.queueNumber})`
        : `CPPT/SOAP Tersimpan (${updated.queueNumber})`,
      message: updated.status === ENCOUNTER_STATES.READY_FOR_PAYMENT
        ? `Konsultasi selesai tanpa obat. Tagihan konsultasi otomatis diterbitkan di Kasir.`
        : `Diagnosis ${updated.clinicalRecord.diagnosisCode} dicatat oleh ${user.fullName || user.sub}.`,
      resourceId: updated.encounterId,
    });
    sendJson(res, 200, { status: "CONSULTATION_SAVED", data: updated });
    return true;
  }

  return false;
}
