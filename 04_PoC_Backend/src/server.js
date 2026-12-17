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
  ROLES,
  SseTicketStore,
  TokenRevocationList,
} from "./middleware/authJwt.js";
import { UserRepository } from "./repositories/UserRepository.js";
import { EncounterRepository } from "./repositories/EncounterRepository.js";
import { InventoryRepository } from "./repositories/InventoryRepository.js";
import { PrescriptionRepository } from "./repositories/PrescriptionRepository.js";
import { BillingObserver } from "./observers/BillingObserver.js";
import { AuditTrailObserver } from "./observers/AuditTrailObserver.js";
import { EPrescriptionFacade } from "./facades/EPrescriptionFacade.js";
import { ExecutiveAnalyticsService } from "./services/ExecutiveAnalyticsService.js";
import { handleAuthAndAdminRoutes } from "./routes/authRoutes.js";
import { handleHospitalOpsRoutes } from "./routes/hospitalOpsRoutes.js";
import { handleClinicalRoutes } from "./routes/clinicalRoutes.js";
import { handlePharmacyRoutes } from "./routes/pharmacyRoutes.js";
import { handleBillingRoutes } from "./routes/billingRoutes.js";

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
  ["/modules/i18n.js", { file: "modules/i18n.js", type: "application/javascript; charset=utf-8" }],
  ["/modules/qr-ticket.js", { file: "modules/qr-ticket.js", type: "application/javascript; charset=utf-8" }],
  ["/modules/odontogram.js", { file: "modules/odontogram.js", type: "application/javascript; charset=utf-8" }],
  ["/modules/clinical-charts.js", { file: "modules/clinical-charts.js", type: "application/javascript; charset=utf-8" }],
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
  enforceClinicalPin = !allowTestReset,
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
  const pinRateLimiter = new LoginRateLimiter({ maxAttempts: 5, windowMs: 60_000 });
  const revokedTokens = new TokenRevocationList();
  const sseTickets = new SseTicketStore({ ttlMs: 30_000 });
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
      consumeSseTicket: (ticket) => sseTickets.consume(ticket),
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

  const routeCtx = {
    jwtSecret,
    allowTestReset,
    enforceClinicalPin,
    eventBus,
    userRepo,
    encounterRepo,
    inventoryRepo,
    prescriptionRepo,
    billingObserver,
    auditObserver,
    facade,
    executiveService,
    rateLimiter,
    pinRateLimiter,
    revokedTokens,
    sseTickets,
    guard,
    sendJson,
    readJsonBody,
    seedOperationalShowcase,
    writeSnapshotNow,
  };

  const routeHandlers = [
    handleAuthAndAdminRoutes,
    handleHospitalOpsRoutes,
    handleClinicalRoutes,
    handlePharmacyRoutes,
    handleBillingRoutes,
  ];

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      const { pathname } = url;
      const method = req.method || "GET";
      const ip = getClientIp(req);

      if (activePersistPath && method !== "GET" && pathname !== "/api/auth/login" && pathname !== "/api/auth/logout" && pathname !== "/api/events/ticket") {
        res.on("finish", () => {
          if (res.statusCode < 400) schedulePersist();
        });
      }

      // Static Web App & ES Modules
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

      for (const handler of routeHandlers) {
        if (await handler(routeCtx, req, res, url, method, pathname, ip)) return;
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
