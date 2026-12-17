import { isOwnedPatient, ROLES } from "../middleware/authJwt.js";
import { ENCOUNTER_STATES } from "../repositories/EncounterRepository.js";

export async function handleBillingRoutes(ctx, req, res, url, method, pathname, ip) {
  const { billingObserver, encounterRepo, auditObserver, guard, sendJson, readJsonBody } = ctx;

  if (method === "GET" && pathname === "/api/billing/invoices") {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "BILLING_LIST", "BILLING");
    if (!user) return true;

    if (user.role === ROLES.PASIEN) {
      const requestedPid = (url.searchParams.get("patientId") || "").trim();
      if (requestedPid) {
        if (!isOwnedPatient(user, requestedPid)) {
          auditObserver.record({
            actorId: user.sub,
            role: user.role,
            action: "BILLING_LIST",
            resourceType: "BILLING",
            resourceId: requestedPid,
            status: "FORBIDDEN_403",
            detail: "Percobaan IDOR melihat tagihan pasien di luar akun keluarga",
            ip,
          });
          sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat mengakses tagihan milik sendiri atau keluarga terdaftar" });
          return true;
        }
        const invoices = billingObserver.listInvoices({ patientId: requestedPid });
        sendJson(res, 200, { status: "OK", count: invoices.length, data: invoices });
        return true;
      }
      const allowedIds = Array.isArray(user.linkedPatientIds) && user.linkedPatientIds.length > 0
        ? user.linkedPatientIds
        : [user.patientId];
      const invoices = billingObserver.listInvoices({ patientIds: allowedIds });
      sendJson(res, 200, { status: "OK", count: invoices.length, data: invoices });
      return true;
    }

    const invoices = billingObserver.listInvoices();
    sendJson(res, 200, { status: "OK", count: invoices.length, data: invoices });
    return true;
  }

  const qrisMatch = pathname.match(/^\/api\/billing\/invoices\/([A-Za-z0-9_-]+)\/qris-session$/);
  if (method === "POST" && qrisMatch) {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "BILLING_QRIS_SESSION", "BILLING", qrisMatch[1]);
    if (!user) return true;
    const existing = billingObserver.findById(qrisMatch[1]);
    if (!existing) {
      sendJson(res, 404, { error: "INVOICE_NOT_FOUND", message: "Tagihan tidak ditemukan" });
      return true;
    }
    if (user.role === ROLES.PASIEN && !isOwnedPatient(user, existing.patientId)) {
      auditObserver.record({
        actorId: user.sub,
        role: user.role,
        action: "BILLING_QRIS_SESSION",
        resourceType: "BILLING",
        resourceId: existing.invoiceId,
        status: "FORBIDDEN_403",
        detail: "Percobaan IDOR membuat sesi QRIS tagihan pasien lain",
        ip,
      });
      sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat mengakses tagihan milik sendiri atau keluarga" });
      return true;
    }
    const session = billingObserver.createQrisSession(qrisMatch[1]);
    sendJson(res, 200, { status: "OK", data: session });
    return true;
  }

  const payMatch = pathname.match(/^\/api\/billing\/invoices\/([A-Za-z0-9_-]+)\/pay$/);
  if (method === "POST" && payMatch) {
    const user = guard(req, res, [ROLES.RESEPSIONIS, ROLES.PASIEN], "BILLING_PAY", "BILLING", payMatch[1]);
    if (!user) return true;
    const existing = billingObserver.findById(payMatch[1]);
    if (!existing) {
      sendJson(res, 404, { error: "INVOICE_NOT_FOUND", message: "Tagihan tidak ditemukan" });
      return true;
    }
    if (user.role === ROLES.PASIEN && !isOwnedPatient(user, existing.patientId)) {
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
      sendJson(res, 403, { error: "FORBIDDEN", message: "Anda hanya dapat mengakses tagihan milik sendiri" });
      return true;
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
    sendJson(res, 200, { status: "PAID", data: paid });
    return true;
  }

  return false;
}
