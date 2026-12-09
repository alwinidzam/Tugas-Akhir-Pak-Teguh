import crypto from "node:crypto";

export const PRESCRIPTION_DISPENSED_EVENT = "PRESCRIPTION_DISPENSED";
export const PRESCRIPTION_RETURNED_EVENT = "PRESCRIPTION_RETURNED";

/**
 * BillingObserver (Observer Pattern + Parnas Low Coupling).
 * Subscribes exclusively to domain events; has ZERO dependency on InventoryRepository or DB_Stok_Obat.
 * Applies Payer Coverage rules (UMUM, BPJS Kesehatan, ASURANSI) and handles cashier checkout & returns.
 */
export class BillingObserver {
  #invoices = [];
  #byId = new Map();

  constructor(eventBus) {
    this.eventBus = eventBus;
    this.eventBus.on(PRESCRIPTION_DISPENSED_EVENT, (payload) => {
      this.handlePrescriptionDispensed(payload);
    });
    this.eventBus.on(PRESCRIPTION_RETURNED_EVENT, (payload) => {
      this.handlePrescriptionReturned(payload);
    });
  }

  handlePrescriptionDispensed(payload) {
    const payerType = ["UMUM", "BPJS", "ASURANSI"].includes(payload.payerType) ? payload.payerType : "UMUM";
    const consultationFeeIdr = Number(payload.consultationFeeIdr || 0);
    const labFeeIdr = Number(payload.labFeeIdr || 0);
    const drugAmountIdr = Number(payload.totalAmountIdr || 0);
    const grossTotalIdr = drugAmountIdr + consultationFeeIdr + labFeeIdr;

    let payerCoveredIdr = 0;
    let patientPayableIdr = grossTotalIdr;
    if (payerType === "BPJS") {
      payerCoveredIdr = grossTotalIdr;
      patientPayableIdr = 0;
    } else if (payerType === "ASURANSI") {
      payerCoveredIdr = Math.round(grossTotalIdr * 0.8);
      patientPayableIdr = grossTotalIdr - payerCoveredIdr;
    }

    const invoice = {
      invoiceId: `INV-${crypto.randomBytes(5).toString("hex").toUpperCase()}`,
      prescriptionId: payload.prescriptionId,
      encounterId: payload.encounterId ?? null,
      patientId: payload.patientId,
      drugCode: payload.drugCode,
      drugName: payload.drugName,
      qty: payload.qty,
      items: Array.isArray(payload.items) ? payload.items : [
        { drugCode: payload.drugCode, drugName: payload.drugName, qty: payload.qty, subtotalIdr: drugAmountIdr },
      ],
      consultationFeeIdr,
      labFeeIdr,
      drugAmountIdr,
      totalAmountIdr: grossTotalIdr,
      payerType,
      sepNumber: payload.sepNumber ?? null,
      payerCoveredIdr,
      patientPayableIdr,
      status: payerType === "BPJS" ? "COVERED_BPJS" : "UNPAID",
      paymentMethod: payerType === "BPJS" ? "BPJS_KLAIM" : null,
      paidAmountIdr: payerType === "BPJS" ? 0 : null,
      changeIdr: 0,
      receiptNumber: payerType === "BPJS" ? `KLM-${crypto.randomBytes(4).toString("hex").toUpperCase()}` : null,
      cashierId: null,
      issuedAt: new Date().toISOString(),
      paidAt: payerType === "BPJS" ? new Date().toISOString() : null,
    };

    if (this.#invoices.length >= 20000) {
      const oldest = this.#invoices.shift();
      if (oldest) this.#byId.delete(oldest.invoiceId);
    }
    this.#invoices.push(invoice);
    this.#byId.set(invoice.invoiceId, invoice);
    return invoice;
  }

  handlePrescriptionReturned(payload) {
    const target = this.#invoices.find((inv) => inv.prescriptionId === payload.prescriptionId);
    if (!target) return null;
    target.status = target.status === "PAID" ? "REFUNDED" : "VOID_RETURNED";
    target.refundAmountIdr = target.patientPayableIdr;
    target.returnedAt = new Date().toISOString();
    target.returnReason = payload.reason || "Retur obat farmasi";
    return { ...target };
  }

