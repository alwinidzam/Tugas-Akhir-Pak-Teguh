import crypto from "node:crypto";

/**
 * PrescriptionRepository (Repository Pattern).
 * Supports multi-item E-Prescriptions, Pharmacist Clarification Loop,
 * No-Delete Revision Chain (REVISED/VOID), E-Etiket generation, and bounded Idempotency Cache.
 */
export class PrescriptionRepository {
  #prescriptions = new Map();
  #idempotencyCache = new Map();

  constructor() {
    this.resetDefaults();
  }

  resetDefaults() {
    this.#prescriptions.clear();
    this.#idempotencyCache.clear();
    // Pre-seed 50 PENDING prescriptions for deterministic JMeter 50-thread concurrency testing.
    for (let i = 1; i <= 50; i++) {
      const id = `RX-RACE-${i}`;
      this.#prescriptions.set(id, {
        prescriptionId: id,
        version: 1,
        replacesPrescriptionId: null,
        encounterId: null,
        patientId: `PAT-RACE-${i}`,
        doctorId: "DOC-001",
        drugCode: "DRUG-RACE-01",
        qty: 1,
        dosage: "1x1 sebelum makan",
        items: [
          {
            drugCode: "DRUG-RACE-01",
            drugName: "Omeprazole 20mg",
            qty: 1,
            dosage: "1x1 sebelum makan",
            route: "Oral",
            notes: "",
          },
        ],
        status: "PENDING",
        safetyReport: { safe: true, allergyConflicts: [], interactions: [], doseWarnings: [] },
        clarification: null,
        dispensedBatches: [],
        eEtiket: [],
        createdAt: new Date().toISOString(),
        dispensedAt: null,
        returnedAt: null,
      });
    }
  }

  create({
    patientId,
    doctorId,
    encounterId = null,
    items,
    safetyReport = null,
    replacesPrescriptionId = null,
    version = 1,
  }) {
    const prescriptionId = `RX-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    const primary = items[0];
    const record = {
      prescriptionId,
      version,
      replacesPrescriptionId,
      encounterId,
      patientId,
      doctorId,
      // Keep top-level primary fields for full backward compatibility with JMeter & legacy callers.
      drugCode: primary.drugCode,
      qty: primary.qty,
      dosage: primary.dosage,
      items: items.map((it) => ({ ...it })),
      status: "PENDING",
      safetyReport: safetyReport ? structuredClone(safetyReport) : null,
      clarification: null,
      dispensedBatches: [],
      eEtiket: [],
      createdAt: new Date().toISOString(),
      dispensedAt: null,
      returnedAt: null,
    };
    if (this.#prescriptions.size >= 20000) {
      for (const [oldId, oldRec] of this.#prescriptions) {
        if (!oldId.startsWith("RX-RACE-") && ["DISPENSED", "RETURNED", "REVISED"].includes(oldRec.status)) {
          this.#prescriptions.delete(oldId);
          break;
        }
      }
    }
    this.#prescriptions.set(prescriptionId, record);
    return structuredClone(record);
  }

  seedOperationalPrescriptions() {
    if (this.#prescriptions.has("RX-2026-801")) return;
    const seeds = [
      {
        prescriptionId: "RX-2026-801",
        version: 1,
        replacesPrescriptionId: null,
        encounterId: "ENC-2026-003",
        patientId: "RM-2026-00414",
        doctorId: "DOC-005",
        drugCode: "DRUG-ATOR-20",
        qty: 30,
        dosage: "1x1 malam sebelum tidur",
        items: [
          { drugCode: "DRUG-ATOR-20", drugName: "Atorvastatin 20mg", qty: 30, dosage: "1x1 malam sebelum tidur", route: "Oral", notes: "Kontrol kolesterol" },
        ],
        status: "DISPENSED",
        safetyReport: { safe: true, allergyConflicts: [], interactions: [], doseWarnings: [] },
        clarification: null,
        dispensedBatches: [
          { drugCode: "DRUG-ATOR-20", allocatedBatches: [{ batchNo: "BATCH-ATOR-27A", expiryDate: "2027-07-18", qty: 30 }] },
        ],
        eEtiket: [{
          hospital: "FONS VITAE FOUNDATION",
          patientId: "RM-2026-00414",
          patientName: "Elena Vance",
          drugName: "Atorvastatin 20mg",
          qty: 30,
          dosage: "1x1 malam sebelum tidur",
          route: "Oral",
          batchNo: "BATCH-ATOR-27A",
          expiryDate: "2027-07-18",
          pharmacist: "apt. Rina Suryani, S.Farm.",
        }],
        createdAt: "2026-12-04T01:12:00.000Z",
        dispensedAt: "2026-12-04T01:25:00.000Z",
        dispensedBy: "APT-001",
        returnedAt: null,
      },
      {
        prescriptionId: "RX-2026-802",
        version: 1,
        replacesPrescriptionId: null,
        encounterId: "ENC-2026-004",
        patientId: "RM-2026-00412",
        doctorId: "DOC-004",
        drugCode: "DRUG-PARA-500",
        qty: 10,
        dosage: "3x1 sesudah makan bila nyeri",
        items: [
          { drugCode: "DRUG-PARA-500", drugName: "Paracetamol 500mg", qty: 10, dosage: "3x1 sesudah makan bila nyeri", route: "Oral", notes: "Aman untuk alergi Penisilin" },
          { drugCode: "DRUG-CETIR-10", drugName: "Cetirizine 10mg", qty: 10, dosage: "1x1 malam sesudah makan", route: "Oral", notes: "Antihistamin" },
        ],
        status: "DISPENSED",
        safetyReport: { safe: true, allergyConflicts: [], interactions: [], doseWarnings: [] },
        clarification: null,
        dispensedBatches: [
          { drugCode: "DRUG-PARA-500", allocatedBatches: [{ batchNo: "BATCH-PARA-27A", expiryDate: "2027-02-15", qty: 10 }] },
          { drugCode: "DRUG-CETIR-10", allocatedBatches: [{ batchNo: "BATCH-CET-27A", expiryDate: "2027-10-12", qty: 10 }] },
        ],
        eEtiket: [
          {
            hospital: "FONS VITAE FOUNDATION",
            patientId: "RM-2026-00412",
            patientName: "Ahmad Fauzan",
            drugName: "Paracetamol 500mg",
            qty: 10,
            dosage: "3x1 sesudah makan bila nyeri",
            route: "Oral",
            batchNo: "BATCH-PARA-27A",
            expiryDate: "2027-02-15",
            pharmacist: "apt. Rina Suryani, S.Farm.",
          },
          {
            hospital: "FONS VITAE FOUNDATION",
            patientId: "RM-2026-00412",
            patientName: "Ahmad Fauzan",
            drugName: "Cetirizine 10mg",
            qty: 10,
            dosage: "1x1 malam sesudah makan",
            route: "Oral",
            batchNo: "BATCH-CET-27A",
            expiryDate: "2027-10-12",
            pharmacist: "apt. Rina Suryani, S.Farm.",
          },
        ],
        createdAt: "2026-12-04T02:02:00.000Z",
        dispensedAt: "2026-12-04T02:15:00.000Z",
        dispensedBy: "APT-001",
        returnedAt: null,
      },
      {
        prescriptionId: "RX-2026-803",
        version: 1,
        replacesPrescriptionId: null,
        encounterId: "ENC-2026-005",
        patientId: "RM-2026-00415",
        doctorId: "DOC-001",
        drugCode: "DRUG-AML-5",
        qty: 30,
        dosage: "1x1 pagi sesudah makan",
        items: [
          { drugCode: "DRUG-AML-5", drugName: "Amlodipine 5mg", qty: 30, dosage: "1x1 pagi sesudah makan", route: "Oral", notes: "Kontrol hipertensi" },
          { drugCode: "DRUG-METF-500", drugName: "Metformin 500mg", qty: 30, dosage: "2x1 bersama makan", route: "Oral", notes: "Kontrol gula darah" },
        ],
        status: "PENDING",
        safetyReport: { safe: true, allergyConflicts: [], interactions: [], doseWarnings: [] },
        clarification: null,
        dispensedBatches: [],
        eEtiket: [],
        createdAt: "2026-12-04T02:32:00.000Z",
        dispensedAt: null,
        returnedAt: null,
      },
    ];
    for (const s of seeds) {
      this.#prescriptions.set(s.prescriptionId, s);
    }
  }

  findById(prescriptionId) {
    const rec = this.#prescriptions.get(prescriptionId);
    return rec ? structuredClone(rec) : null;
  }

  list({ patientId, patientIds, doctorId, status, includeRaceSeed = false } = {}) {
    let rows = Array.from(this.#prescriptions.values());
    if (!includeRaceSeed) {
      rows = rows.filter((r) => !r.prescriptionId.startsWith("RX-RACE-"));
    }
    if (Array.isArray(patientIds) && patientIds.length > 0) {
      const set = new Set(patientIds);
      rows = rows.filter((r) => set.has(r.patientId));
    } else if (patientId) {
      rows = rows.filter((r) => r.patientId === patientId);
    }
    if (doctorId) rows = rows.filter((r) => r.doctorId === doctorId);
    if (status) rows = rows.filter((r) => r.status === status);
    return rows.map((r) => structuredClone(r));
  }

  markClarificationRequested(prescriptionId, { pharmacistId, reason, checklist = null }) {
    const rec = this.#prescriptions.get(prescriptionId);
    if (!rec) return null;
    rec.status = "NEEDS_CLARIFICATION";
    rec.clarification = {
      pharmacistId,
      reason: String(reason).trim(),
      checklist,
      requestedAt: new Date().toISOString(),
      resolvedAt: null,
    };
    return structuredClone(rec);
  }

  markRevised(prescriptionId, replacedById) {
    const rec = this.#prescriptions.get(prescriptionId);
    if (!rec) return null;
    rec.status = "REVISED";
    rec.replacedByPrescriptionId = replacedById;
    if (rec.clarification) {
      rec.clarification.resolvedAt = new Date().toISOString();
    }
    return structuredClone(rec);
  }

  markDispensed(prescriptionId, { dispensedBatches = [], eEtiket = [], pharmacistId = null } = {}) {
    const rec = this.#prescriptions.get(prescriptionId);
    if (!rec) return null;
    rec.status = "DISPENSED";
    rec.dispensedAt = new Date().toISOString();
    rec.dispensedBy = pharmacistId;
    rec.dispensedBatches = dispensedBatches;
    rec.eEtiket = eEtiket;
    return structuredClone(rec);
  }

  markReturned(prescriptionId, { pharmacistId, reason }) {
    const rec = this.#prescriptions.get(prescriptionId);
    if (!rec) return null;
    rec.status = "RETURNED";
    rec.returnedAt = new Date().toISOString();
    rec.returnDetail = { pharmacistId, reason: String(reason || "Retur pasien").trim() };
    return structuredClone(rec);
  }

  getIdempotentResult(key) {
    if (!key) return null;
    return this.#idempotencyCache.get(key) ?? null;
  }

  saveIdempotentResult(key, result) {
    if (!key) return;
    if (this.#idempotencyCache.size >= 10000) {
      const firstKey = this.#idempotencyCache.keys().next().value;
      this.#idempotencyCache.delete(firstKey);
    }
    this.#idempotencyCache.set(key, result);
  }

  listActiveDrugCodesForPatient(patientId, excludePrescriptionId = null) {
    if (!patientId || String(patientId).startsWith("PAT-RACE-")) return [];
    const codes = new Set();
    for (const r of this.#prescriptions.values()) {
      if (r.patientId !== patientId || r.prescriptionId === excludePrescriptionId) continue;
      if (!["PENDING", "NEEDS_CLARIFICATION", "DISPENSED"].includes(r.status)) continue;
      for (const it of r.items || []) {
        if (it.drugCode) codes.add(it.drugCode);
      }
    }
    return Array.from(codes);
  }

  exportSnapshot() {
    return {
      prescriptions: Array.from(this.#prescriptions.values()).map((r) => structuredClone(r)),
      idempotency: Array.from(this.#idempotencyCache.entries()).slice(-5000),
    };
  }

  importSnapshot(snap) {
    if (!snap || !Array.isArray(snap.prescriptions)) return;
    this.#prescriptions.clear();
    for (const r of snap.prescriptions) {
      this.#prescriptions.set(r.prescriptionId, structuredClone(r));
    }
    this.#idempotencyCache.clear();
    if (Array.isArray(snap.idempotency)) {
      for (const [k, v] of snap.idempotency) this.#idempotencyCache.set(k, v);
    }
  }
}
