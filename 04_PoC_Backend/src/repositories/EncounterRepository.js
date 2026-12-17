import crypto from "node:crypto";
import { evaluateTriageVitals } from "../services/ClinicalSafetyEngine.js";

export const ENCOUNTER_STATES = Object.freeze({
  BOOKED: "BOOKED",
  CHECKED_IN: "CHECKED_IN",
  TRIAGE_DONE: "TRIAGE_DONE",
  IN_CONSULTATION: "IN_CONSULTATION",
  READY_FOR_PAYMENT: "READY_FOR_PAYMENT",
  PHARMACY_REVIEW: "PHARMACY_REVIEW",
  NEEDS_CLARIFICATION: "NEEDS_CLARIFICATION",
  DISPENSED: "DISPENSED",
  PAID: "PAID",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  NO_SHOW: "NO_SHOW",
});

const ALLOWED_TRANSITIONS = Object.freeze({
  [ENCOUNTER_STATES.BOOKED]: [ENCOUNTER_STATES.CHECKED_IN, ENCOUNTER_STATES.CANCELLED, ENCOUNTER_STATES.NO_SHOW],
  [ENCOUNTER_STATES.CHECKED_IN]: [ENCOUNTER_STATES.TRIAGE_DONE, ENCOUNTER_STATES.CANCELLED, ENCOUNTER_STATES.NO_SHOW],
  [ENCOUNTER_STATES.TRIAGE_DONE]: [ENCOUNTER_STATES.IN_CONSULTATION, ENCOUNTER_STATES.CANCELLED],
  [ENCOUNTER_STATES.IN_CONSULTATION]: [
    ENCOUNTER_STATES.PHARMACY_REVIEW,
    ENCOUNTER_STATES.READY_FOR_PAYMENT,
    ENCOUNTER_STATES.PAID,
    ENCOUNTER_STATES.COMPLETED,
  ],
  [ENCOUNTER_STATES.READY_FOR_PAYMENT]: [ENCOUNTER_STATES.PAID, ENCOUNTER_STATES.COMPLETED, ENCOUNTER_STATES.CANCELLED],
  [ENCOUNTER_STATES.PHARMACY_REVIEW]: [ENCOUNTER_STATES.NEEDS_CLARIFICATION, ENCOUNTER_STATES.DISPENSED],
  [ENCOUNTER_STATES.NEEDS_CLARIFICATION]: [ENCOUNTER_STATES.PHARMACY_REVIEW, ENCOUNTER_STATES.CANCELLED],
  [ENCOUNTER_STATES.DISPENSED]: [ENCOUNTER_STATES.PAID, ENCOUNTER_STATES.COMPLETED, ENCOUNTER_STATES.CANCELLED],
  [ENCOUNTER_STATES.PAID]: [ENCOUNTER_STATES.COMPLETED, ENCOUNTER_STATES.CANCELLED],
  [ENCOUNTER_STATES.COMPLETED]: [],
  [ENCOUNTER_STATES.CANCELLED]: [],
  [ENCOUNTER_STATES.NO_SHOW]: [],
});

export const ENCOUNTER_EVENTS = Object.freeze({
  CHECKED_IN: "ENCOUNTER_CHECKED_IN",
  TRIAGE_COMPLETED: "TRIAGE_COMPLETED",
  CONSULTATION_COMPLETED: "CONSULTATION_COMPLETED",
  CANCELLED: "ENCOUNTER_CANCELLED",
});

function maskPatientName(name) {
  const parts = String(name || "").trim().split(/\s+/);
  return parts
    .map((p) => (p.length <= 2 ? `${p[0] || "*"}*` : `${p.slice(0, 2)}${"*".repeat(Math.min(4, p.length - 2))}`))
    .join(" ");
}

/**
 * EncounterRepository — Master Patient Index (MPI), Poliklinik & Doctor Schedules,
 * Strict Outpatient Encounter State Machine, Nurse Triage, and Doctor CPPT/SOAP.
 */
const CLINIC_QUEUE_PREFIX = Object.freeze({
  "POLI-DALAM": "A",
  "POLI-ANAK": "B",
  "POLI-UMUM": "U",
  "POLI-GIGI": "G",
  "POLI-JANTUNG": "J",
  "POLI-OBGYN": "O",
  "POLI-SARAF": "S",
  "POLI-MATA": "M",
  "POLI-THT": "T",
  "POLI-KULIT": "K",
  "POLI-BEDAH": "D",
  "POLI-ORTO": "R",
});

function makeTicketCode(queueNumber, patientId) {
  const q = String(queueNumber || "Q000").replace(/[^A-Z0-9]/gi, "").toUpperCase();
  const suffix = String(patientId || "00000").replace(/[^A-Z0-9]/gi, "").slice(-5).toUpperCase();
  return `${q}-${suffix}`;
}

export class EncounterRepository {
  #patients = new Map();
  #clinics = new Map();
  #schedules = new Map();
  #encounters = new Map();
  #inpatientBeds = [];
  #igdCases = [];
  #diagnosticOrders = [];
  #surgeryCases = [];
  #queueSeq = 43;

  constructor() {
    this.resetDefaults();
  }