  payInvoice(invoiceId, { paymentMethod = "TUNAI", tenderedAmountIdr, cashierId }) {
    const inv = this.#byId.get(invoiceId);
    if (!inv) {
      const err = new Error(`Tagihan ${invoiceId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "INVOICE_NOT_FOUND";
      throw err;
    }
    if (inv.status === "PAID" || inv.status === "COVERED_BPJS") {
      const err = new Error(`Tagihan ${invoiceId} sudah lunas`);
      err.statusCode = 409;
      err.code = "ALREADY_PAID";
      throw err;
    }
    if (inv.status === "VOID_RETURNED" || inv.status === "REFUNDED") {
      const err = new Error(`Tagihan ${invoiceId} sudah dibatalkan karena retur obat`);
      err.statusCode = 409;
      err.code = "INVOICE_VOIDED";
      throw err;
    }

    const validMethods = ["TUNAI", "QRIS", "VA", "DEBIT", "CARD", "INSURANCE_GL", "BPJS_KLAIM"];
    const method = validMethods.includes(String(paymentMethod).toUpperCase())
      ? String(paymentMethod).toUpperCase()
      : "TUNAI";

    const paid = tenderedAmountIdr !== undefined ? Number(tenderedAmountIdr) : inv.patientPayableIdr;
    if (!Number.isFinite(paid) || paid < inv.patientPayableIdr) {
      const err = new Error(`Nominal pembayaran (Rp ${paid}) kurang dari tagihan pasien (Rp ${inv.patientPayableIdr})`);
      err.statusCode = 400;
      err.code = "INSUFFICIENT_PAYMENT";
      throw err;
    }

    inv.status = "PAID";
    inv.paymentMethod = method;
    inv.paidAmountIdr = paid;
    inv.changeIdr = method === "TUNAI" ? paid - inv.patientPayableIdr : 0;
    inv.receiptNumber = `KWT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    inv.cashierId = cashierId;
    inv.paidAt = new Date().toISOString();
    return structuredClone(inv);
  }

  findById(invoiceId) {
    const inv = this.#byId.get(invoiceId);
    return inv ? structuredClone(inv) : null;
  }

  listInvoices({ patientId } = {}) {
    const rows = patientId
      ? this.#invoices.filter((inv) => inv.patientId === patientId)
      : this.#invoices;
    return rows.map((inv) => structuredClone(inv));
  }

  countInvoices() {
    return this.#invoices.length;
  }

  getRevenueSummary() {
    let grossRevenueIdr = 0;
    let collectedCashIdr = 0;
    let bpjsClaimIdr = 0;
    let insuranceClaimIdr = 0;
    let unpaidIdr = 0;
    const byPayer = { UMUM: 0, BPJS: 0, ASURANSI: 0 };

    let activeInvoices = 0;
    let voidedInvoices = 0;
    for (const inv of this.#invoices) {
      if (inv.status === "VOID_RETURNED" || inv.status === "REFUNDED") {
        voidedInvoices += 1;
        continue;
      }
      activeInvoices += 1;
      grossRevenueIdr += inv.totalAmountIdr;
      byPayer[inv.payerType] = (byPayer[inv.payerType] || 0) + 1;
      if (inv.status === "PAID") collectedCashIdr += inv.patientPayableIdr;
      if (inv.payerType === "BPJS") bpjsClaimIdr += inv.payerCoveredIdr;
      if (inv.payerType === "ASURANSI") insuranceClaimIdr += inv.payerCoveredIdr;
      if (inv.status === "UNPAID") unpaidIdr += inv.patientPayableIdr;
    }

    return {
      totalInvoices: activeInvoices,
      voidedInvoices,
      grossRevenueIdr,
      collectedCashIdr,
      bpjsClaimIdr,
      insuranceClaimIdr,
      unpaidIdr,
      byPayer,
    };
  }

  reset() {
    this.#invoices = [];
    this.#byId.clear();
  }

  exportSnapshot() {
    return { invoices: this.#invoices.map((inv) => structuredClone(inv)) };
  }

  importSnapshot(snap) {
    if (!snap || !Array.isArray(snap.invoices)) return;
    this.reset();
    for (const inv of snap.invoices.slice(-20000)) {
      const copy = structuredClone(inv);
      this.#invoices.push(copy);
      this.#byId.set(copy.invoiceId, copy);
    }
  }
}
