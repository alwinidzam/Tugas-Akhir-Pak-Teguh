/**
 * InventoryRepository (Repository Pattern + Parnas Information Hiding + Multi-Batch FEFO).
 * Encapsulates #stockStore (simulating DB_Stok_Obat with multi-batch expiry lots) and serializes
 * concurrent writes per drugCode via AsyncMutex to guarantee 0% over-dispensing.
 */
export class OutOfStockError extends Error {
  constructor(drugCode, requested, available) {
    super(`Stok obat ${drugCode} tidak mencukupi (diminta: ${requested}, tersedia layak edar: ${available})`);
    this.name = "OutOfStockError";
    this.statusCode = 409;
    this.code = "OUT_OF_STOCK";
  }
}

export class DrugNotFoundError extends Error {
  constructor(drugCode) {
    super(`Obat ${drugCode} tidak terdaftar di formularium inventori`);
    this.name = "DrugNotFoundError";
    this.statusCode = 404;
    this.code = "DRUG_NOT_FOUND";
  }
}

class AsyncMutex {
  #tail = Promise.resolve();

  async runExclusive(task) {
    const previous = this.#tail;
    let release;
    this.#tail = new Promise((resolve) => {
      release = resolve;
    });
    await previous;
    try {
      return await task();
    } finally {
      release();
    }
  }
}

function isExpired(expiryDateStr, nowMs = Date.now()) {
  if (!expiryDateStr) return false;
  return new Date(`${expiryDateStr}T23:59:59Z`).getTime() < nowMs;
}

function isNearExpiry(expiryDateStr, nowMs = Date.now(), days = 90) {
  if (!expiryDateStr) return false;
  const expMs = new Date(`${expiryDateStr}T23:59:59Z`).getTime();
  return expMs >= nowMs && expMs - nowMs <= days * 86_400_000;
}

export class InventoryRepository {
  // Private fields enforce Parnas Information Hiding: external modules cannot touch internal batch schema.
  #stockStore = new Map();
  #locks = new Map();

  constructor() {
    this.resetDefaults();
  }

