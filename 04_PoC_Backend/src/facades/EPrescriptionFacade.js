import {
  PRESCRIPTION_DISPENSED_EVENT,
  PRESCRIPTION_RETURNED_EVENT,
} from "../observers/BillingObserver.js";
import { ENCOUNTER_STATES } from "../repositories/EncounterRepository.js";
import { evaluatePrescriptionSafety } from "../services/ClinicalSafetyEngine.js";

/**
 * EPrescriptionFacade (Facade Pattern).
 * Coordinates Clinical Safety (CDSS Allergy/DDI), Multi-Item Prescription Repository,
 * Atomic Multi-Batch FEFO Inventory deduction, Pharmacist Clarification/Revision Loop,
 * Return Compensation, Encounter State syncing, and decoupled Domain Events.
 */
export class EPrescriptionFacade {
  #rxInFlight = new Map();
  #idemInFlight = new Map();

  constructor({ prescriptionRepo, inventoryRepo, encounterRepo = null, eventBus, simulateIoMs = 0 }) {
    this.prescriptionRepo = prescriptionRepo;
    this.inventoryRepo = inventoryRepo;
    this.encounterRepo = encounterRepo;
    this.eventBus = eventBus;
    this.simulateIoMs = simulateIoMs;
  }

  async #runExclusiveRx(prescriptionId, task) {
    const prev = this.#rxInFlight.get(prescriptionId) || Promise.resolve();
    let release;
    const gate = new Promise((r) => { release = r; });
    const chain = prev.then(() => gate, () => gate);
    this.#rxInFlight.set(prescriptionId, chain);
    await prev.catch(() => {});
    try {
      return await task();
    } finally {
      release();
      if (this.#rxInFlight.get(prescriptionId) === chain) {
        this.#rxInFlight.delete(prescriptionId);
      }
    }
  }

  #normalizeItems({ items, drugCode, qty, dosage }) {
    const rawList = Array.isArray(items) && items.length > 0
      ? items
      : drugCode
        ? [{ drugCode, qty, dosage }]
        : [];

    if (rawList.length === 0) {
      const err = new Error("Minimal 1 item obat (drugCode & qty > 0) wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }

    return rawList.map((it) => {
      const q = Number(it.qty);
      if (!it.drugCode || !Number.isInteger(q) || q <= 0) {
        const err = new Error("Setiap item resep wajib memiliki drugCode dan qty bilangan bulat > 0");
        err.statusCode = 400;
        err.code = "VALIDATION_ERROR";
        throw err;
      }
      const stock = this.inventoryRepo.getPublicStock(it.drugCode);
      if (!stock) {
        const err = new Error(`Obat ${it.drugCode} tidak ditemukan di formularium`);
        err.statusCode = 404;
        err.code = "DRUG_NOT_FOUND";
        throw err;
      }
      return {
        drugCode: stock.drugCode,
        drugName: stock.drugName,
        dosageForm: stock.dosageForm,
        qty: q,
        dosage: String(it.dosage || "3x1 sesudah makan").trim(),
        route: String(it.route || "Oral").trim(),
        notes: String(it.notes || "").trim(),
      };
    });
  }

  createPrescription({
    patientId,
    doctorId,
    encounterId = null,
    items,
    drugCode,
    qty,
    dosage,
    overrideAllergy = false,
    overrideReason = "",
    replacesPrescriptionId = null,
    version = 1,
  }) {
    if (!patientId) {
      const err = new Error("patientId wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }

    const normalizedItems = this.#normalizeItems({ items, drugCode, qty, dosage });

    // Gather patient allergies & demographics (age/weight for paediatric CDSS) from MPI & active Triage.
    let patientAllergies = [];
    let patientProfile = null;
    if (this.encounterRepo) {
      const pat = this.encounterRepo.findPatient(patientId);
      if (pat) {
        patientAllergies = [...pat.allergies];
        patientProfile = { birthDate: pat.birthDate || null, weightKg: pat.weightKg || null };
      }
      if (encounterId) {
        const enc = this.encounterRepo.findById(encounterId);
        if (enc?.triage?.allergies) {
          patientAllergies = Array.from(new Set([...patientAllergies, ...enc.triage.allergies]));
        }
        if (enc?.triage?.weightKg) {
          patientProfile = { ...(patientProfile || {}), weightKg: enc.triage.weightKg };
        }
      }
    }

    const existingActiveDrugCodes = this.prescriptionRepo.listActiveDrugCodesForPatient
      ? this.prescriptionRepo.listActiveDrugCodesForPatient(patientId, replacesPrescriptionId)
      : [];

    const safetyReport = evaluatePrescriptionSafety({
      items: normalizedItems,
      patientAllergies,
      existingActiveDrugCodes,
      patientProfile,
      overrideAllergy,
      overrideReason,
    });

    if (safetyReport.blocked) {
      const err = new Error(
        safetyReport.allergyConflicts[0]?.message ||
          safetyReport.paediatricAlerts[0]?.message ||
          safetyReport.doseWarnings[0]?.message ||
          "Resep diblokir oleh Clinical Decision Support System (CDSS)",
      );
      err.statusCode = 422;
      err.code =
        safetyReport.allergyConflicts.length > 0
          ? "ALLERGY_CONTRAINDICATION"
          : safetyReport.paediatricAlerts.length > 0
            ? "PAEDIATRIC_DOSE_WARNING"
            : "DOSE_LIMIT_EXCEEDED";
      err.details = safetyReport;
      throw err;
    }

    const rx = this.prescriptionRepo.create({
      patientId,
      doctorId,
      encounterId,
      items: normalizedItems,
      safetyReport,
      replacesPrescriptionId,
      version,
    });

    if (this.encounterRepo && encounterId) {
      this.encounterRepo.transitionBySystem(encounterId, ENCOUNTER_STATES.PHARMACY_REVIEW, {
        actorId: doctorId,
        prescriptionId: rx.prescriptionId,
      });
    }

    return rx;
  }

  clarifyPrescription({ prescriptionId, pharmacistId, reason, checklist = null }) {
    if (!reason || !String(reason).trim()) {
      const err = new Error("Alasan klarifikasi ke dokter wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const rx = this.prescriptionRepo.findById(prescriptionId);
    if (!rx) {
      const err = new Error(`Resep ${prescriptionId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "PRESCRIPTION_NOT_FOUND";
      throw err;
    }
    if (rx.status !== "PENDING") {
      const err = new Error(`Resep ${prescriptionId} berstatus ${rx.status}, tidak dapat diklarifikasi`);
      err.statusCode = 409;
      err.code = "INVALID_RX_STATUS";
      throw err;
    }

    const updated = this.prescriptionRepo.markClarificationRequested(prescriptionId, {
      pharmacistId,
      reason,
      checklist,
    });
    if (this.encounterRepo && updated.encounterId) {
      this.encounterRepo.transitionBySystem(updated.encounterId, ENCOUNTER_STATES.NEEDS_CLARIFICATION, {
        actorId: pharmacistId,
        note: reason,
      });
    }
    return updated;
  }

  revisePrescription({ prescriptionId, doctorId, items, overrideAllergy = false, overrideReason = "" }) {
    const oldRx = this.prescriptionRepo.findById(prescriptionId);
    if (!oldRx) {
      const err = new Error(`Resep ${prescriptionId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "PRESCRIPTION_NOT_FOUND";
      throw err;
    }
    if (!["PENDING", "NEEDS_CLARIFICATION"].includes(oldRx.status)) {
      const err = new Error(`Resep berstatus ${oldRx.status} tidak dapat direvisi`);
      err.statusCode = 409;
      err.code = "INVALID_RX_STATUS";
      throw err;
    }

    // No-Delete Policy (Permenkes 24/2022): create linked v+1 prescription, mark old as REVISED.
    const newRx = this.createPrescription({
      patientId: oldRx.patientId,
      doctorId,
      encounterId: oldRx.encounterId,
      items,
      overrideAllergy,
      overrideReason,
      replacesPrescriptionId: oldRx.prescriptionId,
      version: (oldRx.version || 1) + 1,
    });
    const archivedOld = this.prescriptionRepo.markRevised(oldRx.prescriptionId, newRx.prescriptionId);
    return { revisedOld: archivedOld, activeNew: newRx };
  }

  async dispensePrescription({ prescriptionId, pharmacistId, pharmacistName = null, idempotencyKey }) {
    if (idempotencyKey) {
      const cached = this.prescriptionRepo.getIdempotentResult(idempotencyKey);
      if (cached) {
        return { ...cached, idempotentReplay: true };
      }
      const pending = this.#idemInFlight.get(idempotencyKey);
      if (pending) {
        const res = await pending;
        return { ...res, idempotentReplay: true };
      }
    }

    const work = this.#runExclusiveRx(prescriptionId, async () => {
      if (idempotencyKey) {
        const cached = this.prescriptionRepo.getIdempotentResult(idempotencyKey);
        if (cached) {
          return { ...cached, idempotentReplay: true };
        }
      }
      return this.#dispenseUnlocked({ prescriptionId, pharmacistId, pharmacistName, idempotencyKey });
    });

    if (!idempotencyKey) return work;
    this.#idemInFlight.set(idempotencyKey, work);
    try {
      return await work;
    } finally {
      this.#idemInFlight.delete(idempotencyKey);
    }
  }

  async #dispenseUnlocked({ prescriptionId, pharmacistId, pharmacistName = null, idempotencyKey }) {

    const rx = this.prescriptionRepo.findById(prescriptionId);
    if (!rx) {
      const err = new Error(`Resep ${prescriptionId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "PRESCRIPTION_NOT_FOUND";
      throw err;
    }

    if (rx.status === "DISPENSED") {
      const err = new Error(`Resep ${prescriptionId} sudah diserahkan sebelumnya`);
      err.statusCode = 409;
      err.code = "ALREADY_DISPENSED";
      throw err;
    }
    if (rx.status !== "PENDING") {
      const err = new Error(`Resep ${prescriptionId} berstatus ${rx.status}, selesaikan klarifikasi/revisi terlebih dahulu`);
      err.statusCode = 409;
      err.code = "INVALID_RX_STATUS";
      throw err;
    }

    const rxItems = Array.isArray(rx.items) && rx.items.length > 0
      ? rx.items
      : [{ drugCode: rx.drugCode, qty: rx.qty, dosage: rx.dosage }];

    const stockResults = rxItems.length === 1
      ? [await this.inventoryRepo.reserveAndDeduct(rxItems[0].drugCode, rxItems[0].qty, { simulateIoMs: this.simulateIoMs })]
      : await this.inventoryRepo.reserveAndDeductMany(rxItems, { simulateIoMs: this.simulateIoMs });

    const totalDrugAmountIdr = stockResults.reduce((sum, r) => sum + r.totalAmountIdr, 0);
    const totalQty = stockResults.reduce((sum, r) => sum + r.deductedQty, 0);
    const primaryRes = stockResults[0];

    const patient = this.encounterRepo?.findPatient(rx.patientId);
    const enc = rx.encounterId ? this.encounterRepo?.findById(rx.encounterId) : null;

    // Generate printable digital E-Etiket for every dispensed medication line.
    const eEtiket = stockResults.map((sr, idx) => {
      const itemMeta = rxItems.find((i) => i.drugCode === sr.drugCode) || rxItems[idx];
      const firstBatch = sr.allocatedBatches?.[0];
      return {
        etiketId: `ETK-${rx.prescriptionId}-${idx + 1}`,
        hospital: "Fons Vitae Foundation",
        patientId: rx.patientId,
        patientName: patient?.fullName || rx.patientId,
        drugName: sr.drugName,
        qty: sr.deductedQty,
        dosage: itemMeta?.dosage || rx.dosage,
        route: itemMeta?.route || "Oral",
        batchNo: firstBatch?.batchNo || "-",
        expiryDate: firstBatch?.expiryDate || "-",
        pharmacist: pharmacistName || pharmacistId,
        printedAt: new Date().toISOString(),
      };
    });

    const updatedRx = this.prescriptionRepo.markDispensed(prescriptionId, {
      dispensedBatches: stockResults.map((sr) => ({
        drugCode: sr.drugCode,
        allocatedBatches: sr.allocatedBatches,
      })),
      eEtiket,
      pharmacistId,
    });

    if (this.encounterRepo && updatedRx.encounterId) {
      this.encounterRepo.transitionBySystem(updatedRx.encounterId, ENCOUNTER_STATES.DISPENSED, {
        actorId: pharmacistId,
      });
    }

    // Emit decoupled event so BillingObserver generates itemized & payer-aware invoice without touching DB_Stok_Obat.
    this.eventBus.emit(PRESCRIPTION_DISPENSED_EVENT, {
      prescriptionId: updatedRx.prescriptionId,
      encounterId: updatedRx.encounterId,
      patientId: updatedRx.patientId,
      drugCode: primaryRes.drugCode,
      drugName: stockResults.length > 1 ? `${primaryRes.drugName} (+${stockResults.length - 1} obat)` : primaryRes.drugName,
      qty: totalQty,
      items: stockResults.map((sr) => ({
        drugCode: sr.drugCode,
        drugName: sr.drugName,
        qty: sr.deductedQty,
        unitPriceIdr: sr.unitPriceIdr,
        subtotalIdr: sr.totalAmountIdr,
      })),
      totalAmountIdr: totalDrugAmountIdr,
      consultationFeeIdr: enc ? enc.consultationFeeIdr : 0,
      labFeeIdr: enc?.clinicalRecord?.labFeeIdr || 0,
      payerType: enc?.payerType || patient?.payerType || "UMUM",
      sepNumber: enc?.sepNumber || null,
      pharmacistId,
    });

    const response = {
      prescription: updatedRx,
      // Keep top-level dispensing fields for 100% compatibility with single-item callers & tests.
      dispensing: {
        ...primaryRes,
        totalAmountIdr: totalDrugAmountIdr,
        items: stockResults,
      },
      eEtiket,
      idempotentReplay: false,
    };

    if (idempotencyKey) {
      this.prescriptionRepo.saveIdempotentResult(idempotencyKey, response);
    }

    return response;
  }

  /**
   * Medication return compensating transaction: restores FEFO batches and adjusts BillingObserver via event.
   */
  async returnPrescription({ prescriptionId, pharmacistId, reason = "Pasien membatalkan penebusan" }) {
    return this.#runExclusiveRx(prescriptionId, async () => {
      const rx = this.prescriptionRepo.findById(prescriptionId);
      if (!rx) {
        const err = new Error(`Resep ${prescriptionId} tidak ditemukan`);
        err.statusCode = 404;
        err.code = "PRESCRIPTION_NOT_FOUND";
        throw err;
      }
      if (rx.status !== "DISPENSED") {
        const err = new Error(`Hanya resep berstatus DISPENSED yang dapat diretur (saat ini: ${rx.status})`);
        err.statusCode = 409;
        err.code = "INVALID_RX_STATUS";
        throw err;
      }

      const restored = [];
      for (const batchEntry of rx.dispensedBatches || []) {
        const lots = Array.isArray(batchEntry.allocatedBatches)
          ? batchEntry.allocatedBatches
          : batchEntry.batchNo
            ? [{ batchNo: batchEntry.batchNo, expiryDate: batchEntry.expiryDate, qty: batchEntry.qty }]
            : [];
        if (lots.length === 0) continue;
        const stockAfter = await this.inventoryRepo.returnStock(batchEntry.drugCode, lots);
        restored.push(stockAfter);
      }

      const updatedRx = this.prescriptionRepo.markReturned(prescriptionId, { pharmacistId, reason });
      if (this.encounterRepo && rx.encounterId) {
        this.encounterRepo.transitionBySystem(rx.encounterId, ENCOUNTER_STATES.CANCELLED, {
          actorId: pharmacistId,
          note: `Retur obat: ${reason}`,
        });
      }
      this.eventBus.emit(PRESCRIPTION_RETURNED_EVENT, {
        prescriptionId,
        patientId: rx.patientId,
        pharmacistId,
        reason,
      });

      return { prescription: updatedRx, restoredStocks: restored };
    });
  }
}