  resetDefaults() {
    this.#patients.clear();
    this.#clinics.clear();
    this.#schedules.clear();
    this.#encounters.clear();
    this.#queueSeq = 43;

    const clinicSeeds = [
      {
        clinicId: "POLI-DALAM",
        clinicName: "Poli Penyakit Dalam",
        category: "Jantung & Dalam",
        consultationFeeIdr: 75000,
        room: "Lantai 2 · Ruang 201",
        status: "LIVE",
        desc: "Penanganan metabolik, hipertensi, diabetes, infeksi, dan penyakit organ dalam.",
        schedule: {
          scheduleId: "SCH-DALAM-01",
          doctorId: "DOC-001",
          doctorName: "dr. Hendra Kusuma, Sp.PD",
          session: "Pagi (08:00 - 12:00)",
          quotaMax: 25,
          quotaUsed: 2,
        },
      },
      {
        clinicId: "POLI-ANAK",
        clinicName: "Poli Anak & Tumbuh Kembang",
        category: "Ibu & Anak",
        consultationFeeIdr: 70000,
        room: "Lantai 2 · Sayap Anak",
        status: "LIVE",
        desc: "Pemeriksaan kesehatan anak, pemantauan grafik tumbuh kembang, dan imunisasi.",
        schedule: {
          scheduleId: "SCH-ANAK-01",
          doctorId: "DOC-002",
          doctorName: "dr. Nadia Prameswari, Sp.A",
          session: "Pagi (08:30 - 12:30)",
          quotaMax: 20,
          quotaUsed: 1,
        },
      },
      {
        clinicId: "POLI-UMUM",
        clinicName: "Poli Umum & Preventif",
        category: "Umum & Gigi",
        consultationFeeIdr: 45000,
        room: "Lantai 1 · Ruang 102",
        status: "LIVE",
        desc: "Konsultasi umum, medical check-up, surat keterangan sehat, dan vaksinasi dewasa.",
        schedule: {
          scheduleId: "SCH-UMUM-01",
          doctorId: "DOC-003",
          doctorName: "dr. Dimas Mahendra",
          session: "Pagi & Sore (07:30 - 20:00)",
          quotaMax: 30,
          quotaUsed: 8,
        },
      },
      {
        clinicId: "POLI-GIGI",
        clinicName: "Poli Gigi & Mulut",
        category: "Umum & Gigi",
        consultationFeeIdr: 95000,
        room: "Lantai 2 · Ruang 204",
        status: "LIVE",
        desc: "Konservasi gigi, ortodonti, odontogram digital, bedah mulut, dan scaling.",
        schedule: {
          scheduleId: "SCH-GIGI-01",
          doctorId: "DOC-004",
          doctorName: "drg. Nadia Larasati, Sp.KG",
          session: "Pagi (08:30 - 13:00)",
          quotaMax: 18,
          quotaUsed: 9,
        },
      },
      {
        clinicId: "POLI-JANTUNG",
        clinicName: "Poli Jantung & Pembuluh Darah",
        category: "Jantung & Dalam",
        consultationFeeIdr: 165000,
        room: "Lantai 3 · Cardiac Wing",
        status: "LIVE",
        desc: "EKG 12-lead, ekokardiografi, treadmill test, dan manajemen hipertensi.",
        schedule: {
          scheduleId: "SCH-JANTUNG-01",
          doctorId: "DOC-005",
          doctorName: "dr. Bima Pramudya, Sp.JP(K)",
          session: "Pagi (09:00 - 13:00)",
          quotaMax: 16,
          quotaUsed: 10,
        },
      },
      {
        clinicId: "POLI-OBGYN",
        clinicName: "Poli Kebidanan & Kandungan",
        category: "Ibu & Anak",
        consultationFeeIdr: 135000,
        room: "Lantai 2 · Sayap Ibu",
        status: "UPCOMING",
        desc: "Antenatal care, USG 4D, konsultasi laktasi, dan program fertilitas.",
        schedule: {
          scheduleId: "SCH-OBGYN-01",
          doctorId: "DOC-006",
          doctorName: "dr. Amalia Hasanah, Sp.OG",
          session: "Sore (14:00 - 18:00)",
          quotaMax: 18,
          quotaUsed: 8,
        },
      },
      {
        clinicId: "POLI-SARAF",
        clinicName: "Poli Saraf (Neurologi)",
        category: "Bedah & Saraf",
        consultationFeeIdr: 145000,
        room: "Lantai 3 · Ruang 305",
        status: "LIVE",
        desc: "Nyeri kepala, vertigo, pemulihan pascastroke, dan evaluasi elektromiografi.",
        schedule: {
          scheduleId: "SCH-SARAF-01",
          doctorId: "DOC-007",
          doctorName: "dr. Reza Wicaksono, Sp.N",
          session: "Pagi (09:00 - 13:00)",
          quotaMax: 16,
          quotaUsed: 8,
        },
      },
      {
        clinicId: "POLI-MATA",
        clinicName: "Poli Mata",
        category: "Umum & Gigi",
        consultationFeeIdr: 120000,
        room: "Lantai 2 · Ruang 209",
        status: "LIVE",
        desc: "Refraksi mata, skrining katarak, glaukoma, dan evaluasi retina.",
        schedule: {
          scheduleId: "SCH-MATA-01",
          doctorId: "DOC-008",
          doctorName: "dr. Kartika Dewi, Sp.M",
          session: "Pagi (08:30 - 12:30)",
          quotaMax: 20,
          quotaUsed: 8,
        },
      },
      {
        clinicId: "POLI-THT",
        clinicName: "Poli THT-KL",
        category: "Umum & Gigi",
        consultationFeeIdr: 115000,
        room: "Lantai 2 · Ruang 211",
        status: "UPCOMING",
        desc: "Endoskopi THT, audiometri, gangguan sinus, dan alergi saluran napas atas.",
        schedule: {
          scheduleId: "SCH-THT-01",
          doctorId: "DOC-009",
          doctorName: "dr. Farhan Hakim, Sp.THT-KL",
          session: "Sore (13:30 - 17:00)",
          quotaMax: 20,
          quotaUsed: 5,
        },
      },
      {
        clinicId: "POLI-KULIT",
        clinicName: "Poli Kulit & Estetika Klinis",
        category: "Umum & Gigi",
        consultationFeeIdr: 130000,
        room: "Lantai 3 · Ruang 308",
        status: "UPCOMING",
        desc: "Dermatologi medis, alergi kulit, eksim, serta terapi regeneratif klinis.",
        schedule: {
          scheduleId: "SCH-KULIT-01",
          doctorId: "DOC-010",
          doctorName: "dr. Salsabila N., Sp.DVE",
          session: "Sore (14:00 - 18:00)",
          quotaMax: 20,
          quotaUsed: 7,
        },
      },
      {
        clinicId: "POLI-BEDAH",
        clinicName: "Poli Bedah Umum",
        category: "Bedah & Saraf",
        consultationFeeIdr: 150000,
        room: "Lantai 3 · Ruang 312",
        status: "LIVE",
        desc: "Konsultasi pra-operasi, perawatan luka pascabedah, dan bedah minor.",
        schedule: {
          scheduleId: "SCH-BEDAH-01",
          doctorId: "DOC-011",
          doctorName: "dr. Agung Santoso, Sp.B",
          session: "Pagi (09:00 - 12:00)",
          quotaMax: 15,
          quotaUsed: 8,
        },
      },
      {
        clinicId: "POLI-ORTO",
        clinicName: "Poli Ortopedi & Cedera Olahraga",
        category: "Bedah & Saraf",
        consultationFeeIdr: 155000,
        room: "Lantai 3 · Ruang 315",
        status: "UPCOMING",
        desc: "Nyeri sendi, tulang belakang, cedera ligamen, dan rehabilitasi gerak.",
        schedule: {
          scheduleId: "SCH-ORTO-01",
          doctorId: "DOC-012",
          doctorName: "dr. Kevin Pratama, Sp.OT",
          session: "Sore (15:00 - 19:00)",
          quotaMax: 16,
          quotaUsed: 7,
        },
      },
    ];

    for (const c of clinicSeeds) {
      this.#clinics.set(c.clinicId, {
        clinicId: c.clinicId,
        clinicName: c.clinicName,
        category: c.category,
        consultationFeeIdr: c.consultationFeeIdr,
        room: c.room,
        status: c.status,
        desc: c.desc,
      });
      this.#schedules.set(c.schedule.scheduleId, {
        scheduleId: c.schedule.scheduleId,
        clinicId: c.clinicId,
        clinicName: c.clinicName,
        doctorId: c.schedule.doctorId,
        doctorName: c.schedule.doctorName,
        session: c.schedule.session,
        quotaMax: c.schedule.quotaMax,
        quotaUsed: c.schedule.quotaUsed,
        active: true,
      });
    }

    this.#inpatientBeds = [
      { bedId: "VVIP-401", wing: "Paviliun VVIP", roomClass: "VVIP Suite", status: "OCCUPIED", patientName: "Elena Vance", payerType: "ASURANSI", attending: "dr. Bima Pramudya, Sp.JP(K)" },
      { bedId: "VVIP-402", wing: "Paviliun VVIP", roomClass: "VVIP Suite", status: "AVAILABLE", patientName: null, payerType: null, attending: null },
      { bedId: "VIP-301", wing: "Sayap Anggrek", roomClass: "VIP", status: "OCCUPIED", patientName: "H. Bambang Sutrisno", payerType: "BPJS", attending: "dr. Hendra Kusuma, Sp.PD" },
      { bedId: "VIP-302", wing: "Sayap Anggrek", roomClass: "VIP", status: "CLEANING", patientName: null, payerType: null, attending: null },
      { bedId: "K1-201", wing: "Sayap Melati", roomClass: "Kelas 1", status: "OCCUPIED", patientName: "Rizky Darmawan", payerType: "UMUM", attending: "dr. Agung Santoso, Sp.B" },
      { bedId: "K1-202", wing: "Sayap Melati", roomClass: "Kelas 1", status: "AVAILABLE", patientName: null, payerType: null, attending: null },
      { bedId: "ICU-01", wing: "Unit Intensif", roomClass: "ICU / ICCU", status: "OCCUPIED", patientName: "Ny. Rahayu Ningsih", payerType: "BPJS", attending: "dr. Bima Pramudya, Sp.JP(K)" },
      { bedId: "ICU-02", wing: "Unit Intensif", roomClass: "ICU / ICCU", status: "AVAILABLE", patientName: null, payerType: null, attending: null },
    ];

    this.#igdCases = [
      { caseId: "IGD-2601", bay: "Resusitasi 1", triageLevel: "MERAH_KRITIS", patientName: "Tn. Agus Wijaya (58 thn)", complaint: "Nyeri dada menjalar ke lengan kiri, SpO2 91%", news2: 8, waitMin: 2, doctor: "dr. Bima Pramudya, Sp.JP(K)", status: "Penanganan Aktif" },
      { caseId: "IGD-2602", bay: "Observasi 2", triageLevel: "KUNING_WASPADA", patientName: "Nn. Clara Tan (29 thn)", complaint: "Demam 39.2 C & dehidrasi ringan", news2: 5, waitMin: 6, doctor: "dr. Dimas Mahendra", status: "Infus & Lab Darah" },
      { caseId: "IGD-2603", bay: "Bedah Minor 1", triageLevel: "HIJAU_NORMAL", patientName: "An. Rafi Pratama (11 thn)", complaint: "Luka robek ringan lutut kanan", news2: 1, waitMin: 11, doctor: "dr. Agung Santoso, Sp.B", status: "Perawatan Luka" },
    ];

    this.#diagnosticOrders = [
      { orderId: "LIS-2026-901", modality: "Laboratorium (LIS)", patientId: "RM-2026-00412", patientName: "Ahmad Fauzan", testName: "Profil Lipid Lengkap & HbA1c", summary: "Kolesterol Total 208 mg/dL, LDL 128 mg/dL, HbA1c 5.4%", flag: "WATCH", status: "VERIFIED", verifiedBy: "dr. Hendra Kusuma, Sp.PD", updatedAt: "2026-12-04T02:10:00.000Z" },
      { orderId: "RIS-2026-412", modality: "Radiologi (CT/X-Ray)", patientId: "RM-2026-00413", patientName: "Maya Putri Lestari", testName: "Foto Thorax PA Digital", summary: "Cor dan pulmo dalam batas normal, tidak tampak infiltrat", flag: "NORMAL", status: "PENDING_REVIEW", verifiedBy: null, updatedAt: "2026-12-04T02:40:00.000Z" },
      { orderId: "LIS-2026-904", modality: "Laboratorium (LIS)", patientId: "RM-2026-00414", patientName: "Elena Vance", testName: "Troponin-I & EKG 12-Lead", summary: "Troponin-I < 0.01 ng/mL (Negatif), irama sinus normal 74 bpm", flag: "NORMAL", status: "VERIFIED", verifiedBy: "dr. Bima Pramudya, Sp.JP(K)", updatedAt: "2026-12-04T03:05:00.000Z" },
    ];

    this.#surgeryCases = [
      {
        caseId: "IBS-2026-01",
        room: "OK 1 · Bedah Sentral",
        patientId: "RM-2026-00415",
        patientName: "H. Bambang Sutrisno",
        procedure: "Laparoskopi Kolesistektomi Elektif",
        surgeon: "dr. Agung Santoso, Sp.B",
        anesthesiologist: "dr. Raka Pradipta, Sp.An",
        scheduledTime: "09:30 WIB",
        status: "IN_SURGERY",
        whoChecklist: {
          signIn: { identityVerified: true, siteMarked: true, anesthesiaSafetyCheck: true, allergyChecked: true, signedBy: "Ns. Dewi Kartika, S.Kep.", signedAt: "2026-12-04T02:15:00.000Z" },
          timeOut: { teamIntroduced: true, antibioticProphylaxis: true, criticalStepsReviewed: true, imagingDisplayed: true, signedBy: "dr. Agung Santoso, Sp.B", signedAt: "2026-12-04T02:32:00.000Z" },
          signOut: { instrumentCountCorrect: false, specimenLabeled: false, recoveryPlanConfirmed: false, signedBy: null, signedAt: null },
        },
      },
      {
        caseId: "IBS-2026-02",
        room: "OK 2 · Ortopedi",
        patientId: "RM-2026-00417",
        patientName: "H. Suryanto",
        procedure: "Artroskopi Meniskus Lutut Kanan",
        surgeon: "dr. Kevin Pratama, Sp.OT",
        anesthesiologist: "dr. Raka Pradipta, Sp.An",
        scheduledTime: "11:00 WIB",
        status: "PRE_OP",
        whoChecklist: {
          signIn: { identityVerified: true, siteMarked: true, anesthesiaSafetyCheck: false, allergyChecked: true, signedBy: null, signedAt: null },
          timeOut: { teamIntroduced: false, antibioticProphylaxis: false, criticalStepsReviewed: false, imagingDisplayed: false, signedBy: null, signedAt: null },
          signOut: { instrumentCountCorrect: false, specimenLabeled: false, recoveryPlanConfirmed: false, signedBy: null, signedAt: null },
        },
      },
      {
        caseId: "IBS-2026-03",
        room: "OK 3 · Bedah Minor",
        patientId: "RM-2026-00414",
        patientName: "Elena Vance",
        procedure: "Eksisi Lipoma Subkutan Regio Punggung",
        surgeon: "dr. Agung Santoso, Sp.B",
        anesthesiologist: "dr. Raka Pradipta, Sp.An",
        scheduledTime: "13:30 WIB",
        status: "SCHEDULED",
        whoChecklist: {
          signIn: { identityVerified: false, siteMarked: false, anesthesiaSafetyCheck: false, allergyChecked: false, signedBy: null, signedAt: null },
          timeOut: { teamIntroduced: false, antibioticProphylaxis: false, criticalStepsReviewed: false, imagingDisplayed: false, signedBy: null, signedAt: null },
          signOut: { instrumentCountCorrect: false, specimenLabeled: false, recoveryPlanConfirmed: false, signedBy: null, signedAt: null },
        },
      },
    ];

    this.#patients.set("RM-2026-00412", {
      patientId: "RM-2026-00412",
      nik: "3320011205900001",
      fullName: "Ahmad Fauzan",
      relation: "Saya Sendiri",
      birthDate: "1990-05-12",
      weightKg: 68,
      gender: "L",
      phone: "081234567890",
      payerType: "UMUM",
      bpjsNumber: null,
      allergies: ["Penisilin"],
      createdAt: "2026-01-15T08:00:00.000Z",
    });
    this.#patients.set("RM-2026-00413", {
      patientId: "RM-2026-00413",
      nik: "3320015408950002",
      fullName: "Maya Putri Lestari",
      relation: "Saya Sendiri",
      birthDate: "1995-08-14",
      weightKg: 54,
      gender: "P",
      phone: "081398765432",
      payerType: "BPJS",
      bpjsNumber: "0001234567890",
      allergies: [],
      createdAt: "2026-02-02T09:15:00.000Z",
    });
    this.#patients.set("RM-2026-00416", {
      patientId: "RM-2026-00416",
      nik: "3320015405180006",
      fullName: "Rania Fauzan",
      relation: "Anak (8 Thn)",
      birthDate: "2018-05-14",
      weightKg: 24,
      gender: "P",
      phone: "081234567890",
      payerType: "UMUM",
      bpjsNumber: null,
      allergies: [],
      createdAt: "2026-02-10T09:00:00.000Z",
    });
    this.#patients.set("RM-2026-00417", {
      patientId: "RM-2026-00417",
      nik: "3320011002600007",
      fullName: "H. Suryanto",
      relation: "Orang Tua (66 Thn)",
      birthDate: "1960-02-10",
      weightKg: 68,
      gender: "L",
      phone: "081234567891",
      payerType: "BPJS",
      bpjsNumber: "0001992847510",
      allergies: ["Ibuprofen", "NSAID"],
      createdAt: "2026-02-12T10:00:00.000Z",
    });

    // Seed two realistic active encounters so every role immediately sees live hospital data.
    const triage1 = evaluateTriageVitals({
      systolicBp: 132,
      diastolicBp: 84,
      heartRate: 88,
      respiratoryRate: 19,
      temperatureC: 37.8,
      spo2Pct: 98,
      weightKg: 68,
      heightCm: 171,
      painScale: 3,
    });
    this.#encounters.set("ENC-2026-001", {
      encounterId: "ENC-2026-001",
      queueNumber: "A-041",
      ticketCode: makeTicketCode("A-041", "RM-2026-00412"),
      patientId: "RM-2026-00412",
      patientName: "Ahmad Fauzan",
      clinicId: "POLI-DALAM",
      clinicName: "Poli Penyakit Dalam",
      scheduleId: "SCH-DALAM-01",
      doctorId: "DOC-001",
      doctorName: "dr. Hendra Kusuma, Sp.PD",
      payerType: "UMUM",
      sepNumber: null,
      status: ENCOUNTER_STATES.TRIAGE_DONE,
      chiefComplaint: "Demam 2 hari, nyeri tenggorokan, lemas",
      triage: {
        nurseId: "NUR-001",
        nurseName: "Ns. Dewi Kartika, S.Kep.",
        systolicBp: 132,
        diastolicBp: 84,
        heartRate: 88,
        respiratoryRate: 19,
        temperatureC: 37.8,
        spo2Pct: 98,
        weightKg: 68,
        heightCm: 171,
        painScale: 3,
        fallRisk: "RENDAH",
        allergies: ["Penisilin"],
        nursingNotes: "Pasien sadar penuh, riwayat biduran pasca Amoxicillin, flag alergi Penisilin aktif.",
        assessment: triage1,
        recordedAt: "2026-12-04T01:15:00.000Z",
      },
      clinicalRecord: null,
      prescriptionIds: [],
      consultationFeeIdr: 75000,
      createdAt: "2026-12-04T01:00:00.000Z",
      checkedInAt: "2026-12-04T01:05:00.000Z",
      triageAt: "2026-12-04T01:15:00.000Z",
      consultedAt: null,
      dispensedAt: null,
      paidAt: null,
      history: [
        { state: ENCOUNTER_STATES.BOOKED, at: "2026-12-04T01:00:00.000Z", by: "PAT-USER-001" },
        { state: ENCOUNTER_STATES.CHECKED_IN, at: "2026-12-04T01:05:00.000Z", by: "RES-001" },
        { state: ENCOUNTER_STATES.TRIAGE_DONE, at: "2026-12-04T01:15:00.000Z", by: "NUR-001" },
      ],
    });

    this.#encounters.set("ENC-2026-002", {
      encounterId: "ENC-2026-002",
      queueNumber: "A-042",
      ticketCode: makeTicketCode("A-042", "RM-2026-00413"),
      patientId: "RM-2026-00413",
      patientName: "Maya Putri Lestari",
      clinicId: "POLI-DALAM",
      clinicName: "Poli Penyakit Dalam",
      scheduleId: "SCH-DALAM-01",
      doctorId: "DOC-001",
      doctorName: "dr. Hendra Kusuma, Sp.PD",
      payerType: "BPJS",
      sepNumber: "0112R0041226V000413",
      status: ENCOUNTER_STATES.CHECKED_IN,
      chiefComplaint: "Nyeri ulu hati & mual sejak kemarin malam",
      triage: null,
      clinicalRecord: null,
      prescriptionIds: [],
      consultationFeeIdr: 75000,
      createdAt: "2026-12-04T01:20:00.000Z",
      checkedInAt: "2026-12-04T01:25:00.000Z",
      triageAt: null,
      consultedAt: null,
      dispensedAt: null,
      paidAt: null,
      history: [
        { state: ENCOUNTER_STATES.BOOKED, at: "2026-12-04T01:20:00.000Z", by: "PAT-USER-002" },
        { state: ENCOUNTER_STATES.CHECKED_IN, at: "2026-12-04T01:25:00.000Z", by: "RES-001" },
      ],
    });
  }

  listClinics() {
    return Array.from(this.#clinics.values()).map((c) => ({ ...c }));
  }

  listSchedules() {
    return Array.from(this.#schedules.values()).map((s) => ({
      ...s,
      quotaRemaining: Math.max(0, s.quotaMax - s.quotaUsed),
    }));
  }

  upsertSchedule({ scheduleId, clinicId, doctorId, doctorName, session, quotaMax, active = true }) {
    const clinic = this.#clinics.get(clinicId);
    if (!clinic || !doctorId || !doctorName || !session) {
      const err = new Error("clinicId valid, doctorId, doctorName, dan session wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const id = scheduleId || `SCH-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const existing = this.#schedules.get(id);
    const record = {
      scheduleId: id,
      clinicId: clinic.clinicId,
      clinicName: clinic.clinicName,
      doctorId,
      doctorName,
      session,
      quotaMax: Number(quotaMax) > 0 ? Number(quotaMax) : 25,
      quotaUsed: existing?.quotaUsed ?? 0,
      active: Boolean(active),
    };
    this.#schedules.set(id, record);
    return { ...record, quotaRemaining: Math.max(0, record.quotaMax - record.quotaUsed) };
  }

  listPatients() {
    return Array.from(this.#patients.values()).map((p) => ({ ...p, allergies: [...p.allergies] }));
  }

  findPatient(patientId) {
    const p = this.#patients.get(patientId);
    return p ? { ...p, allergies: [...p.allergies] } : null;
  }

  registerPatient({
    nik,
    identityType = "NIK",
    fullName,
    birthDate,
    gender = "L",
    phone = "",
    payerType = "UMUM",
    bpjsNumber = null,
    insuranceProvider = null,
    guaranteeLetterNo = null,
    allergies = [],
  }) {
    const idType = String(identityType || "NIK").toUpperCase() === "PASSPORT" ? "PASSPORT" : "NIK";
    const minLen = idType === "PASSPORT" ? 6 : 10;
    if (!fullName || !nik || String(nik).trim().length < minLen) {
      const err = new Error(
        idType === "PASSPORT"
          ? "Nomor Paspor (>= 6 karakter) dan Nama Lengkap pasien wajib diisi"
          : "NIK (>= 10 digit) dan Nama Lengkap pasien wajib diisi",
      );
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const normPayer = ["UMUM", "BPJS", "ASURANSI"].includes(String(payerType).toUpperCase())
      ? String(payerType).toUpperCase()
      : "UMUM";
    if (normPayer === "BPJS" && !bpjsNumber) {
      const err = new Error("Nomor kartu BPJS wajib diisi untuk penjamin BPJS");
      err.statusCode = 400;
      err.code = "BPJS_NUMBER_REQUIRED";
      throw err;
    }

    const patientId = `RM-2026-${crypto.randomInt(10000, 99999)}`;
    const record = {
      patientId,
      identityType: idType,
      nik: String(nik).trim(),
      fullName: String(fullName).trim(),
      birthDate: birthDate || "1995-01-01",
      gender: gender === "P" ? "P" : "L",
      phone: String(phone || "").trim(),
      payerType: normPayer,
      bpjsNumber: normPayer === "BPJS" ? String(bpjsNumber).trim() : null,
      insuranceProvider: normPayer === "ASURANSI" ? String(insuranceProvider || "Allianz International").trim() : null,
      guaranteeLetterNo: normPayer === "ASURANSI" && guaranteeLetterNo ? String(guaranteeLetterNo).trim() : null,
      allergies: Array.isArray(allergies) ? allergies.map((a) => String(a).trim()).filter(Boolean) : [],
      createdAt: new Date().toISOString(),
    };
    this.#patients.set(patientId, record);
    return { ...record, allergies: [...record.allergies] };
  }

  seedOperationalEncounters() {
    if (this.#patients.has("RM-2026-00414")) return;
    this.#patients.set("RM-2026-00414", {
      patientId: "RM-2026-00414",
      identityType: "PASSPORT",
      nik: "P8924110A",
      fullName: "Elena Vance",
      birthDate: "1986-11-03",
      gender: "P",
      phone: "+65-9123-4410",
      payerType: "ASURANSI",
      bpjsNumber: null,
      insuranceProvider: "Allianz Worldwide Care",
      guaranteeLetterNo: "GL-INT-2026-8821",
      allergies: [],
      createdAt: "2026-03-10T07:30:00.000Z",
    });
    this.#patients.set("RM-2026-00415", {
      patientId: "RM-2026-00415",
      identityType: "NIK",
      nik: "3320010804640003",
      fullName: "H. Bambang Sutrisno",
      birthDate: "1964-04-08",
      gender: "L",
      phone: "081229901122",
      payerType: "BPJS",
      bpjsNumber: "0001887421009",
      allergies: ["Sulfa"],
      createdAt: "2026-03-14T08:15:00.000Z",
    });

    const extraEncounters = [
      {
        encounterId: "ENC-2026-003",
        queueNumber: "J-014",
        patientId: "RM-2026-00414",
        patientName: "Elena Vance",
        clinicId: "POLI-JANTUNG",
        clinicName: "Poli Jantung & Pembuluh Darah",
        scheduleId: "SCH-JANTUNG-01",
        doctorId: "DOC-005",
        doctorName: "dr. Bima Pramudya, Sp.JP(K)",
        payerType: "ASURANSI",
        sepNumber: "GL-INT-2026-8821",
        status: ENCOUNTER_STATES.PAID,
        chiefComplaint: "Executive cardiac screening & ECG evaluation",
        triage: {
          nurseId: "NUR-001",
          nurseName: "Ns. Dewi Kartika, S.Kep.",
          systolicBp: 118,
          diastolicBp: 76,
          heartRate: 72,
          respiratoryRate: 16,
          temperatureC: 36.6,
          spo2Pct: 99,
          weightKg: 58,
          heightCm: 168,
          painScale: 0,
          fallRisk: "RENDAH",
          allergies: [],
          nursingNotes: "Vital signs stable. International Insurance Guarantee Letter verified.",
          assessment: evaluateTriageVitals({
            systolicBp: 118, diastolicBp: 76, heartRate: 72, respiratoryRate: 16, temperatureC: 36.6, spo2Pct: 99, weightKg: 58, heightCm: 168, painScale: 0,
          }),
          recordedAt: "2026-12-04T00:45:00.000Z",
        },
        clinicalRecord: {
          doctorId: "DOC-005",
          doctorName: "dr. Bima Pramudya, Sp.JP(K)",
          subjective: "Routine annual executive cardiac checkup, no chest pain",
          objective: "Normal S1/S2, sinus rhythm 72 bpm, ECG within normal limits",
          assessment: "Cardiovascular screening normal",
          plan: "Maintain lipid-lowering therapy and aerobic exercise 150 min/week",
          diagnosisCode: "Z13.6",
          diagnosisName: "Skrining Kardiovaskular Preventif",
          labOrders: ["Troponin-I & EKG 12-Lead"],
          labFeeIdr: 65000,
          followUpDate: "2027-06-04",
          sickLeaveDays: 0,
          recordedAt: "2026-12-04T01:10:00.000Z",
        },
        prescriptionIds: ["RX-2026-801"],
        consultationFeeIdr: 165000,
        createdAt: "2026-12-04T00:30:00.000Z",
        checkedInAt: "2026-12-04T00:35:00.000Z",
        triageAt: "2026-12-04T00:45:00.000Z",
        consultedAt: "2026-12-04T01:10:00.000Z",
        dispensedAt: "2026-12-04T01:25:00.000Z",
        paidAt: "2026-12-04T01:30:00.000Z",
        history: [{ state: ENCOUNTER_STATES.PAID, at: "2026-12-04T01:30:00.000Z", by: "RES-001" }],
      },
      {
        encounterId: "ENC-2026-004",
        queueNumber: "G-009",
        patientId: "RM-2026-00412",
        patientName: "Ahmad Fauzan",
        clinicId: "POLI-GIGI",
        clinicName: "Poli Gigi & Mulut",
        scheduleId: "SCH-GIGI-01",
        doctorId: "DOC-004",
        doctorName: "drg. Nadia Larasati, Sp.KG",
        payerType: "UMUM",
        sepNumber: null,
        status: ENCOUNTER_STATES.DISPENSED,
        chiefComplaint: "Kontrol perawatan gigi dan scaling berkala",
        triage: {
          nurseId: "NUR-001",
          nurseName: "Ns. Dewi Kartika, S.Kep.",
          systolicBp: 122,
          diastolicBp: 78,
          heartRate: 78,
          respiratoryRate: 17,
          temperatureC: 36.7,
          spo2Pct: 99,
          weightKg: 68,
          heightCm: 171,
          painScale: 1,
          fallRisk: "RENDAH",
          allergies: ["Penisilin"],
          nursingNotes: "Kondisi stabil, alergi Penisilin terverifikasi.",
          assessment: evaluateTriageVitals({
            systolicBp: 122, diastolicBp: 78, heartRate: 78, respiratoryRate: 17, temperatureC: 36.7, spo2Pct: 99, weightKg: 68, heightCm: 171, painScale: 1,
          }),
          recordedAt: "2026-12-04T01:40:00.000Z",
        },
        clinicalRecord: {
          doctorId: "DOC-004",
          doctorName: "drg. Nadia Larasati, Sp.KG",
          subjective: "Pemeriksaan rutin gigi 6 bulanan",
          objective: "Kalkulus ringan regio anterior bawah, gingiva baik",
          assessment: "Gingivitis ringan pasca scaling",
          plan: "Scaling selesai, edukasi sikat gigi lembut dan obat kumur",
          diagnosisCode: "K05.1",
          diagnosisName: "Perawatan Preventif Gigi & Scaling",
          labOrders: [],
          labFeeIdr: 0,
          followUpDate: "2026-12-18",
          sickLeaveDays: 0,
          recordedAt: "2026-12-04T02:00:00.000Z",
        },
        prescriptionIds: ["RX-2026-802"],
        consultationFeeIdr: 95000,
        createdAt: "2026-12-04T01:30:00.000Z",
        checkedInAt: "2026-12-04T01:35:00.000Z",
        triageAt: "2026-12-04T01:40:00.000Z",
        consultedAt: "2026-12-04T02:00:00.000Z",
        dispensedAt: "2026-12-04T02:15:00.000Z",
        paidAt: null,
        history: [{ state: ENCOUNTER_STATES.DISPENSED, at: "2026-12-04T02:15:00.000Z", by: "APT-001" }],
      },
      {
        encounterId: "ENC-2026-005",
        queueNumber: "A-043",
        patientId: "RM-2026-00415",
        patientName: "H. Bambang Sutrisno",
        clinicId: "POLI-DALAM",
        clinicName: "Poli Penyakit Dalam",
        scheduleId: "SCH-DALAM-01",
        doctorId: "DOC-001",
        doctorName: "dr. Hendra Kusuma, Sp.PD",
        payerType: "BPJS",
        sepNumber: "0112R0041226V000415",
        status: ENCOUNTER_STATES.PHARMACY_REVIEW,
        chiefComplaint: "Kontrol rutin hipertensi dan gula darah bulanan",
        triage: {
          nurseId: "NUR-001",
          nurseName: "Ns. Dewi Kartika, S.Kep.",
          systolicBp: 138,
          diastolicBp: 86,
          heartRate: 80,
          respiratoryRate: 18,
          temperatureC: 36.5,
          spo2Pct: 98,
          weightKg: 72,
          heightCm: 169,
          painScale: 0,
          fallRisk: "RENDAH",
          allergies: ["Sulfa"],
          nursingNotes: "Tekanan darah terkendali baik dengan terapi oral.",
          assessment: evaluateTriageVitals({
            systolicBp: 138, diastolicBp: 86, heartRate: 80, respiratoryRate: 18, temperatureC: 36.5, spo2Pct: 98, weightKg: 72, heightCm: 169, painScale: 0,
          }),
          recordedAt: "2026-12-04T02:15:00.000Z",
        },
        clinicalRecord: {
          doctorId: "DOC-001",
          doctorName: "dr. Hendra Kusuma, Sp.PD",
          subjective: "Kontrol hipertensi dan DM tipe 2 terkontrol",
          objective: "TD 138/86 mmHg, akral hangat",
          assessment: "Hipertensi esensial terkontrol",
          plan: "Lanjutkan Amlodipine 5mg dan Metformin 500mg selama 30 hari",
          diagnosisCode: "I10",
          diagnosisName: "Hipertensi Esensial Primer",
          labOrders: [],
          labFeeIdr: 0,
          followUpDate: "2027-01-04",
          sickLeaveDays: 0,
          recordedAt: "2026-12-04T02:30:00.000Z",
        },
        prescriptionIds: ["RX-2026-803"],
        consultationFeeIdr: 75000,
        createdAt: "2026-12-04T02:00:00.000Z",
        checkedInAt: "2026-12-04T02:05:00.000Z",
        triageAt: "2026-12-04T02:15:00.000Z",
        consultedAt: "2026-12-04T02:30:00.000Z",
        dispensedAt: null,
        paidAt: null,
        history: [{ state: ENCOUNTER_STATES.PHARMACY_REVIEW, at: "2026-12-04T02:32:00.000Z", by: "DOC-001" }],
      },
    ];

    for (const enc of extraEncounters) {
      this.#encounters.set(enc.encounterId, {
        ...enc,
        ticketCode: enc.ticketCode || makeTicketCode(enc.queueNumber, enc.patientId),
      });
    }
  }

  getHospitalOperations() {
    const occupied = this.#inpatientBeds.filter((b) => b.status === "OCCUPIED").length;
    const available = this.#inpatientBeds.filter((b) => b.status === "AVAILABLE").length;
    const total = this.#inpatientBeds.length;
    return {
      beds: this.#inpatientBeds.map((b) => ({ ...b })),
      bedSummary: {
        total,
        occupied,
        available,
        cleaning: total - occupied - available,
        borPct: total > 0 ? Math.round((occupied / total) * 100) : 0,
      },
      igdCases: this.#igdCases.map((c) => ({ ...c })),
      diagnostics: this.#diagnosticOrders.map((d) => ({ ...d })),
      surgeryCases: this.#surgeryCases.map((s) => structuredClone(s)),
    };
  }

  listSurgeryCases() {
    return this.#surgeryCases.map((s) => structuredClone(s));
  }

  updateSurgicalChecklist(caseId, { phase, checks = {}, status = null } = {}, actor = "Perawat IBS") {
    const target = this.#surgeryCases.find((s) => s.caseId === caseId);
    if (!target) {
      const err = new Error(`Kasus IBS ${caseId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "SURGERY_NOT_FOUND";
      throw err;
    }
    const validPhases = ["signIn", "timeOut", "signOut"];
    if (phase && !validPhases.includes(phase)) {
      const err = new Error("Fase checklist WHO harus signIn, timeOut, atau signOut");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    if (phase) {
      const section = target.whoChecklist[phase];
      for (const [k, v] of Object.entries(checks)) {
        if (k in section && k !== "signedBy" && k !== "signedAt") {
          section[k] = Boolean(v);
        }
      }
      const boolKeys = Object.keys(section).filter((k) => k !== "signedBy" && k !== "signedAt");
      const allChecked = boolKeys.every((k) => section[k] === true);
      if (allChecked) {
        section.signedBy = actor;
        section.signedAt = new Date().toISOString();
      } else {
        section.signedBy = null;
        section.signedAt = null;
      }
      // Auto-advance surgery case status when WHO phases complete.
      if (target.whoChecklist.signOut.signedAt) target.status = "RECOVERY";
      else if (target.whoChecklist.timeOut.signedAt) target.status = "IN_SURGERY";
      else if (target.whoChecklist.signIn.signedAt) target.status = "PRE_OP";
    }
    if (status && ["SCHEDULED", "PRE_OP", "IN_SURGERY", "RECOVERY", "COMPLETED"].includes(String(status).toUpperCase())) {
      target.status = String(status).toUpperCase();
    }
    return structuredClone(target);
  }

  updateBedStatus(bedId, status, { patientName, payerType, attending } = {}) {
    const allowed = ["AVAILABLE", "OCCUPIED", "CLEANING"];
    const next = String(status || "").toUpperCase();
    if (!allowed.includes(next)) {
      const err = new Error("Status kamar harus AVAILABLE, OCCUPIED, atau CLEANING");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const bed = this.#inpatientBeds.find((b) => b.bedId === bedId);
    if (!bed) {
      const err = new Error(`Kamar ${bedId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "BED_NOT_FOUND";
      throw err;
    }
    if (next === "OCCUPIED") {
      const cleanName = String(patientName || "").trim();
      if (!cleanName) {
        const err = new Error("Nama pasien wajib diisi saat admisi kamar rawat inap");
        err.statusCode = 400;
        err.code = "VALIDATION_ERROR";
        throw err;
      }
      bed.patientName = cleanName;
      bed.payerType = String(payerType || "UMUM").toUpperCase();
      bed.attending = String(attending || "Dokter Jaga Rawat Inap").trim();
    } else {
      bed.patientName = null;
      bed.payerType = null;
      bed.attending = null;
    }
    bed.status = next;
    return { ...bed };
  }

  addIgdCase({ bay, triageLevel, patientName, complaint, news2 = 0, doctor }) {
    const cleanName = String(patientName || "").trim();
    const cleanComplaint = String(complaint || "").trim();
    if (!cleanName || !cleanComplaint) {
      const err = new Error("Nama pasien dan keluhan darurat wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const levels = ["MERAH_KRITIS", "KUNING_WASPADA", "HIJAU_NORMAL"];
    const level = levels.includes(triageLevel) ? triageLevel : "KUNING_WASPADA";
    const entry = {
      caseId: `IGD-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      bay: String(bay || "Observasi 1").trim(),
      triageLevel: level,
      patientName: cleanName,
      complaint: cleanComplaint,
      news2: Math.max(0, Math.min(20, Number(news2) || 0)),
      waitMin: 0,
      doctor: String(doctor || "dr. Dimas Mahendra").trim(),
      status: "Penanganan Aktif",
    };
    this.#igdCases.unshift(entry);
    return { ...entry };
  }

  addDiagnosticOrder({ patientId, modality, testName, summary = "", flag = "NORMAL", orderedBy = "Dokter" }) {
    const patient = this.#patients.get(patientId);
    if (!patient) {
      const err = new Error(`Pasien ${patientId} tidak ditemukan di Master Patient Index`);
      err.statusCode = 404;
      err.code = "PATIENT_NOT_FOUND";
      throw err;
    }
    const cleanTest = String(testName || "").trim();
    if (!cleanTest) {
      const err = new Error("Nama pemeriksaan penunjang wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const isRad = String(modality || "").toLowerCase().includes("radio");
    const normModality = isRad ? "Radiologi (CT/X-Ray)" : "Laboratorium (LIS)";
    const prefix = isRad ? "RIS" : "LIS";
    const normFlag = ["NORMAL", "WATCH", "CRITICAL"].includes(String(flag).toUpperCase())
      ? String(flag).toUpperCase()
      : "NORMAL";
    const entry = {
      orderId: `${prefix}-2026-${crypto.randomInt(100, 9999)}`,
      modality: normModality,
      patientId: patient.patientId,
      patientName: patient.fullName,
      testName: cleanTest,
      summary: String(summary || "").trim() || `Menunggu hasil laboratorium/radiologi (diminta oleh ${orderedBy})`,
      flag: normFlag,
      status: "PENDING_REVIEW",
      verifiedBy: null,
      orderedBy,
      updatedAt: new Date().toISOString(),
    };
    this.#diagnosticOrders.unshift(entry);
    return { ...entry };
  }

  verifyDiagnosticOrder(orderId, doctorName) {
    const ord = this.#diagnosticOrders.find((d) => d.orderId === orderId);
    if (!ord) {
      const err = new Error(`Order penunjang ${orderId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "ORDER_NOT_FOUND";
      throw err;
    }
    ord.status = "VERIFIED";
    ord.verifiedBy = doctorName;
    ord.updatedAt = new Date().toISOString();
    return { ...ord };
  }

  bookEncounter({ patientId, scheduleId, payerType, sepNumber, chiefComplaint = "", actorId, autoCheckIn = false }) {
    const patient = this.#patients.get(patientId);
    if (!patient) {
      const err = new Error(`Pasien ${patientId} tidak ditemukan di Master Patient Index`);
      err.statusCode = 404;
      err.code = "PATIENT_NOT_FOUND";
      throw err;
    }
    const schedule = this.#schedules.get(scheduleId);
    if (!schedule || !schedule.active) {
      const err = new Error(`Jadwal dokter ${scheduleId} tidak ditemukan atau tidak aktif`);
      err.statusCode = 404;
      err.code = "SCHEDULE_NOT_FOUND";
      throw err;
    }
    if (schedule.quotaUsed >= schedule.quotaMax) {
      const err = new Error(`Kuota ${schedule.doctorName} (${schedule.session}) sudah penuh`);
      err.statusCode = 409;
      err.code = "QUOTA_EXCEEDED";
      throw err;
    }

    // Prevent accidental double-booking on the exact same schedule while an active BOOKED/CHECKED_IN visit exists.
    const dupActive = Array.from(this.#encounters.values()).find(
      (e) =>
        e.patientId === patient.patientId &&
        e.scheduleId === schedule.scheduleId &&
        (e.status === ENCOUNTER_STATES.BOOKED || e.status === ENCOUNTER_STATES.CHECKED_IN),
    );
    if (dupActive) {
      const err = new Error(
        `Pasien ${patient.fullName} sudah memiliki antrean aktif (${dupActive.queueNumber}) di jadwal ${schedule.clinicName}. Gunakan fitur Ubah Jadwal jika ingin mengganti sesi.`,
      );
      err.statusCode = 409;
      err.code = "DUPLICATE_ACTIVE_BOOKING";
      throw err;
    }

    const normPayer = payerType ? String(payerType).toUpperCase() : patient.payerType;
    if (normPayer === "BPJS" && autoCheckIn && !sepNumber) {
      const err = new Error("Nomor SEP BPJS wajib diisi saat check-in peserta BPJS");
      err.statusCode = 400;
      err.code = "SEP_REQUIRED";
      throw err;
    }

    const clinic = this.#clinics.get(schedule.clinicId);
    schedule.quotaUsed += 1;
    this.#queueSeq += 1;
    const queuePrefix = CLINIC_QUEUE_PREFIX[schedule.clinicId] || "A";
    const queueNumber = `${queuePrefix}-${String(this.#queueSeq).padStart(3, "0")}`;
    const encounterId = `ENC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const now = new Date().toISOString();

    const history = [{ state: ENCOUNTER_STATES.BOOKED, at: now, by: actorId }];
    let status = ENCOUNTER_STATES.BOOKED;
    if (autoCheckIn) {
      status = ENCOUNTER_STATES.CHECKED_IN;
      history.push({ state: ENCOUNTER_STATES.CHECKED_IN, at: now, by: actorId });
    }

    const record = {
      encounterId,
      queueNumber,
      ticketCode: makeTicketCode(queueNumber, patient.patientId),
      patientId: patient.patientId,
      patientName: patient.fullName,
      clinicId: schedule.clinicId,
      clinicName: schedule.clinicName,
      scheduleId: schedule.scheduleId,
      doctorId: schedule.doctorId,
      doctorName: schedule.doctorName,
      payerType: normPayer,
      sepNumber: normPayer === "BPJS" ? (sepNumber || `0112R004${crypto.randomInt(100000, 999999)}`) : null,
      status,
      chiefComplaint: String(chiefComplaint || "").trim(),
      triage: null,
      clinicalRecord: null,
      prescriptionIds: [],
      consultationFeeIdr: clinic?.consultationFeeIdr ?? 50000,
      createdAt: now,
      checkedInAt: autoCheckIn ? now : null,
      triageAt: null,
      consultedAt: null,
      dispensedAt: null,
      paidAt: null,
      history,
    };

    this.#encounters.set(encounterId, record);
    return this.#cloneEncounter(record);
  }

  #assertTransition(enc, nextState) {
    const allowed = ALLOWED_TRANSITIONS[enc.status] ?? [];
    if (!allowed.includes(nextState)) {
      const err = new Error(`Transisi status tidak sah: ${enc.status} -> ${nextState}`);
      err.statusCode = 422;
      err.code = "INVALID_STATE_TRANSITION";
      throw err;
    }
  }

  rescheduleEncounter(encounterId, { newScheduleId, reason = "Perubahan jadwal pasien", actorId }) {
    const enc = this.#encounters.get(encounterId);
    if (!enc) {
      const err = new Error(`Kunjungan ${encounterId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "ENCOUNTER_NOT_FOUND";
      throw err;
    }
    if (enc.status !== ENCOUNTER_STATES.BOOKED && enc.status !== ENCOUNTER_STATES.CHECKED_IN) {
      const err = new Error(`Kunjungan berstatus ${enc.status} tidak dapat dijadwal ulang`);
      err.statusCode = 422;
      err.code = "RESCHEDULE_NOT_ALLOWED";
      throw err;
    }
    if (!newScheduleId || newScheduleId === enc.scheduleId) {
      const err = new Error("Pilih jadwal dokter atau poliklinik tujuan yang berbeda");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    const targetSchedule = this.#schedules.get(newScheduleId);
    if (!targetSchedule || !targetSchedule.active) {
      const err = new Error(`Jadwal tujuan ${newScheduleId} tidak ditemukan atau tidak aktif`);
      err.statusCode = 404;
      err.code = "SCHEDULE_NOT_FOUND";
      throw err;
    }
    if (targetSchedule.quotaUsed >= targetSchedule.quotaMax) {
      const err = new Error(`Kuota ${targetSchedule.doctorName} (${targetSchedule.session}) sudah penuh`);
      err.statusCode = 409;
      err.code = "QUOTA_EXCEEDED";
      throw err;
    }

    // Atomic quota transfer
    const oldSchedule = this.#schedules.get(enc.scheduleId);
    if (oldSchedule && oldSchedule.quotaUsed > 0) oldSchedule.quotaUsed -= 1;
    targetSchedule.quotaUsed += 1;

    const newClinic = this.#clinics.get(targetSchedule.clinicId);
    this.#queueSeq += 1;
    const queuePrefix = CLINIC_QUEUE_PREFIX[targetSchedule.clinicId] || "A";
    const oldQueue = enc.queueNumber;
    const oldClinicName = enc.clinicName;

    enc.scheduleId = targetSchedule.scheduleId;
    enc.clinicId = targetSchedule.clinicId;
    enc.clinicName = targetSchedule.clinicName;
    enc.doctorId = targetSchedule.doctorId;
    enc.doctorName = targetSchedule.doctorName;
    enc.consultationFeeIdr = newClinic?.consultationFeeIdr ?? enc.consultationFeeIdr;
    enc.queueNumber = `${queuePrefix}-${String(this.#queueSeq).padStart(3, "0")}`;
    enc.ticketCode = makeTicketCode(enc.queueNumber, enc.patientId);
    const now = new Date().toISOString();
    enc.rescheduledAt = now;
    enc.history.push({
      state: "RESCHEDULED",
      at: now,
      by: actorId,
      note: `${oldClinicName} (${oldQueue}) -> ${enc.clinicName} (${enc.queueNumber}): ${String(reason || "").trim()}`,
    });
    return this.#cloneEncounter(enc);
  }

  lookupEncounterByCode(rawCode) {
    const q = String(rawCode || "").trim().toUpperCase();
    if (!q) return null;
    const normalizedQ = q.replace(/^FV-/, "");
    const all = Array.from(this.#encounters.values());
    const exact = all.find((e) => {
      const tc = (e.ticketCode || makeTicketCode(e.queueNumber, e.patientId)).toUpperCase();
      return (
        tc === normalizedQ ||
        tc === q ||
        e.encounterId.toUpperCase() === q ||
        e.queueNumber.toUpperCase() === q ||
        e.queueNumber.replace(/[^A-Z0-9]/gi, "").toUpperCase() === normalizedQ
      );
    });
    if (exact) return this.#cloneEncounter(exact);
    // Fallback: latest active encounter for matching patientId (No. RM)
    const byPatient = all
      .filter((e) => e.patientId.toUpperCase() === q && e.status !== ENCOUNTER_STATES.CANCELLED && e.status !== ENCOUNTER_STATES.NO_SHOW)
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
    return byPatient ? this.#cloneEncounter(byPatient) : null;
  }

  checkInEncounter(encounterId, { sepNumber, actorId }) {
    const enc = this.#encounters.get(encounterId);
    if (!enc) {
      const err = new Error(`Kunjungan ${encounterId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "ENCOUNTER_NOT_FOUND";
      throw err;
    }
    this.#assertTransition(enc, ENCOUNTER_STATES.CHECKED_IN);
    if (enc.payerType === "BPJS" && sepNumber) {
      enc.sepNumber = String(sepNumber).trim();
    }
    const now = new Date().toISOString();
    enc.status = ENCOUNTER_STATES.CHECKED_IN;
    enc.checkedInAt = now;
    enc.history.push({ state: ENCOUNTER_STATES.CHECKED_IN, at: now, by: actorId });
    return this.#cloneEncounter(enc);
  }

  cancelEncounter(encounterId, { reason = "Dibatalkan", noShow = false, actorId }) {
    const enc = this.#encounters.get(encounterId);
    if (!enc) {
      const err = new Error(`Kunjungan ${encounterId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "ENCOUNTER_NOT_FOUND";
      throw err;
    }
    const target = noShow ? ENCOUNTER_STATES.NO_SHOW : ENCOUNTER_STATES.CANCELLED;
    this.#assertTransition(enc, target);
    const schedule = this.#schedules.get(enc.scheduleId);
    if (schedule && schedule.quotaUsed > 0) schedule.quotaUsed -= 1;

    const now = new Date().toISOString();
    enc.status = target;
    enc.cancelReason = String(reason);
    enc.history.push({ state: target, at: now, by: actorId, note: reason });
    return this.#cloneEncounter(enc);
  }

  recordTriage(encounterId, payload, { nurseId, nurseName }) {
    const enc = this.#encounters.get(encounterId);
    if (!enc) {
      const err = new Error(`Kunjungan ${encounterId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "ENCOUNTER_NOT_FOUND";
      throw err;
    }
    this.#assertTransition(enc, ENCOUNTER_STATES.TRIAGE_DONE);
    const assessment = evaluateTriageVitals(payload);
    const allergies = Array.isArray(payload.allergies)
      ? payload.allergies.map((a) => String(a).trim()).filter(Boolean)
      : String(payload.allergies || "")
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean);

    // Sync patient master allergies so doctors & pharmacists always see verified allergy flags.
    const patient = this.#patients.get(enc.patientId);
    if (patient && allergies.length > 0) {
      const merged = new Set([...patient.allergies, ...allergies]);
      patient.allergies = Array.from(merged);
    }

    const now = new Date().toISOString();
    enc.triage = {
      nurseId,
      nurseName,
      systolicBp: Number(payload.systolicBp),
      diastolicBp: Number(payload.diastolicBp),
      heartRate: Number(payload.heartRate),
      respiratoryRate: Number(payload.respiratoryRate),
      temperatureC: Number(payload.temperatureC),
      spo2Pct: Number(payload.spo2Pct),
      weightKg: Number(payload.weightKg || 0) || null,
      heightCm: Number(payload.heightCm || 0) || null,
      painScale: Number(payload.painScale || 0),
      fallRisk: payload.fallRisk || "RENDAH",
      allergies: patient ? [...patient.allergies] : allergies,
      nursingNotes: String(payload.nursingNotes || "").trim(),
      assessment,
      recordedAt: now,
    };
    if (payload.chiefComplaint) {
      enc.chiefComplaint = String(payload.chiefComplaint).trim();
    }
    enc.status = ENCOUNTER_STATES.TRIAGE_DONE;
    enc.triageAt = now;
    enc.history.push({ state: ENCOUNTER_STATES.TRIAGE_DONE, at: now, by: nurseId });
    return this.#cloneEncounter(enc);
  }

  recordConsultation(encounterId, payload, { doctorId, doctorName }) {
    const enc = this.#encounters.get(encounterId);
    if (!enc) {
      const err = new Error(`Kunjungan ${encounterId} tidak ditemukan`);
      err.statusCode = 404;
      err.code = "ENCOUNTER_NOT_FOUND";
      throw err;
    }
    if (enc.status === ENCOUNTER_STATES.TRIAGE_DONE) {
      this.#assertTransition(enc, ENCOUNTER_STATES.IN_CONSULTATION);
      enc.status = ENCOUNTER_STATES.IN_CONSULTATION;
    } else if (![ENCOUNTER_STATES.IN_CONSULTATION, ENCOUNTER_STATES.NEEDS_CLARIFICATION].includes(enc.status)) {
      const err = new Error(`CPPT/SOAP tidak dapat diubah pada status kunjungan saat ini (${enc.status})`);
      err.statusCode = 422;
      err.code = "TRIAGE_REQUIRED";
      throw err;
    }

    if (!payload.diagnosisCode || !payload.diagnosisName || !payload.subjective) {
      const err = new Error("Keluhan (Subjective), Kode ICD-10, dan Nama Diagnosis wajib diisi");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }

    const labOrders = Array.isArray(payload.labOrders) ? payload.labOrders.filter(Boolean) : [];
    const labFeeIdr = labOrders.length * 65000;
    const odontogram =
      payload.odontogram && typeof payload.odontogram === "object" && !Array.isArray(payload.odontogram)
        ? Object.fromEntries(
            Object.entries(payload.odontogram)
              .filter(([tooth, cond]) => /^[1-4][1-8]$/.test(tooth) && typeof cond === "string" && cond.trim())
              .map(([tooth, cond]) => [tooth, cond.trim().toUpperCase()]),
          )
        : enc.clinicalRecord?.odontogram || null;
    const now = new Date().toISOString();
    enc.clinicalRecord = {
      doctorId,
      doctorName,
      subjective: String(payload.subjective).trim(),
      objective: String(payload.objective || "").trim(),
      assessment: String(payload.assessment || payload.diagnosisName).trim(),
      plan: String(payload.plan || "").trim(),
      diagnosisCode: String(payload.diagnosisCode).trim().toUpperCase(),
      diagnosisName: String(payload.diagnosisName).trim(),
      labOrders,
      labFeeIdr,
      odontogram,
      followUpDate: payload.followUpDate || null,
      sickLeaveDays: Number(payload.sickLeaveDays || 0),
      completeWithoutRx: Boolean(payload.completeWithoutRx),
      recordedAt: now,
    };
    enc.consultedAt = now;
    enc.history.push({ state: ENCOUNTER_STATES.IN_CONSULTATION, at: now, by: doctorId });
    if (payload.completeWithoutRx) {
      enc.status = ENCOUNTER_STATES.READY_FOR_PAYMENT;
      enc.history.push({
        state: ENCOUNTER_STATES.READY_FOR_PAYMENT,
        at: now,
        by: doctorId,
        note: "Selesai konsultasi tanpa resep obat (siap pembayaran kasir)",
      });
    }
    return this.#cloneEncounter(enc);
  }

  transitionBySystem(encounterId, nextState, { actorId, prescriptionId, note } = {}) {
    const enc = this.#encounters.get(encounterId);
    if (!enc) return null;
    if (enc.status === nextState) return this.#cloneEncounter(enc);
    const allowed = ALLOWED_TRANSITIONS[enc.status] ?? [];
    if (!allowed.includes(nextState)) return this.#cloneEncounter(enc);
    const now = new Date().toISOString();
    enc.status = nextState;
    if (prescriptionId && !enc.prescriptionIds.includes(prescriptionId)) {
      enc.prescriptionIds.push(prescriptionId);
    }
    if (nextState === ENCOUNTER_STATES.DISPENSED) enc.dispensedAt = now;
    if (nextState === ENCOUNTER_STATES.PAID) enc.paidAt = now;
    enc.history.push({ state: nextState, at: now, by: actorId || "SYSTEM", note });
    return this.#cloneEncounter(enc);
  }

  findById(encounterId) {
    const enc = this.#encounters.get(encounterId);
    return enc ? this.#cloneEncounter(enc) : null;
  }

  listEncounters({ clinicId, patientId, patientIds, statuses, includeClinical = true } = {}) {
    let rows = Array.from(this.#encounters.values());
    if (clinicId) rows = rows.filter((e) => e.clinicId === clinicId);
    if (Array.isArray(patientIds) && patientIds.length > 0) {
      const set = new Set(patientIds);
      rows = rows.filter((e) => set.has(e.patientId));
    } else if (patientId) {
      rows = rows.filter((e) => e.patientId === patientId);
    }
    if (Array.isArray(statuses) && statuses.length > 0) {
      rows = rows.filter((e) => statuses.includes(e.status));
    }
    return rows.map((e) => {
      const cloned = this.#cloneEncounter(e);
      if (!includeClinical) {
        // Privacy enforcement (Permenkes 24/2022): Receptionists/Cashiers cannot read clinical SOAP/triage notes.
        cloned.triage = cloned.triage ? { acuityLevel: cloned.triage.assessment.acuityLevel, recordedAt: cloned.triage.recordedAt } : null;
        cloned.clinicalRecord = null;
      }
      return cloned;
    });
  }

  /**
   * Public Waiting-Room Queue Board (masks full patient names to protect medical privacy).
   */
  getPublicQueueDisplay() {
    const activeStates = new Set([
      ENCOUNTER_STATES.CHECKED_IN,
      ENCOUNTER_STATES.TRIAGE_DONE,
      ENCOUNTER_STATES.IN_CONSULTATION,
      ENCOUNTER_STATES.PHARMACY_REVIEW,
      ENCOUNTER_STATES.DISPENSED,
    ]);
    return Array.from(this.#encounters.values())
      .filter((e) => activeStates.has(e.status))
      .map((e) => ({
        queueNumber: e.queueNumber,
        maskedName: maskPatientName(e.patientName),
        clinicName: e.clinicName,
        doctorName: e.doctorName,
        status: e.status,
        priority: e.triage?.assessment?.acuityLevel ?? "HIJAU_NORMAL",
      }));
  }

  #cloneEncounter(enc) {
    return structuredClone(enc);
  }

  exportSnapshot() {
    return {
      queueSeq: this.#queueSeq,
      patients: Array.from(this.#patients.values()).map((v) => structuredClone(v)),
      clinics: Array.from(this.#clinics.values()).map((v) => structuredClone(v)),
      schedules: Array.from(this.#schedules.values()).map((v) => structuredClone(v)),
      encounters: Array.from(this.#encounters.values()).map((v) => structuredClone(v)),
      inpatientBeds: this.#inpatientBeds.map((v) => structuredClone(v)),
      igdCases: this.#igdCases.map((v) => structuredClone(v)),
      diagnosticOrders: this.#diagnosticOrders.map((v) => structuredClone(v)),
      surgeryCases: this.#surgeryCases.map((v) => structuredClone(v)),
    };
  }

  importSnapshot(snap) {
    if (!snap || !Array.isArray(snap.patients) || !Array.isArray(snap.encounters)) return;
    this.#patients = new Map(snap.patients.map((v) => [v.patientId, structuredClone(v)]));
    if (Array.isArray(snap.clinics)) this.#clinics = new Map(snap.clinics.map((v) => [v.clinicId, structuredClone(v)]));
    if (Array.isArray(snap.schedules)) this.#schedules = new Map(snap.schedules.map((v) => [v.scheduleId, structuredClone(v)]));
    this.#encounters = new Map(snap.encounters.map((v) => [v.encounterId, structuredClone(v)]));
    if (Array.isArray(snap.inpatientBeds)) this.#inpatientBeds = snap.inpatientBeds.map((v) => structuredClone(v));
    if (Array.isArray(snap.igdCases)) this.#igdCases = snap.igdCases.map((v) => structuredClone(v));
    if (Array.isArray(snap.diagnosticOrders)) this.#diagnosticOrders = snap.diagnosticOrders.map((v) => structuredClone(v));
    if (Array.isArray(snap.surgeryCases)) this.#surgeryCases = snap.surgeryCases.map((v) => structuredClone(v));
    if (Number.isFinite(Number(snap.queueSeq))) this.#queueSeq = Number(snap.queueSeq);
  }
}