  resetDefaults() {
    this.#stockStore.clear();
    this.#locks.clear();
    this.seedDrug("DRUG-PARA-500", "Paracetamol 500mg", 1000, 2500, "BATCH-PARA-27A", {
      minThreshold: 100,
      dosageForm: "Tablet",
      batches: [
        { batchNo: "BATCH-PARA-27A", expiryDate: "2027-02-15", qty: 250, rack: "RAK-A1" },
        { batchNo: "BATCH-PARA-27B", expiryDate: "2027-11-30", qty: 750, rack: "RAK-A2" },
      ],
    });
    this.seedDrug("DRUG-AMOX-500", "Amoxicillin 500mg", 500, 4500, "BATCH-AMOX-27A", {
      minThreshold: 80,
      dosageForm: "Kapsul",
      batches: [
        { batchNo: "BATCH-AMOX-27A", expiryDate: "2027-01-20", qty: 120, rack: "RAK-B1" },
        { batchNo: "BATCH-AMOX-27C", expiryDate: "2027-09-15", qty: 380, rack: "RAK-B2" },
      ],
    });
    this.seedDrug("DRUG-IBU-400", "Ibuprofen 400mg", 240, 3500, "BATCH-IBU-27A", {
      minThreshold: 50,
      dosageForm: "Tablet",
      batches: [
        { batchNo: "BATCH-IBU-27A", expiryDate: "2027-05-10", qty: 240, rack: "RAK-A3" },
      ],
    });
    this.seedDrug("DRUG-CLOP-75", "Clopidogrel 75mg", 180, 9500, "BATCH-CLOP-27A", {
      minThreshold: 40,
      dosageForm: "Tablet",
      batches: [
        { batchNo: "BATCH-CLOP-27A", expiryDate: "2027-06-30", qty: 180, rack: "RAK-C1" },
      ],
    });
    this.seedDrug("DRUG-AML-5", "Amlodipine 5mg", 320, 3200, "BATCH-AML-27A", {
      minThreshold: 60,
      dosageForm: "Tablet",
      batches: [
        { batchNo: "BATCH-AML-27A", expiryDate: "2027-08-20", qty: 320, rack: "RAK-C2" },
      ],
    });
    this.seedDrug("DRUG-METF-500", "Metformin 500mg", 45, 2800, "BATCH-METF-27A", {
      minThreshold: 60,
      dosageForm: "Tablet",
      batches: [
        { batchNo: "BATCH-METF-27A", expiryDate: "2027-01-10", qty: 45, rack: "RAK-C3" },
      ],
    });
    this.seedDrug("DRUG-OMEP-20", "Omeprazole 20mg", 210, 7500, "BATCH-OMEP-27A", {
      minThreshold: 50,
      dosageForm: "Kapsul",
      batches: [
        { batchNo: "BATCH-OMEP-27A", expiryDate: "2027-04-20", qty: 90, rack: "RAK-D1" },
        { batchNo: "BATCH-OMEP-27B", expiryDate: "2027-12-15", qty: 120, rack: "RAK-D2" },
      ],
    });
    this.seedDrug("DRUG-ATOR-20", "Atorvastatin 20mg", 160, 11500, "BATCH-ATOR-27A", {
      minThreshold: 40,
      dosageForm: "Tablet",
      batches: [
        { batchNo: "BATCH-ATOR-27A", expiryDate: "2027-07-18", qty: 160, rack: "RAK-D3" },
      ],
    });
    this.seedDrug("DRUG-CETIR-10", "Cetirizine 10mg", 190, 3200, "BATCH-CET-27A", {
      minThreshold: 50,
      dosageForm: "Tablet",
      batches: [
        { batchNo: "BATCH-CET-27A", expiryDate: "2027-10-12", qty: 190, rack: "RAK-E1" },
      ],
    });
    // Internal fixtures reserved strictly for JMeter concurrency & load suites (hidden from clinical UI).
    this.seedDrug("DRUG-LOAD-01", "Cefadroxil 500mg (Load Pool)", 500000, 6000, "BATCH-LOAD-99", {
      minThreshold: 1000,
      dosageForm: "Kapsul",
      internalFixture: true,
      batches: [{ batchNo: "BATCH-LOAD-99", expiryDate: "2028-12-31", qty: 500000, rack: "RAK-LOAD" }],
    });
    this.seedDrug("DRUG-RACE-01", "Omeprazole 20mg", 10, 8000, "BATCH-RACE-10", {
      minThreshold: 20,
      dosageForm: "Kapsul",
      internalFixture: true,
      batches: [{ batchNo: "BATCH-RACE-10", expiryDate: "2027-04-30", qty: 10, rack: "RAK-RACE" }],
    });
  }

