import { ROLES } from "../middleware/authJwt.js";

export async function handleHospitalOpsRoutes(ctx, req, res, url, method, pathname, ip) {
  const { encounterRepo, auditObserver, guard, sendJson, readJsonBody } = ctx;

  if (method === "GET" && pathname === "/api/hospital/operations") {
    const user = guard(
      req,
      res,
      [ROLES.DIREKTUR, ROLES.ADMIN, ROLES.RESEPSIONIS, ROLES.PERAWAT, ROLES.DOKTER],
      "HOSPITAL_OPS_READ",
      "OPERATIONS",
    );
    if (!user) return true;
    const ops = encounterRepo.getHospitalOperations();
    if (user.role === ROLES.DIREKTUR || user.role === ROLES.ADMIN) {
      ops.diagnostics = [];
    }
    sendJson(res, 200, { status: "OK", data: ops });
    return true;
  }

  const bedMatch = pathname.match(/^\/api\/hospital\/beds\/([A-Za-z0-9_-]+)$/);
  if (method === "PATCH" && bedMatch) {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PERAWAT], "BED_STATUS_UPDATE", "BED", bedMatch[1]);
    if (!user) return true;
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
    sendJson(res, 200, { status: "UPDATED", data: updated });
    return true;
  }

  if (method === "POST" && pathname === "/api/hospital/igd") {
    const user = guard(req, res, [ROLES.PERAWAT, ROLES.DOKTER, ROLES.RESEPSIONIS], "IGD_CASE_CREATE", "IGD");
    if (!user) return true;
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
    sendJson(res, 201, { status: "CREATED", data: created });
    return true;
  }

  if (method === "POST" && pathname === "/api/hospital/diagnostics") {
    const user = guard(req, res, [ROLES.DOKTER], "DIAGNOSTIC_CREATE", "DIAGNOSTIC");
    if (!user) return true;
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
    sendJson(res, 201, { status: "CREATED", data: created });
    return true;
  }

  const diagMatch = pathname.match(/^\/api\/hospital\/diagnostics\/([A-Za-z0-9_-]+)\/verify$/);
  if (method === "POST" && diagMatch) {
    const user = guard(req, res, [ROLES.DOKTER], "DIAGNOSTIC_VERIFY", "DIAGNOSTIC", diagMatch[1]);
    if (!user) return true;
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
      title: "Hasil Penunjang Terverifikasi",
      message: `${updated.testName} telah diverifikasi oleh ${updated.verifiedBy}.`,
      resourceId: updated.orderId,
    });
    sendJson(res, 200, { status: "VERIFIED", data: updated });
    return true;
  }

  // IBS (Instalasi Bedah Sentral) & WHO Surgical Safety Checklist
  if (method === "GET" && pathname === "/api/hospital/surgery") {
    const user = guard(
      req,
      res,
      [ROLES.DIREKTUR, ROLES.PERAWAT, ROLES.DOKTER],
      "SURGERY_LIST",
      "SURGERY",
    );
    if (!user) return true;
    sendJson(res, 200, { status: "OK", data: encounterRepo.listSurgeryCases() });
    return true;
  }

  const surgeryMatch = pathname.match(/^\/api\/hospital\/surgery\/([A-Za-z0-9_-]+)\/checklist$/);
  if (method === "PATCH" && surgeryMatch) {
    const user = guard(req, res, [ROLES.PERAWAT, ROLES.DOKTER], "SURGERY_CHECKLIST_UPDATE", "SURGERY", surgeryMatch[1]);
    if (!user) return true;
    const body = await readJsonBody(req);
    const updated = encounterRepo.updateSurgicalChecklist(
      surgeryMatch[1],
      { phase: body.phase, checks: body.checks || {}, status: body.status || null },
      user.fullName || user.sub,
    );
    auditObserver.record({
      actorId: user.sub,
      role: user.role,
      action: "SURGERY_CHECKLIST_UPDATE",
      resourceType: "SURGERY",
      resourceId: updated.caseId,
      detail: `WHO Surgical Checklist fase ${body.phase || "status"} (${updated.room}) -> ${updated.status}`,
      ip,
    });
    auditObserver.broadcastNotification({
      targetRoles: [ROLES.DIREKTUR, ROLES.PERAWAT, ROLES.DOKTER],
      eventType: "HOSPITAL_OPS_UPDATED",
      title: `IBS WHO Checklist (${updated.caseId})`,
      message: `${updated.room} · ${updated.procedure} (${updated.status}).`,
      resourceId: updated.caseId,
    });
    sendJson(res, 200, { status: "UPDATED", data: updated });
    return true;
  }

  return false;
}
