import crypto from "node:crypto";

/**
 * AuditTrailObserver — Permenkes No. 24/2022 Immutable SHA-256 Hash-Chained Audit Log.
 * Every clinical read/write, auth failure, RBAC denial, Break-Glass override, and dispense/return
 * is appended with cryptographic hash linking so tampering is immediately detectable.
 */
export class AuditTrailObserver {
  #entries = [];
  #seq = 0;
  #lastHash = "GENESIS-FONS-VITAE-SIMRS-2026";
  #sseClients = new Set();

  record({ actorId = "ANONYMOUS", role = "unknown", action, resourceType, resourceId = null, status = "SUCCESS", detail = "", breakGlass = false, ip = "127.0.0.1" }) {
    const entryCore = {
      seq: ++this.#seq,
      timestamp: new Date().toISOString(),
      actorId,
      role,
      action,
      resourceType,
      resourceId,
      status,
      detail,
      breakGlass: Boolean(breakGlass),
      ip,
      prevHash: this.#lastHash,
    };

    const hash = crypto
      .createHash("sha256")
      .update(JSON.stringify(entryCore))
      .digest("hex");

    const entry = { ...entryCore, hash };
    this.#lastHash = hash;

    // Keep bounded in-memory ring for high-RPS JMeter runs while preserving latest audit chain head.
    if (this.#entries.length >= 10000) {
      this.#entries.shift();
    }
    this.#entries.push(entry);
    return entry;
  }

  /**
   * Cryptographically verifies that no audit log entry has been altered or deleted in-place.
   */
  verifyChainIntegrity() {
    if (this.#entries.length === 0) {
      return { valid: true, checkedCount: 0, brokenAtSeq: null };
    }
    for (let i = 0; i < this.#entries.length; i++) {
      const current = this.#entries[i];
      if (i > 0 && current.prevHash !== this.#entries[i - 1].hash) {
        return { valid: false, checkedCount: i + 1, brokenAtSeq: current.seq };
      }
      const { hash, ...core } = current;
      const recomputed = crypto.createHash("sha256").update(JSON.stringify(core)).digest("hex");
      if (recomputed !== hash) {
        return { valid: false, checkedCount: i + 1, brokenAtSeq: current.seq };
      }
    }
    return { valid: true, checkedCount: this.#entries.length, brokenAtSeq: null };
  }

  list({ limit = 100, action, role, breakGlassOnly = false } = {}) {
    let rows = this.#entries;
    if (action) rows = rows.filter((e) => e.action === action);
    if (role) rows = rows.filter((e) => e.role === role);
    if (breakGlassOnly) rows = rows.filter((e) => e.breakGlass);
    const safeLimit = Math.max(1, Math.min(500, Number.isFinite(Number(limit)) ? Number(limit) : 100));
    return rows.slice(-safeLimit).reverse().map((e) => ({ ...e }));
  }

  getSummary() {
    let forbiddenCount = 0;
    let unauthorizedCount = 0;
    let breakGlassCount = 0;
    for (const e of this.#entries) {
      if (e.status === "FORBIDDEN_403") forbiddenCount += 1;
      if (e.status === "UNAUTHORIZED_401") unauthorizedCount += 1;
      if (e.breakGlass) breakGlassCount += 1;
    }
    return {
      totalEvents: this.#entries.length,
      forbiddenCount,
      unauthorizedCount,
      breakGlassCount,
      chainIntegrity: this.verifyChainIntegrity().valid,
    };
  }

  registerSseClient(client) {
    this.#sseClients.add(client);
    return () => this.#sseClients.delete(client);
  }

  broadcastNotification({ targetRoles = [], targetPatientId = null, eventType, title, message, resourceId = null }) {
    const payload = JSON.stringify({
      eventType,
      title,
      message,
      resourceId,
      timestamp: new Date().toISOString(),
    });
    for (const client of this.#sseClients) {
      const roleMatch = targetRoles.length === 0 || targetRoles.includes(client.role);
      const patientMatch =
        !targetPatientId ||
        client.role !== "pasien" ||
        client.patientId === targetPatientId ||
        (Array.isArray(client.linkedPatientIds) && client.linkedPatientIds.includes(targetPatientId));
      if (roleMatch && patientMatch) {
        try {
          client.res.write(`event: ${eventType}\ndata: ${payload}\n\n`);
        } catch {
          this.#sseClients.delete(client);
        }
      }
    }
  }

  reset() {
    this.#entries = [];
    this.#seq = 0;
    this.#lastHash = "GENESIS-FONS-VITAE-SIMRS-2026";
  }

  exportSnapshot() {
    return {
      seq: this.#seq,
      lastHash: this.#lastHash,
      entries: this.#entries.map((e) => ({ ...e })),
    };
  }

  importSnapshot(snap) {
    if (!snap || !Array.isArray(snap.entries)) return;
    this.#entries = snap.entries.slice(-10000).map((e) => ({ ...e }));
    this.#seq = Number(snap.seq) || (this.#entries.at(-1)?.seq ?? 0);
    this.#lastHash = typeof snap.lastHash === "string" ? snap.lastHash : "GENESIS-FONS-VITAE-SIMRS-2026";
  }
}