  seedDrug(drugCode, drugName, qtyAvailable, unitPriceIdr, internalBatchSku = "BATCH-DEFAULT", opts = {}) {
    const batches = Array.isArray(opts.batches) && opts.batches.length > 0
      ? opts.batches.map((b) => ({ ...b })).sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
      : [{ batchNo: internalBatchSku, expiryDate: opts.expiryDate || "2028-06-30", qty: qtyAvailable, rack: "RAK-FARMASI-01" }];

    this.#stockStore.set(drugCode, {
      drugCode,
      drugName,
      dosageForm: opts.dosageForm || "Tablet",
      unit_price_idr: unitPriceIdr,
      min_threshold: opts.minThreshold ?? 30,
      internal_batch_sku: internalBatchSku,
      internal_warehouse_rack: batches[0].rack,
      internalFixture: Boolean(opts.internalFixture),
      batches,
    });
  }

  #usableQty(record, nowMs = Date.now()) {
    return record.batches.reduce((sum, b) => (isExpired(b.expiryDate, nowMs) ? sum : sum + b.qty), 0);
  }

  #getLock(drugCode) {
    let lock = this.#locks.get(drugCode);
    if (!lock) {
      lock = new AsyncMutex();
      this.#locks.set(drugCode, lock);
    }
    return lock;
  }

  /**
   * Public read-only DTO projection (Parnas Information Hiding):
   * Hides internal_batch_sku, internal_warehouse_rack, and internal lot rows from non-pharmacy callers.
   */
  getPublicStock(drugCode) {
    const row = this.#stockStore.get(drugCode);
    if (!row) return null;
    const availableQty = this.#usableQty(row);
    return {
      drugCode: row.drugCode,
      drugName: row.drugName,
      dosageForm: row.dosageForm,
      availableQty,
      unitPriceIdr: row.unit_price_idr,
      lowStock: availableQty <= row.min_threshold,
    };
  }

  listPublicCatalog({ includeInternal = false } = {}) {
    return Array.from(this.#stockStore.values())
      .filter((row) => includeInternal || !row.internalFixture)
      .map((row) => this.getPublicStock(row.drugCode));
  }

  /**
   * Pharmacy-scoped inventory view (Apoteker only): exposes FEFO batches, expiry status, and alerts.
   */
  listPharmacyInventory(nowMs = Date.now(), { includeInternal = false } = {}) {
    return Array.from(this.#stockStore.values())
      .filter((row) => includeInternal || !row.internalFixture)
      .map((row) => {
      const availableQty = this.#usableQty(row, nowMs);
      const nearExpiryQty = row.batches.reduce(
        (sum, b) => (isNearExpiry(b.expiryDate, nowMs, 90) ? sum + b.qty : sum),
        0,
      );
      const expiredQty = row.batches.reduce(
        (sum, b) => (isExpired(b.expiryDate, nowMs) ? sum + b.qty : sum),
        0,
      );
      return {
        drugCode: row.drugCode,
        drugName: row.drugName,
        dosageForm: row.dosageForm,
        availableQty,
        minThreshold: row.min_threshold,
        unitPriceIdr: row.unit_price_idr,
        lowStock: availableQty <= row.min_threshold,
        nearExpiryQty,
        expiredQty,
        batches: row.batches.map((b) => ({
          batchNo: b.batchNo,
          expiryDate: b.expiryDate,
          qty: b.qty,
          expired: isExpired(b.expiryDate, nowMs),
          nearExpiry: isNearExpiry(b.expiryDate, nowMs, 90),
        })),
      };
    });
  }

  /**
   * Atomically checks and deducts stock using FEFO (First Expired, First Out) under AsyncMutex.
   */
  async reserveAndDeduct(drugCode, qty, { simulateIoMs = 0, nowMs = Date.now() } = {}) {
    if (!Number.isInteger(qty) || qty <= 0) {
      const err = new Error("Jumlah obat harus bilangan bulat positif");
      err.statusCode = 400;
      err.code = "INVALID_QTY";
      throw err;
    }

    const mutex = this.#getLock(drugCode);
    return mutex.runExclusive(async () => {
      const record = this.#stockStore.get(drugCode);
      if (!record) {
        throw new DrugNotFoundError(drugCode);
      }

      if (simulateIoMs > 0) {
        await new Promise((r) => setTimeout(r, simulateIoMs));
      }

      const usable = this.#usableQty(record, nowMs);
      if (usable < qty) {
        throw new OutOfStockError(drugCode, qty, usable);
      }

      // Deduct strictly in FEFO order, skipping expired batches automatically.
      record.batches.sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
      let remainingToTake = qty;
      const allocatedBatches = [];
      for (const batch of record.batches) {
        if (remainingToTake <= 0) break;
        if (batch.qty <= 0 || isExpired(batch.expiryDate, nowMs)) continue;
        const take = Math.min(batch.qty, remainingToTake);
        batch.qty -= take;
        remainingToTake -= take;
        allocatedBatches.push({
          batchNo: batch.batchNo,
          expiryDate: batch.expiryDate,
          qty: take,
        });
      }

      const remainingStock = this.#usableQty(record, nowMs);
      return {
        drugCode: record.drugCode,
        drugName: record.drugName,
        deductedQty: qty,
        remainingStock,
        unitPriceIdr: record.unit_price_idr,
        totalAmountIdr: record.unit_price_idr * qty,
        allocatedBatches,
      };
    });
  }

  /**
   * Atomically deducts multiple items for a multi-drug prescription with compensating rollback on failure.
   */
  async reserveAndDeductMany(items, options = {}) {
    // Sort drugCodes deterministically to prevent deadlocks across concurrent multi-item dispenses.
    const sorted = [...items].sort((a, b) => a.drugCode.localeCompare(b.drugCode));
    const deducted = [];
    try {
      for (const item of sorted) {
        const res = await this.reserveAndDeduct(item.drugCode, item.qty, options);
        deducted.push(res);
      }
      return deducted;
    } catch (err) {
      // Compensating rollback so partial multi-item failure never leaks stock.
      for (const done of deducted) {
        await this.returnStock(done.drugCode, done.allocatedBatches);
      }
      throw err;
    }
  }

  async restockBatch(drugCode, { batchNo, expiryDate, qty, rack = "RAK-FARMASI-01" }) {
    const qtyNum = Number(qty);
    if (!batchNo || !expiryDate || !Number.isInteger(qtyNum) || qtyNum <= 0) {
      const err = new Error("batchNo, expiryDate (YYYY-MM-DD), dan qty (> 0) wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    if (isExpired(expiryDate)) {
      const err = new Error(`Batch ${batchNo} sudah melewati tanggal kedaluwarsa (${expiryDate})`);
      err.statusCode = 400;
      err.code = "EXPIRED_BATCH_REJECTED";
      throw err;
    }
    const mutex = this.#getLock(drugCode);
    return mutex.runExclusive(async () => {
      const record = this.#stockStore.get(drugCode);
      if (!record) throw new DrugNotFoundError(drugCode);
      const existing = record.batches.find((b) => b.batchNo === batchNo);
      if (existing) {
        existing.qty += qtyNum;
      } else {
        record.batches.push({ batchNo: String(batchNo).trim(), expiryDate, qty: qtyNum, rack });
        record.batches.sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
      }
      return this.getPublicStock(drugCode);
    });
  }

  /**
   * Compensating transaction for medication returns or failed multi-item rollbacks.
   */
  async returnStock(drugCode, allocatedBatches = []) {
    const mutex = this.#getLock(drugCode);
    return mutex.runExclusive(async () => {
      const record = this.#stockStore.get(drugCode);
      if (!record) return null;
      for (const alloc of allocatedBatches) {
        const target = record.batches.find((b) => b.batchNo === alloc.batchNo);
        if (target) {
          target.qty += alloc.qty;
        } else {
          record.batches.push({
            batchNo: alloc.batchNo,
            expiryDate: alloc.expiryDate || "2028-06-30",
            qty: alloc.qty,
            rack: "RAK-RETUR",
          });
        }
      }
      record.batches.sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
      return this.getPublicStock(drugCode);
    });
  }

  /**
   * Read-only valuation summary for Executive Director Analytics.
   */
  getValuationSummary(nowMs = Date.now(), { includeInternal = false } = {}) {
    let totalAssetValueIdr = 0;
    let lowStockCount = 0;
    let nearExpiryLotCount = 0;
    let expiredLotCount = 0;
    let totalSkus = 0;
    for (const row of this.#stockStore.values()) {
      if (!includeInternal && row.internalFixture) continue;
      totalSkus += 1;
      const usable = this.#usableQty(row, nowMs);
      totalAssetValueIdr += usable * row.unit_price_idr;
      if (usable <= row.min_threshold) lowStockCount += 1;
      for (const b of row.batches) {
        if (b.qty > 0 && isNearExpiry(b.expiryDate, nowMs, 90)) nearExpiryLotCount += 1;
        if (b.qty > 0 && isExpired(b.expiryDate, nowMs)) expiredLotCount += 1;
      }
    }
    return {
      totalSkus,
      totalAssetValueIdr,
      lowStockCount,
      nearExpiryLotCount,
      expiredLotCount,
    };
  }

  exportSnapshot() {
    return { stock: Array.from(this.#stockStore.values()).map((r) => structuredClone(r)) };
  }

  importSnapshot(snap) {
    if (!snap || !Array.isArray(snap.stock)) return;
    this.#stockStore.clear();
    this.#locks.clear();
    for (const r of snap.stock) {
      this.#stockStore.set(r.drugCode, structuredClone(r));
    }
  }
}
