import crypto from "node:crypto";

const DEFAULT_DEV_SECRET = "simrs-adpl-dev-secret-change-in-prod";

export const ROLES = Object.freeze({
  DIREKTUR: "direktur",
  ADMIN: "admin",
  RESEPSIONIS: "resepsionis",
  PERAWAT: "perawat",
  DOKTER: "dokter",
  APOTEKER: "apoteker",
  PASIEN: "pasien",
});

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.DIREKTUR]: Object.freeze([
    "reports:executive:read",
    "audit:summary:read",
    "queue:public:read",
  ]),
  [ROLES.ADMIN]: Object.freeze([
    "users:manage",
    "master:manage",
    "audit:read",
    "audit:verify",
    "sla:read",
    "queue:public:read",
  ]),
  [ROLES.RESEPSIONIS]: Object.freeze([
    "patients:manage",
    "encounters:checkin",
    "encounters:cancel",
    "queue:manage",
    "billing:read",
    "billing:pay",
    "queue:public:read",
  ]),
  [ROLES.PERAWAT]: Object.freeze([
    "patients:read",
    "encounters:triage",
    "triage:write",
    "nursing:notes:write",
    "queue:read",
    "queue:public:read",
  ]),
  [ROLES.DOKTER]: Object.freeze([
    "patients:read",
    "encounters:consult",
    "ehr:read",
    "ehr:write",
    "prescriptions:create",
    "prescriptions:revise",
    "prescriptions:read",
    "inventory:public:read",
    "breakglass:invoke",
    "queue:read",
    "queue:public:read",
  ]),
  [ROLES.APOTEKER]: Object.freeze([
    "prescriptions:read",
    "prescriptions:verify",
    "prescriptions:clarify",
    "prescriptions:dispense",
    "prescriptions:return",
    "inventory:public:read",
    "inventory:manage",
    "queue:public:read",
  ]),
  [ROLES.PASIEN]: Object.freeze([
    "self:profile:read",
    "self:encounters:book",
    "self:encounters:read",
    "self:prescriptions:read",
    "self:billing:read",
    "self:billing:pay",
    "self:resume:read",
    "queue:public:read",
  ]),
});

export function resolveJwtSecret(explicitSecret) {
  if (explicitSecret) return explicitSecret;
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable is required in production");
  }
  return DEFAULT_DEV_SECRET;
}

/**
 * Hashes a secret (password or clinical PIN) with Node stdlib scrypt + random salt.
 */
export function hashSecret(plain, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(String(plain), salt, 32).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Verifies a password or clinical PIN using constant-time comparison.
 */
export function verifySecret(plain, storedHash) {
  if (typeof plain !== "string" || typeof storedHash !== "string") return false;
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(plain, salt, 32);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString("base64url");
}

function base64UrlDecode(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

/**
 * Issues a compact HMAC-SHA256 JWT (stateless NFR-03 authentication).
 */
export function signToken(payload, secret, expiresInSec = 3600) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const permissions = payload.permissions ?? ROLE_PERMISSIONS[payload.role] ?? [];
  const claims = base64UrlEncode(
    JSON.stringify({
      ...payload,
      jti: payload.jti || crypto.randomBytes(12).toString("hex"),
      permissions,
      iat: now,
      exp: now + expiresInSec,
    }),
  );
  const signingInput = `${header}.${claims}`;
  const signature = crypto.createHmac("sha256", secret).update(signingInput).digest("base64url");
  return `${signingInput}.${signature}`;
}

/**
 * Verifies JWT header alg/typ, HMAC-SHA256 signature (timing-safe), expiration, and revocation.
 */
export function verifyToken(token, secret, { isRevoked } = {}) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [headerB64, claimsB64, sigB64] = parts;
  const signingInput = `${headerB64}.${claimsB64}`;
  const expectedSig = crypto.createHmac("sha256", secret).update(signingInput).digest("base64url");

  const actualBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
    return null;
  }

  try {
    const header = JSON.parse(base64UrlDecode(headerB64));
    if (!header || header.alg !== "HS256" || header.typ !== "JWT") {
      return null;
    }
    const claims = JSON.parse(base64UrlDecode(claimsB64));
    const now = Math.floor(Date.now() / 1000);
    if (typeof claims.exp !== "number" || claims.exp < now) {
      return null;
    }
    if (isRevoked && claims.jti && isRevoked(claims.jti)) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

/**
 * Extracts and validates Bearer JWT and enforces strict role allowlist.
 */
export function authenticateRequest(req, secret, allowedRoles = [], { isRevoked, consumeSseTicket } = {}) {
  const authHeader = req.headers.authorization;
  let token = "";
  let claims = null;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.slice(7).trim();
  } else if (req.url) {
    // Allow ephemeral single-use ticket (preferred) or legacy token ONLY for EventSource (SSE).
    const url = new URL(req.url, "http://127.0.0.1");
    if (url.pathname === "/api/events/stream") {
      const ticket = (url.searchParams.get("ticket") || "").trim();
      if (ticket && typeof consumeSseTicket === "function") {
        claims = consumeSseTicket(ticket);
        if (!claims) {
          return { ok: false, status: 401, error: "UNAUTHORIZED", message: "Tiket SSE tidak valid atau sudah terpakai" };
        }
      } else {
        token = (url.searchParams.get("token") || "").trim();
      }
    }
  }

  if (!claims) {
    if (!token) {
      return { ok: false, status: 401, error: "UNAUTHORIZED", message: "Token autentikasi Bearer tidak ditemukan" };
    }
    claims = verifyToken(token, secret, { isRevoked });
    if (!claims) {
      return { ok: false, status: 401, error: "UNAUTHORIZED", message: "Token JWT tidak valid atau kedaluwarsa" };
    }
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(claims.role)) {
    return {
      ok: false,
      status: 403,
      error: "FORBIDDEN",
      message: `Peran '${claims.role}' tidak memiliki hak akses untuk operasi ini`,
      user: claims,
    };
  }

  return { ok: true, user: claims };
}

