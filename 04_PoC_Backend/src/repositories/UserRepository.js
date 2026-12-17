import crypto from "node:crypto";
import { hashSecret, ROLE_PERMISSIONS, ROLES, verifySecret } from "../middleware/authJwt.js";

/**
 * UserRepository — Authoritative 7-Role Hospital Identity Store.
 * Passwords and clinical PINs are stored exclusively as salted scrypt hashes.
 * Server resolves role/unit/patient binding from this store; clients never self-assign roles.
 */
export class UserRepository {
  #usersById = new Map();
  #identifierIndex = new Map();
  // Cache deterministic seed hashes once per process so resetDefaults() is instant (<1ms).
  #seedPasswordHash = hashSecret("FonsVitae#2026", "fv_seed_salt_2026_auth");
  #seedPinHash = hashSecret("123456", "fv_seed_salt_2026_pin");

  constructor() {
    this.resetDefaults();
  }

  resetDefaults() {
    this.#usersById.clear();
    this.#identifierIndex.clear();

    const defaults = [
      {
        userId: "DIR-001",
        email: "direktur@fonsvitae.org",
        nip: "19780101-DIR-001",
        fullName: "dr. Hartono Wijaya, MARS",
        role: ROLES.DIREKTUR,
        unitId: "EXEC-BOARD",
        unitName: "Direksi Rumah Sakit",
        active: true,
      },
      {
        userId: "ADM-001",
        email: "admin@fonsvitae.org",
        nip: "19900412-ADM-001",
        fullName: "Budi Santoso, S.Kom.",
        role: ROLES.ADMIN,
        unitId: "IT-SIMRS",
        unitName: "Instalasi SIMRS & Keamanan Informasi",
        active: true,
      },
      {
        userId: "RES-001",
        email: "resepsionis@fonsvitae.org",
        nip: "19950620-FO-001",
        fullName: "Siti Rahmawati",
        role: ROLES.RESEPSIONIS,
        unitId: "FRONT-OFFICE",
        unitName: "Loket Pendaftaran & Kasir",
        active: true,
      },
      {
        userId: "NUR-001",
        email: "perawat@fonsvitae.org",
        nip: "19940915-NS-001",
        fullName: "Ns. Dewi Kartika, S.Kep.",
        role: ROLES.PERAWAT,
        unitId: "POLI-DALAM",
        unitName: "Poli Penyakit Dalam",
        active: true,
      },
      {
        userId: "NUR-002",
        email: "perawat.anak@fonsvitae.org",
        nip: "19960308-NS-002",
        fullName: "Ns. Lestari Wulandari, S.Kep.",
        role: ROLES.PERAWAT,
        unitId: "POLI-ANAK",
        unitName: "Poli Anak",
        active: true,
      },
      {
        userId: "DOC-001",
        email: "dokter@fonsvitae.org",
        nip: "19831105-DR-001",
        fullName: "dr. Hendra Kusuma, Sp.PD",
        role: ROLES.DOKTER,
        unitId: "POLI-DALAM",
        unitName: "Poli Penyakit Dalam",
        active: true,
      },
      {
        userId: "DOC-002",
        email: "dokter.anak@fonsvitae.org",
        nip: "19870219-DR-002",
        fullName: "dr. Nadia Prameswari, Sp.A",
        role: ROLES.DOKTER,
        unitId: "POLI-ANAK",
        unitName: "Poli Anak",
        active: true,
      },
      {
        userId: "APT-001",
        email: "apoteker@fonsvitae.org",
        nip: "19910824-APT-001",
        fullName: "apt. Rina Suryani, S.Farm.",
        role: ROLES.APOTEKER,
        unitId: "FARMASI-RJ",
        unitName: "Instalasi Farmasi Rawat Jalan",
        active: true,
      },
      {
        userId: "PAT-USER-001",
        email: "pasien@fonsvitae.org",
        nip: "RM-2026-00412",
        patientId: "RM-2026-00412",
        linkedPatientIds: ["RM-2026-00412", "RM-2026-00416", "RM-2026-00417"],
        fullName: "Ahmad Fauzan",
        role: ROLES.PASIEN,
        unitId: "PATIENT-PORTAL",
        unitName: "Portal Pasien",
        active: true,
      },
      {
        userId: "PAT-USER-002",
        email: "maya.putri@fonsvitae.org",
        nip: "RM-2026-00413",
        patientId: "RM-2026-00413",
        linkedPatientIds: ["RM-2026-00413"],
        fullName: "Maya Putri Lestari",
        role: ROLES.PASIEN,
        unitId: "PATIENT-PORTAL",
        unitName: "Portal Pasien",
        active: true,
      },
    ];

    for (const u of defaults) {
      this.#insertUser({
        ...u,
        passwordHash: this.#seedPasswordHash,
        clinicalPinHash: [ROLES.DOKTER, ROLES.APOTEKER, ROLES.PERAWAT].includes(u.role)
          ? this.#seedPinHash
          : null,
        createdAt: "2026-01-10T08:00:00.000Z",
      });
    }
  }

  #insertUser(user) {
    this.#usersById.set(user.userId, user);
    this.#identifierIndex.set(user.email.toLowerCase(), user.userId);
    if (user.nip) this.#identifierIndex.set(user.nip.toLowerCase(), user.userId);
    if (user.patientId) this.#identifierIndex.set(user.patientId.toLowerCase(), user.userId);
  }

  #sanitize(user) {
    const linked = Array.isArray(user.linkedPatientIds)
      ? [...user.linkedPatientIds]
      : user.patientId
        ? [user.patientId]
        : [];
    return {
      userId: user.userId,
      email: user.email,
      nip: user.nip,
      patientId: user.patientId ?? null,
      linkedPatientIds: linked,
      fullName: user.fullName,
      role: user.role,
      unitId: user.unitId,
      unitName: user.unitName,
      active: user.active,
      hasClinicalPin: Boolean(user.clinicalPinHash),
      permissions: ROLE_PERMISSIONS[user.role] ?? [],
      createdAt: user.createdAt,
    };
  }

  authenticate(identifier, password) {
    if (typeof identifier !== "string" || typeof password !== "string") return null;
    const userId = this.#identifierIndex.get(identifier.trim().toLowerCase());
    if (!userId) return null;
    const user = this.#usersById.get(userId);
    if (!user || !user.active) return null;
    if (!verifySecret(password, user.passwordHash)) return null;
    return this.#sanitize(user);
  }

  verifyClinicalPin(userId, pin) {
    const user = this.#usersById.get(userId);
    if (!user || !user.clinicalPinHash) return false;
    return verifySecret(String(pin ?? ""), user.clinicalPinHash);
  }

  findById(userId) {
    const user = this.#usersById.get(userId);
    return user ? this.#sanitize(user) : null;
  }

  listUsers() {
    return Array.from(this.#usersById.values()).map((u) => this.#sanitize(u));
  }

  createUser({ email, nip, fullName, role, unitId, unitName, password, clinicalPin, patientId }) {
    if (!email || !fullName || !Object.values(ROLES).includes(role) || !password || password.length < 8) {
      const err = new Error("email, fullName, role valid, dan kata sandi (>= 8 karakter) wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const normPin = clinicalPin != null ? String(clinicalPin).trim() : "";
    if ([ROLES.DOKTER, ROLES.APOTEKER, ROLES.PERAWAT].includes(role) && !/^\d{6}$/.test(normPin)) {
      const err = new Error("PIN klinis 6 digit angka wajib diisi untuk peran Dokter, Apoteker, atau Perawat");
      err.statusCode = 400;
      err.code = "PIN_REQUIRED";
      throw err;
    }
    const normEmail = email.trim().toLowerCase();
    if (this.#identifierIndex.has(normEmail)) {
      const err = new Error(`Email ${email} sudah terdaftar`);
      err.statusCode = 409;
      err.code = "USER_EXISTS";
      throw err;
    }

    const prefix = role.slice(0, 3).toUpperCase();
    const userId = `${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const resolvedPatientId = role === ROLES.PASIEN ? (patientId || `RM-2026-${crypto.randomInt(10000, 99999)}`) : null;
    const record = {
      userId,
      email: normEmail,
      nip: nip?.trim() || userId,
      patientId: resolvedPatientId,
      linkedPatientIds: resolvedPatientId ? [resolvedPatientId] : [],
      fullName: fullName.trim(),
      role,
      unitId: unitId || (role === ROLES.PASIEN ? "PATIENT-PORTAL" : "GENERAL"),
      unitName: unitName || (role === ROLES.PASIEN ? "Portal Pasien" : "Unit Operasional"),
      active: true,
      passwordHash: hashSecret(password),
      clinicalPinHash: normPin ? hashSecret(normPin) : null,
      createdAt: new Date().toISOString(),
    };
    this.#insertUser(record);
    return this.#sanitize(record);
  }

  updateUserStatus(userId, { active, role, unitId, unitName }) {
    const user = this.#usersById.get(userId);
    if (!user) {
      const err = new Error(`User ${userId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "USER_NOT_FOUND";
      throw err;
    }
    if (typeof active === "boolean") user.active = active;
    if (role && Object.values(ROLES).includes(role)) user.role = role;
    if (unitId) user.unitId = unitId;
    if (unitName) user.unitName = unitName;
    return this.#sanitize(user);
  }

  changeCredentials(userId, { currentPassword, newPassword, newPin }) {
    const user = this.#usersById.get(userId);
    if (!user || !user.active) {
      const err = new Error("Akun tidak ditemukan atau tidak aktif");
      err.statusCode = 404;
      err.code = "USER_NOT_FOUND";
      throw err;
    }
    if (!verifySecret(String(currentPassword ?? ""), user.passwordHash)) {
      const err = new Error("Kata sandi saat ini tidak sesuai");
      err.statusCode = 401;
      err.code = "INVALID_CURRENT_PASSWORD";
      throw err;
    }
    const wantsPw = typeof newPassword === "string" && newPassword.length > 0;
    const wantsPin = typeof newPin === "string" && newPin.trim().length > 0;
    if (!wantsPw && !wantsPin) {
      const err = new Error("Isi kata sandi baru atau PIN klinis baru");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    if (wantsPw && newPassword.length < 8) {
      const err = new Error("Kata sandi baru minimal 8 karakter");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    if (wantsPin) {
      if (![ROLES.DOKTER, ROLES.APOTEKER, ROLES.PERAWAT].includes(user.role)) {
        const err = new Error("PIN klinis hanya berlaku untuk Dokter, Apoteker, atau Perawat");
        err.statusCode = 400;
        err.code = "PIN_NOT_APPLICABLE";
        throw err;
      }
      if (!/^\d{6}$/.test(newPin.trim())) {
        const err = new Error("PIN klinis baru harus tepat 6 digit angka");
        err.statusCode = 400;
        err.code = "PIN_REQUIRED";
        throw err;
      }
      user.clinicalPinHash = hashSecret(newPin.trim());
    }
    if (wantsPw) {
      user.passwordHash = hashSecret(newPassword);
    }
    return this.#sanitize(user);
  }

  exportSnapshot() {
    return { users: Array.from(this.#usersById.values()).map((u) => ({ ...u })) };
  }

  importSnapshot(snap) {
    if (!snap || !Array.isArray(snap.users)) return;
    this.#usersById.clear();
    this.#identifierIndex.clear();
    for (const u of snap.users) {
      this.#insertUser({ ...u });
    }
  }
}