/**
 * Checks whether a patient account owns or is authorized for targetPatientId (self + linked family).
 */
export function isOwnedPatient(user, targetPatientId) {
  if (!user || !targetPatientId) return false;
  if (user.patientId === targetPatientId) return true;
  return Array.isArray(user.linkedPatientIds) && user.linkedPatientIds.includes(targetPatientId);
}

/**
 * Short-lived single-use SSE ticket store so EventSource never leaks long-lived Bearer JWTs in URLs.
 */
export class SseTicketStore {
  #tickets = new Map();
  constructor({ ttlMs = 30_000, maxEntries = 5000 } = {}) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
  }

  issue(claims) {
    const now = Date.now();
    if (this.#tickets.size >= this.maxEntries) {
      for (const [k, v] of this.#tickets) {
        if (now > v.expiresAt) this.#tickets.delete(k);
      }
      if (this.#tickets.size >= this.maxEntries) {
        this.#tickets.delete(this.#tickets.keys().next().value);
      }
    }
    const ticket = crypto.randomBytes(24).toString("base64url");
    this.#tickets.set(ticket, { claims, expiresAt: now + this.ttlMs });
    return { ticket, expiresInSec: Math.round(this.ttlMs / 1000) };
  }

  consume(ticket) {
    if (typeof ticket !== "string" || !ticket) return null;
    const rec = this.#tickets.get(ticket);
    if (!rec) return null;
    this.#tickets.delete(ticket);
    if (Date.now() > rec.expiresAt) return null;
    return rec.claims;
  }

  clear() {
    this.#tickets.clear();
  }
}

/**
 * Simple in-memory sliding login lockout to mitigate credential brute-force attacks.
 */
export class LoginRateLimiter {
  #attempts = new Map();
  constructor({ maxAttempts = 5, windowMs = 60_000 } = {}) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  check(key) {
    const now = Date.now();
    const rec = this.#attempts.get(key);
    if (!rec) return { allowed: true };
    if (now > rec.resetAt) {
      this.#attempts.delete(key);
      return { allowed: true };
    }
    if (rec.count >= this.maxAttempts) {
      return { allowed: false, retryAfterSec: Math.ceil((rec.resetAt - now) / 1000) };
    }
    return { allowed: true };
  }

  recordFailure(key) {
    const now = Date.now();
    if (this.#attempts.size >= 5000) {
      for (const [k, v] of this.#attempts) {
        if (now > v.resetAt) this.#attempts.delete(k);
        if (this.#attempts.size < 4500) break;
      }
      if (this.#attempts.size >= 5000) {
        this.#attempts.delete(this.#attempts.keys().next().value);
      }
    }
    const rec = this.#attempts.get(key);
    if (!rec || now > rec.resetAt) {
      this.#attempts.set(key, { count: 1, resetAt: now + this.windowMs });
    } else {
      rec.count += 1;
    }
  }

  reset(key) {
    this.#attempts.delete(key);
  }

  resetAll() {
    this.#attempts.clear();
  }
}

/**
 * Bounded in-memory JWT jti denylist that automatically drops expired tokens.
 */
export class TokenRevocationList {
  #revoked = new Map();

  revoke(jti, expSec) {
    if (!jti) return;
    const nowSec = Math.floor(Date.now() / 1000);
    if (this.#revoked.size >= 10000) {
      for (const [k, exp] of this.#revoked) {
        if (exp < nowSec) this.#revoked.delete(k);
      }
      if (this.#revoked.size >= 10000) {
        this.#revoked.delete(this.#revoked.keys().next().value);
      }
    }
    this.#revoked.set(jti, Number(expSec) || nowSec + 3600);
  }

  has(jti) {
    if (!jti) return false;
    const exp = this.#revoked.get(jti);
    if (exp === undefined) return false;
    if (exp < Math.floor(Date.now() / 1000)) {
      this.#revoked.delete(jti);
      return false;
    }
    return true;
  }

  clear() {
    this.#revoked.clear();
  }
}
