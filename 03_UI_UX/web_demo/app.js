/* ==========================================================================
   FONS VITAE FOUNDATION · MULTI-PLATFORM LUXURY BENTO HOSPITAL PORTAL
   Unified Server-Resolved Auth + Ephemeral SSE + 7 Role Workspaces + 12-Poli
   + Linked Family Profiles + Dynamic QRIS + 32-Tooth Odontogram + IBS WHO
   ========================================================================== */
import { roleLabel, tabLabel, translate } from "./modules/i18n.js";
import {
  brandedQrSvg as renderBrandedQrSvg,
  downloadTicketIcs as downloadTicketIcsFile,
  formatTicketVisitMeta as buildTicketVisitMeta,
  guillocheOverlaySvg,
  renderTactileTicketHtml as buildTactileTicketHtml,
} from "./modules/qr-ticket.js";
import { cycleToothCondition, renderOdontogramHtml } from "./modules/odontogram.js";
import { buildAppleHealthChartSvg as buildLabTrendSvg, buildLuminousDonutSvg } from "./modules/clinical-charts.js";

const API_BASE = window.location.protocol === "file:" ? "http://127.0.0.1:3000" : "";

function roleLabelFor(role) {
  return roleLabel(state.lang, role);
}

function tabLabelFor(tab, short = false) {
  return tabLabel(state.lang, tab, short);
}

function t(key) {
  return translate(state.lang, key);
}

function brandedQrSvg(codeText, opts = {}) {
  return renderBrandedQrSvg(codeText, opts, esc);
}

function formatTicketVisitMeta(enc) {
  return buildTicketVisitMeta(enc, {
    lang: state.lang,
    clinics: HOSPITAL_CLINICS,
    schedules: state.cache.schedules,
  });
}

function renderTactileTicketHtml(enc, fam) {
  return buildTactileTicketHtml(enc, fam, {
    lang: state.lang,
    clinics: HOSPITAL_CLINICS,
    schedules: state.cache.schedules,
    esc,
    getInitials,
  });
}

function downloadTicketIcs(enc) {
  downloadTicketIcsFile(enc, formatTicketVisitMeta(enc), { lang: state.lang, showToast });
}

function buildAppleHealthChartSvg(lab) {
  return buildLabTrendSvg(lab, { labHorizon: state.labHorizon, esc });
}

const FAMILY_META_DEFAULTS = {
  "RM-2026-00412": { relationEn: "Primary", ageLabel: "36 thn", bp: "122/78", spo2: 98, temp: 36.7, nextClinic: "Kontrol Poli Penyakit Dalam" },
  "RM-2026-00416": { relationEn: "Child (8y)", ageLabel: "8 thn · 24 kg", bp: "98/64", spo2: 99, temp: 36.6, nextCheckup: "18 Des 2026", nextClinic: "Imunisasi & Tumbuh Kembang Anak" },
  "RM-2026-00417": { relationEn: "Parent (66y)", ageLabel: "66 thn · 68 kg", bp: "136/84", spo2: 97, temp: 36.5, nextCheckup: "12 Des 2026", nextClinic: "Kontrol Poli Jantung & Hipertensi" },
};

// Complete 12-Poliklinik High-End Hospital Catalog (Synced 1-to-1 with backend clinics & schedules)
const HOSPITAL_CLINICS = [
  {
    id: "POLI-DALAM",
    name: "Poli Penyakit Dalam",
    category: "Jantung & Dalam",
    doctor: "dr. Hendra Kusuma, Sp.PD",
    session: "Pagi (08:00 - 12:00)",
    status: "LIVE",
    quota: 23,
    fee: 75000,
    room: "Lantai 2 · Ruang 201",
    desc: "Penanganan metabolik, hipertensi, diabetes, infeksi, dan penyakit organ dalam.",
  },
  {
    id: "POLI-GIGI",
    name: "Poli Gigi & Mulut",
    category: "Umum & Gigi",
    doctor: "drg. Nadia Larasati, Sp.KG",
    session: "Pagi (08:30 - 13:00)",
    status: "LIVE",
    quota: 9,
    fee: 95000,
    room: "Lantai 2 · Ruang 204",
    desc: "Konservasi gigi, ortodonti, odontogram digital, bedah mulut, dan scaling.",
  },
  {
    id: "POLI-UMUM",
    name: "Poli Umum & Preventif",
    category: "Umum & Gigi",
    doctor: "dr. Dimas Mahendra",
    session: "Pagi & Sore (07:30 - 20:00)",
    status: "LIVE",
    quota: 22,
    fee: 45000,
    room: "Lantai 1 · Ruang 102",
    desc: "Konsultasi umum, medical check-up, surat keterangan sehat, dan vaksinasi dewasa.",
  },
  {
    id: "POLI-JANTUNG",
    name: "Poli Jantung & Pembuluh Darah",
    category: "Jantung & Dalam",
    doctor: "dr. Bima Pramudya, Sp.JP(K)",
    session: "Pagi (09:00 - 13:00)",
    status: "LIVE",
    quota: 6,
    fee: 165000,
    room: "Lantai 3 · Cardiac Wing",
    desc: "EKG 12-lead, ekokardiografi, treadmill test, dan manajemen hipertensi.",
  },
  {
    id: "POLI-ANAK",
    name: "Poli Anak & Tumbuh Kembang",
    category: "Ibu & Anak",
    doctor: "dr. Nadia Prameswari, Sp.A",
    session: "Pagi (08:30 - 12:30)",
    status: "LIVE",
    quota: 19,
    fee: 70000,
    room: "Lantai 2 · Sayap Anak",
    desc: "Pemeriksaan kesehatan anak, pemantauan grafik tumbuh kembang, dan imunisasi.",
  },
  {
    id: "POLI-OBGYN",
    name: "Poli Kebidanan & Kandungan",
    category: "Ibu & Anak",
    doctor: "dr. Amalia Hasanah, Sp.OG",
    session: "Sore (14:00 - 18:00)",
    status: "UPCOMING",
    quota: 10,
    fee: 135000,
    room: "Lantai 2 · Sayap Ibu",
    desc: "Antenatal care, USG 4D, konsultasi laktasi, dan program fertilitas.",
  },
  {
    id: "POLI-SARAF",
    name: "Poli Saraf (Neurologi)",
    category: "Bedah & Saraf",
    doctor: "dr. Reza Wicaksono, Sp.N",
    session: "Pagi (09:00 - 13:00)",
    status: "LIVE",
    quota: 8,
    fee: 145000,
    room: "Lantai 3 · Ruang 305",
    desc: "Nyeri kepala, vertigo, pemulihan pascastroke, dan evaluasi elektromiografi.",
  },
  {
    id: "POLI-MATA",
    name: "Poli Mata",
    category: "Umum & Gigi",
    doctor: "dr. Kartika Dewi, Sp.M",
    session: "Pagi (08:30 - 12:30)",
    status: "LIVE",
    quota: 12,
    fee: 120000,
    room: "Lantai 2 · Ruang 209",
    desc: "Refraksi mata, skrining katarak, glaukoma, dan evaluasi retina.",
  },
  {
    id: "POLI-THT",
    name: "Poli THT-KL",
    category: "Umum & Gigi",
    doctor: "dr. Farhan Hakim, Sp.THT-KL",
    session: "Sore (13:30 - 17:00)",
    status: "UPCOMING",
    quota: 15,
    fee: 115000,
    room: "Lantai 2 · Ruang 211",
    desc: "Endoskopi THT, audiometri, gangguan sinus, dan alergi saluran napas atas.",
  },
  {
    id: "POLI-KULIT",
    name: "Poli Kulit & Estetika Klinis",
    category: "Umum & Gigi",
    doctor: "dr. Salsabila N., Sp.DVE",
    session: "Sore (14:00 - 18:00)",
    status: "UPCOMING",
    quota: 13,
    fee: 130000,
    room: "Lantai 3 · Ruang 308",
    desc: "Dermatologi medis, alergi kulit, eksim, serta terapi regeneratif klinis.",
  },
  {
    id: "POLI-BEDAH",
    name: "Poli Bedah Umum",
    category: "Bedah & Saraf",
    doctor: "dr. Agung Santoso, Sp.B",
    session: "Pagi (09:00 - 12:00)",
    status: "LIVE",
    quota: 7,
    fee: 150000,
    room: "Lantai 3 · Ruang 312",
    desc: "Konsultasi pra-operasi, perawatan luka pascabedah, dan bedah minor.",
  },
  {
    id: "POLI-ORTO",
    name: "Poli Ortopedi & Cedera Olahraga",
    category: "Bedah & Saraf",
    doctor: "dr. Kevin Pratama, Sp.OT",
    session: "Sore (15:00 - 19:00)",
    status: "UPCOMING",
    quota: 9,
    fee: 155000,
    room: "Lantai 3 · Ruang 315",
    desc: "Nyeri sendi, tulang belakang, cedera ligamen, dan rehabilitasi gerak.",
  },
];

// Baseline Longitudinal Patient Medical Report Data (Apple Health Clinical Records Schema)
const PATIENT_LAB_HISTORY = [
  {
    id: "LAB-2026-083",
    shortName: "Kolesterol",
    date: "28 Nov 2026",
    name: "Kolesterol Total",
    plainDesc: "Total lemak kolesterol dalam darah. Target optimal berada di bawah 200 mg/dL.",
    insight: "Turun 16 mg/dL dalam 4 bulan terakhir dan semakin mendekati rentang optimal.",
    value: 208,
    unit: "mg/dL",
    refLabel: "Optimal < 200 mg/dL",
    min: 140,
    max: 245,
    normLow: 140,
    normHigh: 200,
    status: "WATCH",
    points: [
      { label: "Jan", val: 238 },
      { label: "Apr", val: 231 },
      { label: "Agu", val: 224 },
      { label: "Sep", val: 219 },
      { label: "Okt", val: 212 },
      { label: "Nov", val: 208 },
    ],
  },
  {
    id: "LAB-2026-081",
    shortName: "Gula Darah",
    date: "28 Nov 2026",
    name: "Gula Darah Puasa",
    plainDesc: "Kadar glukosa darah setelah berpuasa 8 jam untuk memantau risiko diabetes.",
    insight: "Stabil di dalam rentang normal selama 4 kali pemeriksaan berturut-turut.",
    value: 92,
    unit: "mg/dL",
    refLabel: "Normal 70 - 99 mg/dL",
    min: 55,
    max: 125,
    normLow: 70,
    normHigh: 99,
    status: "NORMAL",
    points: [
      { label: "Jan", val: 104 },
      { label: "Apr", val: 101 },
      { label: "Agu", val: 98 },
      { label: "Sep", val: 95 },
      { label: "Okt", val: 94 },
      { label: "Nov", val: 92 },
    ],
  },
  {
    id: "LAB-2026-082",
    shortName: "Hemoglobin",
    date: "28 Nov 2026",
    name: "Hemoglobin (Hb)",
    plainDesc: "Protein pada sel darah merah yang bertugas mengalirkan oksigen ke seluruh tubuh.",
    insight: "Berada tepat di tengah rentang sehat (13,5 - 17,5 g/dL) tanpa indikasi anemia.",
    value: 14.4,
    unit: "g/dL",
    refLabel: "Normal 13.5 - 17.5 g/dL",
    min: 11.5,
    max: 19,
    normLow: 13.5,
    normHigh: 17.5,
    status: "NORMAL",
    points: [
      { label: "Jan", val: 13.7 },
      { label: "Apr", val: 13.9 },
      { label: "Agu", val: 14.1 },
      { label: "Sep", val: 14.2 },
      { label: "Okt", val: 14.3 },
      { label: "Nov", val: 14.4 },
    ],
  },
  {
    id: "LAB-2026-084",
    shortName: "Asam Urat",
    date: "14 Okt 2026",
    name: "Asam Urat Darah",
    plainDesc: "Kadar asam urat darah untuk menjaga kesehatan sendi dan fungsi ginjal.",
    insight: "Menurun bertahap dari 6,4 menjadi 5,8 mg/dL dan berada dalam batas aman.",
    value: 5.8,
    unit: "mg/dL",
    refLabel: "Normal 3.4 - 7.0 mg/dL",
    min: 2.5,
    max: 8.5,
    normLow: 3.4,
    normHigh: 7.0,
    status: "NORMAL",
    points: [
      { label: "Jan", val: 6.9 },
      { label: "Apr", val: 6.6 },
      { label: "Jul", val: 6.4 },
      { label: "Agu", val: 6.2 },
      { label: "Sep", val: 6.0 },
      { label: "Okt", val: 5.8 },
    ],
  },
];

const PATIENT_PREVENTIVE_CHECKUPS = [
  {
    id: "CHK-1",
    month: "DES",
    day: "07",
    title: "Kontrol Poli Penyakit Dalam",
    clinicId: "POLI-DALAM",
    doctor: "dr. Hendra Kusuma, Sp.PD · 09:00",
    note: "Evaluasi kolesterol dan hasil pemeriksaan rutin.",
  },
  {
    id: "CHK-2",
    month: "DES",
    day: "18",
    title: "Cek Gigi & Scaling 6 Bulanan",
    clinicId: "POLI-GIGI",
    doctor: "drg. Nadia Larasati, Sp.KG",
    note: "Perawatan preventif berkala gusi dan gigi.",
  },
  {
    id: "CHK-3",
    month: "JAN",
    day: "15",
    title: "Medical Check-Up Tahunan",
    clinicId: "POLI-UMUM",
    doctor: "dr. Dimas Mahendra",
    note: "Panel darah lengkap, fungsi hati, ginjal, dan EKG.",
  },
];

const ICONS = {
  home: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`,
  grid: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`,
  fileHeart: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M12 18s-3.5-2.1-3.5-4.3A2 2 0 0 1 12 12.6a2 2 0 0 1 3.5 1.1C15.5 15.9 12 18 12 18Z"/></svg>`,
  calendar: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  pulse: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
  stethoscope: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3v6a4 4 0 0 0 8 0V3M8 13v3a5 5 0 0 0 10 0v-2"/><circle cx="18" cy="12" r="2"/></svg>`,
  pill: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
  alert: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>`,
  box: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m21 8-9-5-9 5v8l9 5 9-5V8Z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/></svg>`,
  users: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>`,
  receipt: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2H4Z"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>`,
  shield: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`,
  chart: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/></svg>`,
  pin: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.8a2 2 0 0 1-1.1 1.8l-1.9 1A2 2 0 0 0 5 15.3V17h14v-1.7a2 2 0 0 0-1-1.7l-1.9-1a2 2 0 0 1-1.1-1.8V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.8Z"/></svg>`,
  search: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  check: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  refresh: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg>`,
  printer: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
};

const ROLE_TABS = {
  direktur: [
    { id: "exec", label: "Dashboard Eksekutif", shortLabel: "Eksekutif", icon: "chart" },
    { id: "ops", label: "Rawat Inap & IGD", shortLabel: "Inap & IGD", icon: "pulse" },
  ],
  admin: [
    { id: "users", label: "Akun & Hak Akses", shortLabel: "Akun", icon: "users" },
    { id: "schedules", label: "Master Jadwal Poli", shortLabel: "Jadwal", icon: "calendar" },
    { id: "audit", label: "Audit Trail SHA-256", shortLabel: "Audit", icon: "shield" },
  ],
  resepsionis: [
    { id: "frontdesk", label: "Loket & Antrean", shortLabel: "Loket", icon: "users" },
    { id: "cashier", label: "Kasir & Tagihan", shortLabel: "Kasir", icon: "receipt" },
    { id: "beds", label: "Bed Board Rawat Inap", shortLabel: "Kamar", icon: "grid" },
  ],
  perawat: [
    { id: "triage", label: "Stasiun Triase Poli", shortLabel: "Triase", icon: "pulse" },
    { id: "acute", label: "IGD 24 Jam & Rawat Inap", shortLabel: "IGD & Inap", icon: "alert" },
  ],
  dokter: [
    { id: "consult", label: "Antrean & SOAP", shortLabel: "SOAP", icon: "stethoscope" },
    { id: "erx", label: "E-Resep Multi-Obat", shortLabel: "E-Resep", icon: "pill" },
    { id: "diagnostics", label: "Lab & Radiologi", shortLabel: "Lab/Rad", icon: "fileHeart" },
    { id: "clarify", label: "Inbox Klarifikasi", shortLabel: "Klarifikasi", icon: "alert" },
  ],
  apoteker: [
    { id: "rxqueue", label: "Telaah & Dispense", shortLabel: "Telaah", icon: "pill" },
    { id: "inventory", label: "Inventori Batch", shortLabel: "Inventori", icon: "box" },
  ],
  pasien: [
    { id: "home", label: "Beranda", shortLabel: "Beranda", icon: "home" },
    { id: "services", label: "12 Poliklinik Live", shortLabel: "Poliklinik", icon: "grid" },
    { id: "history", label: "Riwayat Medis", shortLabel: "Medis", icon: "fileHeart" },
    { id: "booking", label: "Reservasi & Tagihan", shortLabel: "Reservasi", icon: "calendar" },
  ],
};

function loadJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

const state = {
  token: null,
  user: null,
  activeTab: null,
  sse: null,
  lang: loadJsonStorage("fv_lang", "id"),
  activeFamilyId: null,
  showOdontogram: false,
  draftOdontogram: {},
  qrisTimer: null,
  pinnedClinics: loadJsonStorage("fv_pinned_clinics", ["POLI-GIGI", "POLI-DALAM", "POLI-UMUM"]),
  takenMeds: loadJsonStorage("fv_taken_meds", ["MED-MORNING-0"]),
  directoryQuery: "",
  directoryCategory: "Semua",
  adminUserQuery: "",
  adminRoleFilter: "ALL",
  auditQuery: "",
  auditBreakGlassOnly: false,
  editingScheduleId: null,
  admitBedId: null,
  showIgdForm: false,
  doctorAllUnits: false,
  patientSelectedEncId: null,
  confirmKey: null,
  queueTimer: null,
  dbPatientQuery: "",
  inventoryQuery: "",
  cashierMethod: "QRIS",
  deskStatusFilter: "ALL",
  deskFormMode: "queue",
  deskNewPatientId: null,
  aptClarifyRxId: null,
  aptConfirmReturnId: null,
  aptPinAttention: false,
  preselectedClinicId: null,
  selectedLabId: "LAB-2026-083",
  labHorizon: "6B",
  cache: {
    executive: null,
    operations: null,
    publicClinics: [],
    users: [],
    schedules: [],
    clinics: [],
    audit: null,
    patients: [],
    encounters: [],
    prescriptions: [],
    inventory: [],
    invoices: [],
  },
  selectedEncounterId: null,
  draftRxItems: [{ drugCode: "DRUG-PARA-500", qty: 10, dosage: "3x1 sesudah makan" }],
  cdssBlockReport: null,
  showDiagForm: false,
  lastDispenseEtiket: [],
  lastFeedback: null,
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtRp(val) {
  return `Rp ${Number(val || 0).toLocaleString("id-ID")}`;
}

function getInitials(fullName) {
  const cleaned = String(fullName || "FV")
    .replace(/\b(drg\.|dr\.|apt\.|ns\.|prof\.|h\.|hj\.)\s*/gi, "")
    .split(",")[0]
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return cleaned.slice(0, 2).toUpperCase() || "FV";
}

function greetingByHour() {
  const h = new Date().getHours();
  if (state.lang === "en") {
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  }
  if (h < 11) return "Selamat Pagi";
  if (h < 15) return "Selamat Siang";
  if (h < 18) return "Selamat Sore";
  return "Selamat Malam";
}

function todayFormatted() {
  return new Date().toLocaleDateString(state.lang === "en" ? "en-US" : "id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function applyLanguageUi() {
  document.documentElement.lang = state.lang === "en" ? "en" : "id";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === state.lang);
    btn.setAttribute("aria-pressed", btn.dataset.lang === state.lang ? "true" : "false");
  });
  if (state.user) {
    const rl = roleLabelFor(state.user.role);
    document.getElementById("sidebarRoleLabel").textContent = rl;
    document.getElementById("mobileRoleLabel").textContent = rl;
    renderWorkspaceHeader();
    renderRoleTabs();
    renderCurrentPanel();
  }
}

function setLanguage(lang) {
  state.lang = lang === "en" ? "en" : "id";
  saveJsonStorage("fv_lang", state.lang);
  applyLanguageUi();
}

function getFamilyProfilesList() {
  if (Array.isArray(state.user?.familyProfiles) && state.user.familyProfiles.length > 0) {
    return state.user.familyProfiles;
  }
  return [
    {
      patientId: state.user?.patientId || "RM-2026-00412",
      fullName: state.user?.fullName || "Ahmad Fauzan",
      relation: "Saya Sendiri",
      payerType: "UMUM",
      allergies: Array.isArray(state.user?.allergies) ? state.user.allergies : [],
    },
  ];
}

function getActiveFamilyProfile() {
  const list = getFamilyProfilesList();
  const found = list.find((f) => f.patientId === state.activeFamilyId) || list[0];
  if (found && !state.activeFamilyId) state.activeFamilyId = found.patientId;
  const meta = FAMILY_META_DEFAULTS[found.patientId] || {};
  const isSelf = found.patientId === state.user?.patientId;
  const triaged = state.cache.encounters.find((e) => e.patientId === found.patientId && Array.isArray(e.triage?.allergies));
  const allergyArr = triaged ? triaged.triage.allergies : found.allergies || [];
  const allergyLabel = allergyArr.length > 0
    ? allergyArr.join(", ")
    : state.lang === "en" ? "None recorded" : "Tidak ada tercatat";
  return {
    ...found,
    id: found.patientId,
    isSelf,
    allergy: allergyLabel,
    ageLabel: meta.ageLabel || (found.weightKg ? `${found.weightKg} kg` : "Dewasa"),
    bp: meta.bp || "120/78",
    spo2: meta.spo2 || 98,
    temp: meta.temp || 36.6,
    nextCheckup: meta.nextCheckup || formatShortFutureDate(5),
    nextClinic: meta.nextClinic || "Kontrol Poliklinik",
    displayName: found.fullName || state.user?.fullName || "Pasien",
    displayRm: found.patientId || state.user?.patientId || "RM-2026-00412",
    displayRelation: state.lang === "en" ? (meta.relationEn || found.relation || "Member") : (found.relation || "Utama"),
  };
}

function defaultFollowUpDate(daysAhead = 7) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function formatShortFutureDate(daysAhead = 5) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toLocaleDateString(state.lang === "en" ? "en-US" : "id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function csvSafeCell(val) {
  const raw = String(val ?? "");
  // Prefix formula-trigger characters to prevent spreadsheet formula injection (OWASP CSV Injection).
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function printDocumentHtml(title, bodyHtml) {
  let sheet = document.getElementById("printSheet");
  if (!sheet) {
    sheet = document.createElement("div");
    sheet.id = "printSheet";
    document.body.appendChild(sheet);
  }
  sheet.innerHTML = `<h2 style="margin:0 0 12px;color:#6B0F22">${esc(title)}</h2>${bodyHtml}`;
  document.body.classList.add("is-printing-sheet");
  const cleanup = () => document.body.classList.remove("is-printing-sheet");
  window.addEventListener("afterprint", cleanup, { once: true });
  window.print();
  setTimeout(cleanup, 400);
}

function statusBadge(status) {
  const map = {
    BOOKED: ["badge-pending", "Terjadwal"],
    CHECKED_IN: ["badge-pending", "Menunggu Triase"],
    TRIAGE_DONE: ["badge-dispensed", "Siap Dokter"],
    IN_CONSULTATION: ["badge-pending", "Diperiksa Dokter"],
    READY_FOR_PAYMENT: ["badge-pending", "Siap Kasir"],
    PHARMACY_REVIEW: ["badge-pending", "Telaah Farmasi"],
    NEEDS_CLARIFICATION: ["badge-danger", "Perlu Klarifikasi"],
    DISPENSED: ["badge-dispensed", "Obat Diserahkan"],
    PAID: ["badge-dispensed", "Lunas"],
    COVERED_BPJS: ["badge-dispensed", "Ditanggung BPJS"],
    UNPAID: ["badge-pending", "Belum Dibayar"],
    PENDING: ["badge-pending", "Menunggu Telaah"],
    REVISED: ["badge-neutral", "Direvisi (Arsip)"],
    RETURNED: ["badge-danger", "Diretur"],
    VOID_RETURNED: ["badge-danger", "Dibatalkan (Retur)"],
    REFUNDED: ["badge-danger", "Dana Dikembalikan"],
    CANCELLED: ["badge-danger", "Dibatalkan"],
    HIJAU_NORMAL: ["badge-dispensed", "Stabil (Hijau)"],
    KUNING_WASPADA: ["badge-pending", "Waspada (Kuning)"],
    MERAH_KRITIS: ["badge-danger", "Kritis (Merah)"],
    LIVE: ["badge-dispensed", "Praktik Sekarang"],
    UPCOMING: ["badge-pending", "Sesi Sore"],
    CHECKUP_SOON: ["badge-pending", "Segera Tiba"],
    NORMAL: ["badge-dispensed", "Normal"],
    WATCH: ["badge-pending", "Perlu Pantau"],
    RECOMMENDED: ["badge-pending", "Disarankan"],
    SCHEDULED: ["badge-neutral", "Terencana"],
  };
  const [cls, text] = map[status] || ["badge-neutral", status];
  return `<span class="badge ${cls}">${esc(text)}</span>`;
}

async function api(path, { method = "GET", body, headers = {} } = {}) {
  const reqHeaders = { Accept: "application/json", ...headers };
  if (state.token) reqHeaders.Authorization = `Bearer ${state.token}`;
  if (body !== undefined) reqHeaders["Content-Type"] = "application/json";
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(json.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = json.error;
    err.details = json.details;
    throw err;
  }
  return json;
}

function showToast(title, message) {
  const tray = document.getElementById("toastTray");
  const item = document.createElement("div");
  item.className = "toast-item";
  item.innerHTML = `<strong>${esc(title)}</strong><span>${esc(message)}</span>`;
  tray.appendChild(item);
  setTimeout(() => item.remove(), 5200);
}

function setBanner(ok, message, nextStep = "") {
  state.lastFeedback = { ok, message, nextStep };
  renderCurrentPanel();
}

function setScreenMode(mode) {
  document.getElementById("authView").hidden = mode !== "auth";
  document.getElementById("guestDirectoryView").hidden = mode !== "guest";
  document.getElementById("appWorkspace").hidden = mode !== "workspace";
  document.getElementById("queueDisplayView").hidden = mode !== "queue";

  document.body.classList.toggle("is-auth", mode === "auth");
  document.body.classList.toggle("is-workspace", mode === "workspace");

  const guestBtn = document.getElementById("guestDirBtn");
  const queueBtn = document.getElementById("queueBoardBtn");
  if (guestBtn) guestBtn.classList.toggle("is-active", mode === "guest");
  if (queueBtn) queueBtn.classList.toggle("is-active", mode === "queue");

  if (mode !== "queue" && state.queueTimer) {
    clearInterval(state.queueTimer);
    state.queueTimer = null;
  }
  const mobileBar = document.getElementById("mobileTabBar");
  if (mode !== "workspace") {
    mobileBar.hidden = true;
    document.body.classList.remove("has-mobile-tabs");
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function togglePinClinic(clinicId) {
  const idx = state.pinnedClinics.indexOf(clinicId);
  const clinic = HOSPITAL_CLINICS.find((c) => c.id === clinicId);
  if (idx >= 0) {
    state.pinnedClinics.splice(idx, 1);
    showToast("Sematkan Dilepas", `${clinic?.name || clinicId} dihapus dari Layanan Tersemat.`);
  } else {
    state.pinnedClinics.unshift(clinicId);
    showToast("Layanan Disematkan", `${clinic?.name || clinicId} kini tampil teratas di Beranda Anda.`);
  }
  saveJsonStorage("fv_pinned_clinics", state.pinnedClinics);
}

function getMergedClinics() {
  const baseList = state.cache.publicClinics.length > 0 ? state.cache.publicClinics : HOSPITAL_CLINICS;
  return baseList.map((c) => {
    const liveSched = state.cache.schedules.find(
      (s) => s.clinicId === c.id || (s.clinicName || "").toLowerCase().includes(c.name.replace("Poli ", "").toLowerCase()),
    );
    if (!liveSched) return c;
    return {
      ...c,
      doctor: liveSched.doctorName || c.doctor,
      session: liveSched.session || c.session,
      quota: liveSched.quotaRemaining ?? c.quota,
      scheduleId: liveSched.scheduleId,
    };
  });
}

async function connectSse() {
  if (state.sse) state.sse.close();
  if (!state.token) return;
  try {
    // Obtain single-use 30s SSE ticket so long-lived Bearer JWT never appears in URLs or server logs.
    const ticketRes = await api("/api/events/ticket", { method: "POST" });
    const ticket = ticketRes?.data?.ticket;
    if (!ticket) return;
    const es = new EventSource(`${API_BASE}/api/events/stream?ticket=${encodeURIComponent(ticket)}`);
    const handleEvent = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        showToast(data.title || ev.type, data.message || "");
        refreshRoleData().then(() => {
          renderRoleTabs();
          renderCurrentPanel();
        });
      } catch {}
    };
    [
      "ENCOUNTER_BOOKED",
      "ENCOUNTER_CHECKED_IN",
      "ENCOUNTER_RESCHEDULED",
      "ENCOUNTER_CANCELLED",
      "ENCOUNTER_BILLABLE",
      "TRIAGE_DONE",
      "CONSULTATION_SAVED",
      "PRESCRIPTION_CREATED",
      "PHARMACY_CLARIFICATION",
      "PRESCRIPTION_REVISED",
      "PRESCRIPTION_DISPENSED",
      "PRESCRIPTION_RETURNED",
      "INVOICE_PAID",
      "HOSPITAL_OPS_UPDATED",
    ].forEach((name) => es.addEventListener(name, handleEvent));
    state.sse = es;
  } catch {}
}

async function refreshRoleData() {
  if (!state.user) return;
  const role = state.user.role;
  const tasks = [];
  if (role === "direktur") {
    tasks.push(api("/api/reports/executive").then((r) => (state.cache.executive = r.data)));
    tasks.push(api("/api/hospital/operations").then((r) => (state.cache.operations = r.data)));
  } else if (role === "admin") {
    tasks.push(api("/api/admin/users").then((r) => (state.cache.users = r.data)));
    tasks.push(api("/api/schedules").then((r) => (state.cache.schedules = r.data)));
    tasks.push(api("/api/clinics").then((r) => (state.cache.clinics = r.data)));
    tasks.push(api("/api/audit-logs?limit=50").then((r) => (state.cache.audit = r)));
  } else if (role === "resepsionis") {
    tasks.push(api("/api/patients").then((r) => (state.cache.patients = r.data)));
    tasks.push(api("/api/schedules").then((r) => (state.cache.schedules = r.data)));
    tasks.push(api("/api/encounters").then((r) => (state.cache.encounters = r.data)));
    tasks.push(api("/api/billing/invoices").then((r) => (state.cache.invoices = r.data)));
    tasks.push(api("/api/hospital/operations").then((r) => (state.cache.operations = r.data)));
  } else if (role === "perawat") {
    tasks.push(api("/api/encounters").then((r) => (state.cache.encounters = r.data)));
    tasks.push(api("/api/hospital/operations").then((r) => (state.cache.operations = r.data)));
  } else if (role === "dokter") {
    const encUrl = state.doctorAllUnits ? "/api/encounters?allUnits=true" : "/api/encounters";
    tasks.push(api(encUrl).then((r) => (state.cache.encounters = r.data)));
    tasks.push(api("/api/inventory").then((r) => (state.cache.inventory = r.data)));
    tasks.push(api("/api/prescriptions").then((r) => (state.cache.prescriptions = r.data)));
    tasks.push(api("/api/hospital/operations").then((r) => (state.cache.operations = r.data)));
  } else if (role === "apoteker") {
    tasks.push(api("/api/prescriptions").then((r) => (state.cache.prescriptions = r.data)));
    tasks.push(api("/api/inventory").then((r) => (state.cache.inventory = r.data)));
  } else if (role === "pasien") {
    const activePid = state.activeFamilyId || state.user.patientId;
    const qs = activePid ? `?patientId=${encodeURIComponent(activePid)}` : "";
    tasks.push(api("/api/schedules").then((r) => (state.cache.schedules = r.data)));
    tasks.push(api(`/api/encounters${qs}`).then((r) => (state.cache.encounters = r.data)));
    tasks.push(api(`/api/prescriptions${qs}`).then((r) => (state.cache.prescriptions = r.data)));
    tasks.push(api(`/api/billing/invoices${qs}`).then((r) => (state.cache.invoices = r.data)));
  }
  await Promise.allSettled(tasks);
}

function tabCounter(tabId) {
  if (!state.user) return "";
  const r = state.user.role;
  if (r === "dokter" && tabId === "consult") {
    const n = state.cache.encounters.filter((e) =>
      ["TRIAGE_DONE", "IN_CONSULTATION", "NEEDS_CLARIFICATION"].includes(e.status),
    ).length;
    return n > 0 ? String(n) : "";
  }
  if (r === "dokter" && tabId === "clarify") {
    const n = state.cache.prescriptions.filter((p) => p.status === "NEEDS_CLARIFICATION").length;
    return n > 0 ? String(n) : "";
  }
  if (r === "apoteker" && tabId === "rxqueue") {
    const n = state.cache.prescriptions.filter((p) => p.status === "PENDING").length;
    return n > 0 ? String(n) : "";
  }
  if (r === "resepsionis" && tabId === "frontdesk") {
    const n = state.cache.encounters.filter((e) => e.status === "BOOKED").length;
    return n > 0 ? String(n) : "";
  }
  if (r === "resepsionis" && tabId === "cashier") {
    const n = state.cache.invoices.filter((i) => i.status === "UNPAID").length;
    return n > 0 ? String(n) : "";
  }
  if (r === "perawat" && tabId === "triage") {
    const n = state.cache.encounters.filter((e) => e.status === "CHECKED_IN").length;
    return n > 0 ? String(n) : "";
  }
  if (r === "pasien" && tabId === "home") {
    return state.pinnedClinics.length > 0 ? String(state.pinnedClinics.length) : "";
  }
  return "";
}

function enterAuthenticatedView() {
  setScreenMode("workspace");
  const roleLabel = roleLabelFor(state.user.role);
  document.getElementById("sidebarRoleLabel").textContent = roleLabel;
  document.getElementById("mobileRoleLabel").textContent = roleLabel;

  document.getElementById("sidebarUserCard").innerHTML = `
    <div class="avatar-mono">${esc(getInitials(state.user.fullName))}</div>
    <div class="sidebar-user-meta">
      <strong>${esc(state.user.fullName)}</strong>
      <span>${esc(state.user.unitName)}</span>
    </div>
  `;

  renderWorkspaceHeader();

  const tabs = ROLE_TABS[state.user.role] || [];
  if (state.user.role === "pasien" && state.preselectedClinicId) {
    state.activeTab = "booking";
  } else {
    state.activeTab = tabs[0]?.id || null;
  }
  renderRoleTabs();
  renderCurrentPanel();
}

function renderWorkspaceHeader() {
  if (!state.user) return;
  const header = document.getElementById("workspaceHeader");
  const subText =
    state.user.role === "pasien"
      ? t("patient_sub")
      : `${esc(t("staff_id"))}: <span class="mono">${esc(state.user.nip || state.user.userId)}</span>`;
  header.innerHTML = `
    <div>
      <p class="greeting-eyebrow">${esc(todayFormatted())} · ${esc(state.user.unitName)}</p>
      <h1 class="greeting-title">${greetingByHour()}, ${esc(state.user.fullName)}</h1>
      <p class="greeting-sub ${state.user.role === "pasien" ? "is-patient-sub" : ""}">${subText}</p>
    </div>
    <div class="header-right-actions">
      ${state.user.role === "pasien" ? `
        <button type="button" id="wsEmergencyBtn" class="btn-emergency-pill">
          ${ICONS.pulse}
          <span>${esc(t("nav_er"))}</span>
        </button>
      ` : ""}
      <div class="lang-switch" role="group" aria-label="Pilih Bahasa">
        <button type="button" class="lang-btn ${state.lang === "id" ? "is-active" : ""}" data-lang="id">ID</button>
        <button type="button" class="lang-btn ${state.lang === "en" ? "is-active" : ""}" data-lang="en">EN</button>
      </div>
      <button type="button" id="refreshWorkspaceBtn" class="btn-utility" aria-label="${esc(t("refresh"))}" title="${esc(t("refresh"))}">
        ${ICONS.refresh}
        <span>${esc(t("refresh"))}</span>
      </button>
    </div>
  `;
  const erBtn = document.getElementById("wsEmergencyBtn");
  if (erBtn) erBtn.onclick = openEmergencyModal;
  header.querySelectorAll(".lang-btn").forEach((b) => {
    b.onclick = () => setLanguage(b.dataset.lang);
  });
  document.getElementById("refreshWorkspaceBtn").onclick = async () => {
    await refreshRoleData();
    renderRoleTabs();
    renderCurrentPanel();
    showToast(t("synced_title"), t("synced_msg"));
  };
}

function renderRoleTabs() {
  const tabs = ROLE_TABS[state.user.role] || [];
  const sidebarList = document.getElementById("sidebarTabList");
  const tabletList = document.getElementById("tabletTabList");
  const mobileBar = document.getElementById("mobileTabBar");

  const bindTabClick = (container) => {
    container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.activeTab = btn.dataset.tab;
        state.lastFeedback = null;
        renderRoleTabs();
        renderCurrentPanel();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });
  };

  sidebarList.innerHTML = tabs
    .map((tab) => {
      const cnt = tabCounter(tab.id);
      return `
        <button type="button" class="nav-item-btn" role="tab"
          aria-selected="${state.activeTab === tab.id ? "true" : "false"}"
          data-tab="${esc(tab.id)}">
          <span class="nav-item-left">${ICONS[tab.icon] || ""}<span>${esc(tabLabelFor(tab))}</span></span>
          ${cnt ? `<span class="nav-count-badge num">${esc(cnt)}</span>` : ""}
        </button>
      `;
    })
    .join("");
  bindTabClick(sidebarList);

  tabletList.innerHTML = tabs
    .map(
      (tab) => `
      <button type="button" class="tablet-pill-btn" role="tab"
        aria-selected="${state.activeTab === tab.id ? "true" : "false"}"
        data-tab="${esc(tab.id)}">
        ${ICONS[tab.icon] || ""}
        <span>${esc(tabLabelFor(tab))}</span>
      </button>`,
    )
    .join("");
  bindTabClick(tabletList);

  if (tabs.length > 1) {
    mobileBar.hidden = false;
    mobileBar.style.setProperty("--tab-count", String(tabs.length));
    document.body.classList.add("has-mobile-tabs");
    mobileBar.innerHTML = tabs
      .map(
        (tab) => `
        <button type="button" class="mobile-tab" role="tab"
          aria-selected="${state.activeTab === tab.id ? "true" : "false"}"
          data-tab="${esc(tab.id)}">
          ${ICONS[tab.icon] || ""}
          <span>${esc(tabLabelFor(tab, true))}</span>
        </button>`,
      )
      .join("");
    bindTabClick(mobileBar);
  } else {
    mobileBar.hidden = true;
    document.body.classList.remove("has-mobile-tabs");
  }
}

function feedbackHtml() {
  if (!state.lastFeedback) return "";
  return `
    <div class="feedback-banner ${state.lastFeedback.ok ? "is-ok" : "is-err"}" role="status" aria-live="polite">
      <div class="feedback-body">
        <p>${esc(state.lastFeedback.message)}</p>
        ${state.lastFeedback.nextStep ? `<p class="feedback-next"><strong>${esc(t("next_step"))}:</strong> ${esc(state.lastFeedback.nextStep)}</p>` : ""}
      </div>
    </div>`;
}

function clinicalWorkflowRibbonHtml() {
  const role = state.user?.role;
  if (!["resepsionis", "perawat", "dokter", "apoteker"].includes(role)) return "";
  const isEn = state.lang === "en";

  const stages = [
    { num: 1, title: isEn ? "Desk & Check-In" : "Loket & Check-In", owner: isEn ? "Reception" : "Resepsionis", jumpTab: role === "resepsionis" ? "frontdesk" : null },
    { num: 2, title: isEn ? "Vitals Triage" : "Triase Tanda Vital", owner: isEn ? "Clinic Nurse" : "Perawat Poli", jumpTab: role === "perawat" ? "triage" : null },
    { num: 3, title: isEn ? "SOAP & E-Rx" : "SOAP & E-Resep", owner: isEn ? "Physician" : "Dokter Poli", jumpTab: role === "dokter" ? "consult" : null },
    { num: 4, title: isEn ? "Review & FEFO" : "Telaah & FEFO", owner: isEn ? "Pharmacist" : "Apoteker", jumpTab: role === "apoteker" ? "rxqueue" : null },
    { num: 5, title: isEn ? "Cashier & Paid" : "Kasir & Lunas", owner: isEn ? "Cashier / Patient" : "Resepsionis / Pasien", jumpTab: role === "resepsionis" ? "cashier" : null },
  ];

  let activeIdx = 0;
  let guide = "";
  if (role === "resepsionis") {
    if (state.activeTab === "cashier") {
      activeIdx = 4;
      guide = "<strong>Tahap 5 (Kasir):</strong> Selesaikan pembayaran tagihan pasien yang obatnya sudah diserahkan Farmasi. Klik <strong>Tahap 1 (Loket)</strong> di atas untuk kembali ke pendaftaran antrean.";
    } else if (state.activeTab === "beds") {
      activeIdx = 0;
      guide = "<strong>Papan Kamar Rawat Inap:</strong> Pantau ketersediaan kamar, atau klik <strong>Tahap 1 (Loket)</strong> dan <strong>Tahap 5 (Kasir)</strong> di atas untuk alur rawat jalan.";
    } else {
      activeIdx = 0;
      guide = "<strong>Tahap 1 (Loket):</strong> Daftarkan pasien baru atau klik <strong>Check-In</strong>. Setelah Check-In, antrean otomatis diteruskan ke <strong>Perawat Poli</strong>. Untuk bayar tagihan, klik <strong>Tahap 5 (Kasir)</strong>.";
    }
  } else if (role === "perawat") {
    activeIdx = 1;
    guide = "<strong>Tahap 2 (Triase):</strong> Pilih pasien yang sudah Check-In, isi tanda vital untuk skor NEWS2, lalu simpan agar pasien otomatis masuk antrean <strong>Dokter Poli</strong>.";
  } else if (role === "dokter") {
    activeIdx = 2;
    guide =
      state.activeTab === "erx"
        ? "<strong>Tahap 3B (E-Resep):</strong> Pilih pasien dan obat, masukkan 6 digit PIN Dokter, lalu kirim agar resep langsung masuk antrean <strong>Apoteker</strong>."
        : state.activeTab === "diagnostics"
          ? "<strong>Tahap 3C (Penunjang LIS/RIS):</strong> Buat order pemeriksaan baru atau verifikasi hasil laboratorium dan radiologi pasien."
          : "<strong>Tahap 3A (SOAP):</strong> Pilih pasien dari daftar Menunggu Diperiksa, isi CPPT/SOAP, lalu klik <strong>Simpan CPPT &amp; Lanjut Tulis E-Resep</strong>.";
  } else if (role === "apoteker") {
    activeIdx = 3;
    guide = "<strong>Tahap 4 (Farmasi):</strong> Isi 6 digit <strong>PIN Verifikasi Apoteker</strong> di bagian atas daftar resep, lalu klik <strong>Serahkan (FEFO)</strong>. Tagihan otomatis muncul di <strong>Kasir Resepsionis</strong> dan akun <strong>Pasien</strong>.";
  }

  return `
    <section class="workflow-ribbon" aria-label="Alur Layanan Rawat Jalan 5 Tahap">
      <div class="workflow-ribbon-head">
        <h2 class="workflow-ribbon-title">${esc(t("wf_title"))}</h2>
        <span class="badge badge-neutral">${isEn ? `Active Stage: ${activeIdx + 1} of 5` : `Tahap Aktif: ${activeIdx + 1} dari 5`}</span>
      </div>
      <div class="workflow-steps">
        ${stages.map((st, idx) => {
          const cls = idx === activeIdx ? "is-current" : idx < activeIdx ? "is-passed" : "";
          const inner = `
            <span class="workflow-step-num">${st.num}</span>
            <span class="workflow-step-text">
              <strong>${esc(st.title)}</strong>
              <small>${esc(st.owner)}</small>
            </span>
          `;
          if (st.jumpTab && idx !== activeIdx) {
            return `<button type="button" class="workflow-step-btn ${cls}" data-wf-tab="${esc(st.jumpTab)}">${inner}</button>`;
          }
          return `<div class="workflow-step ${cls}" ${idx === activeIdx ? 'aria-current="step"' : ""}>${inner}</div>`;
        }).join("")}
      </div>
      <p class="workflow-guide-note">${guide}</p>
    </section>
  `;
}

function bindWorkflowRibbon(mount) {
  mount.querySelectorAll("[data-wf-tab]").forEach((btn) => {
    btn.onclick = () => {
      state.activeTab = btn.dataset.wfTab;
      state.lastFeedback = null;
      renderRoleTabs();
      renderCurrentPanel();
    };
  });
}

function encounterStageHint(status) {
  const hints = {
    BOOKED: "Lanjut: Klik Check-In di loket saat pasien tiba",
    CHECKED_IN: "Posisi saat ini: Menunggu Triase di Perawat Poli",
    TRIAGE_DONE: "Posisi saat ini: Menunggu pemeriksaan di Dokter Poli",
    IN_CONSULTATION: "Posisi saat ini: Sedang diperiksa Dokter Poli",
    READY_FOR_PAYMENT: "Konsultasi selesai tanpa resep obat, lanjut selesaikan tagihan di Kasir",
    NEEDS_CLARIFICATION: "Posisi saat ini: Menunggu klarifikasi resep oleh Dokter",
    PHARMACY_REVIEW: "Posisi saat ini: Telaah & penyiapan obat di Farmasi",
    DISPENSED: "Obat sudah diserahkan, lanjut selesaikan tagihan di tab Kasir",
    PAID: "Kunjungan selesai dan tagihan sudah lunas",
    CANCELLED: "Antrean dibatalkan",
  };
  return hints[status] || "";
}

// =========================================================================
// SHARED 12-POLIKLINIK & PINNED SERVICES CATALOG RENDERER (GUEST + PASIEN)
// =========================================================================
function renderClinicDirectoryInto(container, { isGuest = false } = {}) {
  const clinics = getMergedClinics();
  const categories = ["Semua", "Tersemat", "Umum & Gigi", "Jantung & Dalam", "Ibu & Anak", "Bedah & Saraf"];
  const q = state.directoryQuery.trim().toLowerCase();

  const filtered = clinics.filter((c) => {
    const isPinned = state.pinnedClinics.includes(c.id);
    if (state.directoryCategory === "Tersemat" && !isPinned) return false;
    if (!["Semua", "Tersemat"].includes(state.directoryCategory) && c.category !== state.directoryCategory) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.doctor.toLowerCase().includes(q) ||
      c.desc.toLowerCase().includes(q)
    );
  });

  const pinnedItems = clinics.filter((c) => state.pinnedClinics.includes(c.id));

  container.innerHTML = `
    ${pinnedItems.length > 0 ? `
      <div class="bento-card" style="margin-bottom:20px">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">Layanan Tersemat Anda</h2>
            <span class="badge badge-neutral">${pinnedItems.length} Poliklinik Favorit</span>
          </div>
          <p class="section-sub">Akses cepat ke poliklinik yang sering Anda kunjungi tanpa perlu mencari ulang.</p>
        </div>
        <div class="pinned-grid">
          ${pinnedItems.map((c) => clinicTileHtml(c, true)).join("")}
        </div>
      </div>
    ` : ""}

    <div class="bento-card">
      <div class="section-head">
        <div class="section-title-row">
          <h2 class="section-title">12 Poliklinik Spesialis &amp; Ketersediaan Dokter</h2>
          <span class="badge badge-dispensed">Jadwal Diperbarui Langsung</span>
        </div>
        <p class="section-sub">Cek dokter yang sedang praktik sebelum berangkat, sematkan layanan pilihan, lalu reservasi dalam satu langkah.</p>
      </div>

      <div class="directory-toolbar">
        <div class="search-pill-wrap">
          ${ICONS.search}
          <input type="search" class="search-pill-input" id="clinicSearchInput" enterkeyhint="search" value="${esc(state.directoryQuery)}" placeholder="Cari poli atau dokter, misal: Gigi, Jantung, Anak..." />
        </div>
        <div class="filter-pills">
          ${categories.map((cat) => `
            <button type="button" class="filter-pill ${state.directoryCategory === cat ? "is-active" : ""}" data-cat="${esc(cat)}">${esc(cat)}</button>
          `).join("")}
        </div>
      </div>

      ${filtered.length === 0 ? `
        <div class="empty-state">
          <h3>Layanan Tidak Ditemukan</h3>
          <p>Coba kata kunci lain atau ubah filter kategori poliklinik di atas.</p>
          <button type="button" class="btn-utility" id="resetClinicFilterBtn">Reset Pencarian &amp; Kategori</button>
        </div>
      ` : `
        <div class="clinic-catalog-grid">
          ${filtered.map((c) => clinicTileHtml(c, state.pinnedClinics.includes(c.id))).join("")}
        </div>
      `}
    </div>
  `;

  const resetBtn = container.querySelector("#resetClinicFilterBtn");
  if (resetBtn) {
    resetBtn.onclick = () => {
      state.directoryQuery = "";
      state.directoryCategory = "Semua";
      renderClinicDirectoryInto(container, { isGuest });
    };
  }

  const searchInp = container.querySelector("#clinicSearchInput");
  if (searchInp) {
    searchInp.oninput = (e) => {
      state.directoryQuery = e.target.value;
      renderClinicDirectoryInto(container, { isGuest });
      const fresh = container.querySelector("#clinicSearchInput");
      if (fresh) {
        fresh.focus();
        fresh.setSelectionRange(fresh.value.length, fresh.value.length);
      }
    };
  }

  container.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.onclick = () => {
      state.directoryCategory = btn.dataset.cat;
      renderClinicDirectoryInto(container, { isGuest });
    };
  });

  container.querySelectorAll(".pin-toggle-btn").forEach((btn) => {
    btn.onclick = () => {
      togglePinClinic(btn.dataset.clinicId);
      if (!isGuest) renderRoleTabs();
      renderClinicDirectoryInto(container, { isGuest });
    };
  });

  container.querySelectorAll(".book-clinic-btn").forEach((btn) => {
    btn.onclick = () => {
      state.preselectedClinicId = btn.dataset.clinicId;
      if (isGuest) {
        setScreenMode("auth");
        showAuthFeedback(true, "Silakan masuk dengan akun pasien (atau daftar baru) untuk melanjutkan reservasi poliklinik pilihan Anda.");
        document.getElementById("loginIdentifier").focus();
      } else {
        state.activeTab = "booking";
        renderRoleTabs();
        renderCurrentPanel();
      }
    };
  });
}

function clinicTileHtml(c, isPinned) {
  return `
    <article class="service-tile ${isPinned ? "is-pinned" : ""}">
      <div>
        <div class="service-tile-top">
          ${statusBadge(c.status)}
          <button type="button" class="pin-toggle-btn ${isPinned ? "is-pinned" : ""}" data-clinic-id="${esc(c.id)}" aria-label="${isPinned ? "Lepas sematan" : "Sematkan"} ${esc(c.name)}" title="${isPinned ? "Tersemat di Beranda" : "Sematkan ke Beranda"}">
            ${ICONS.pin}
          </button>
        </div>
        <h3 class="service-title" style="margin-top:10px">${esc(c.name)}</h3>
        <p class="service-doctor"><strong>${esc(c.doctor)}</strong></p>
        <p class="service-doctor">${esc(c.session)} · ${esc(c.room)}</p>
        <p class="field-hint" style="margin:8px 0 0">${esc(c.desc)}</p>
      </div>
      <div class="service-tile-foot">
        <div>
          <strong class="num" style="font-size:0.84rem;color:var(--ink-primary)">Sisa ${c.quota} Kuota</strong>
          <div class="field-hint">${fmtRp(c.fee)}</div>
        </div>
        <button type="button" class="btn-inline book-clinic-btn" data-clinic-id="${esc(c.id)}">Reservasi</button>
      </div>
    </article>
  `;
}

// Shared Hospital Bed Board & IGD Operations Renderer (Direktur read-only; Resepsionis/Perawat interactive)
function renderBedBoardCard({ editable = false } = {}) {
  const ops = state.cache.operations;
  if (!ops) return `<div class="bento-card"><p class="section-sub">Memuat kapasitas ruang rawat inap...</p></div>`;
  const bs = ops.bedSummary;
  return `
    <div class="bento-card">
      <div class="section-head">
        <div class="section-title-row">
          <h2 class="section-title">Bed Board Rawat Inap (VVIP, VIP, Kelas 1 &amp; ICU)</h2>
          <span class="badge badge-dispensed">BOR ${bs.borPct}% · ${bs.available} Kamar Tersedia</span>
        </div>
        <p class="section-sub">Pemantauan ketersediaan tempat tidur langsung lintas paviliun rawat inap dan unit intensif.</p>
      </div>
      <div class="bed-grid">
        ${ops.beds.map((b) => {
          const isAvail = b.status === "AVAILABLE";
          const isClean = b.status === "CLEANING";
          const cls = isAvail ? "is-avail" : isClean ? "is-clean" : "";
          const badge = isAvail
            ? `<span class="badge badge-dispensed">Tersedia</span>`
            : isClean
              ? `<span class="badge badge-pending">Sterilisasi</span>`
              : `<span class="badge badge-neutral">Terisi</span>`;
          return `
            <div class="bed-card ${cls}">
              <div class="bed-card-head">
                <strong class="mono" style="font-size:0.86rem;color:var(--fv-burgundy)">${esc(b.bedId)}</strong>
                ${badge}
              </div>
              <div style="font-size:0.84rem;font-weight:700;color:var(--ink-primary)">${esc(b.roomClass)}</div>
              <div class="field-hint">${esc(b.wing)}</div>
              <div class="field-hint" style="color:var(--ink-secondary)">
                ${b.patientName ? `${esc(b.patientName)} · ${esc(b.payerType || "")}` : isClean ? "Pembersihan kamar selesai dalam 20 mnt" : "Siap terima pasien admisi baru"}
              </div>
              ${editable ? `
                <div class="bed-actions">
                  ${b.status === "AVAILABLE" ? `<button type="button" class="bed-mini-btn bed-admit-toggle-btn" data-bed="${esc(b.bedId)}">Admisi Pasien</button>` : `<button type="button" class="bed-mini-btn bed-status-btn" data-bed="${esc(b.bedId)}" data-status="AVAILABLE">Set Tersedia</button>`}
                  ${b.status !== "CLEANING" ? `<button type="button" class="bed-mini-btn bed-status-btn" data-bed="${esc(b.bedId)}" data-status="CLEANING">Sterilisasi</button>` : ""}
                </div>
                ${state.admitBedId === b.bedId ? `
                  <form class="inline-action-panel bed-admit-form" data-bed="${esc(b.bedId)}">
                    <div class="field">
                      <label for="admitName_${esc(b.bedId)}">Nama Pasien</label>
                      <input id="admitName_${esc(b.bedId)}" class="admit-name" required placeholder="Nama pasien rawat inap" />
                    </div>
                    <div class="field">
                      <label for="admitPayer_${esc(b.bedId)}">Penjamin</label>
                      <select id="admitPayer_${esc(b.bedId)}" class="admit-payer">
                        <option value="UMUM">UMUM</option>
                        <option value="BPJS">BPJS</option>
                        <option value="ASURANSI">ASURANSI</option>
                      </select>
                    </div>
                    <div class="inline-action-row">
                      <button type="submit" class="btn-inline">Simpan</button>
                      <button type="button" class="btn-utility bed-admit-cancel-btn">Batal</button>
                    </div>
                  </form>
                ` : ""}
              ` : ""}
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function renderIgdBoardCard({ editable = false } = {}) {
  const ops = state.cache.operations;
  if (!ops) return "";
  return `
    <div class="bento-card">
      <div class="section-head">
        <div class="section-title-row">
          <h2 class="section-title">IGD 24 Jam &amp; Triase Akut (Merah / Kuning / Hijau)</h2>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="badge badge-danger">${ops.igdCases.length} Kasus Aktif</span>
            ${editable ? `<button type="button" id="toggleIgdFormBtn" class="btn-inline">${state.showIgdForm ? "Tutup Form" : "+ Catat Kasus IGD"}</button>` : ""}
          </div>
        </div>
        <p class="section-sub">Pantauan respon cepat Instalasi Gawat Darurat sesuai skor peringatan dini NEWS2.</p>
      </div>
      ${editable && state.showIgdForm ? `
        <form id="addIgdCaseForm" class="inline-action-panel" style="margin:0 0 16px">
          <div class="form-row-3">
            <div class="field"><label for="igdPatient">Nama Pasien</label><input id="igdPatient" required placeholder="Tn. / Ny. Nama (usia)" /></div>
            <div class="field"><label for="igdBay">Bay / Ruang</label><input id="igdBay" value="Observasi 1" required /></div>
            <div class="field">
              <label for="igdLevel">Level Triase</label>
              <select id="igdLevel">
                <option value="MERAH_KRITIS">Merah (Kritis)</option>
                <option value="KUNING_WASPADA" selected>Kuning (Waspada)</option>
                <option value="HIJAU_NORMAL">Hijau (Stabil)</option>
              </select>
            </div>
          </div>
          <div class="form-row-2">
            <div class="field"><label for="igdComplaint">Keluhan Darurat</label><input id="igdComplaint" required placeholder="Sesak napas, trauma, demam tinggi..." /></div>
            <div class="field"><label for="igdNews2">Skor NEWS2 (0-20)</label><input id="igdNews2" type="number" min="0" max="20" value="5" /></div>
          </div>
          <div class="inline-action-row">
            <button type="submit" class="btn-inline">Simpan Kasus IGD</button>
          </div>
        </form>
      ` : ""}
      <div class="ledger-list">
        ${ops.igdCases.map((c) => `
          <div class="ledger-row">
            <div class="ledger-main">
              <div class="ledger-title">
                <span class="code-chip">${esc(c.bay)}</span> ${esc(c.patientName)} ${statusBadge(c.triageLevel)}
              </div>
              <div class="ledger-meta">${esc(c.complaint)} · NEWS2 <strong class="num">${c.news2}</strong> · Dokter: ${esc(c.doctor)}</div>
            </div>
            <div class="ledger-actions">
              <span class="badge badge-neutral">${esc(c.status)} · ${c.waitMin} mnt</span>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function bindBedStatusButtons(mount) {
  mount.querySelectorAll(".bed-admit-toggle-btn").forEach((btn) => {
    btn.onclick = () => {
      state.admitBedId = state.admitBedId === btn.dataset.bed ? null : btn.dataset.bed;
      renderCurrentPanel();
    };
  });
  mount.querySelectorAll(".bed-admit-cancel-btn").forEach((btn) => {
    btn.onclick = () => { state.admitBedId = null; renderCurrentPanel(); };
  });
  mount.querySelectorAll(".bed-admit-form").forEach((form) => {
    form.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api(`/api/hospital/beds/${form.dataset.bed}`, {
          method: "PATCH",
          body: {
            status: "OCCUPIED",
            patientName: form.querySelector(".admit-name").value,
            payerType: form.querySelector(".admit-payer").value,
          },
        });
        state.admitBedId = null;
        await refreshRoleData();
        setBanner(true, `Admisi pasien ke kamar ${form.dataset.bed} berhasil dicatat.`);
      } catch (err) { setBanner(false, err.message); }
    };
  });
  mount.querySelectorAll(".bed-status-btn").forEach((btn) => {
    btn.onclick = async () => {
      try {
        await api(`/api/hospital/beds/${btn.dataset.bed}`, {
          method: "PATCH",
          body: { status: btn.dataset.status },
        });
        await refreshRoleData();
        setBanner(true, `Status kamar ${btn.dataset.bed} diperbarui menjadi ${btn.dataset.status}.`);
      } catch (err) {
        setBanner(false, err.message);
      }
    };
  });
  const toggleIgd = document.getElementById("toggleIgdFormBtn");
  if (toggleIgd) {
    toggleIgd.onclick = () => { state.showIgdForm = !state.showIgdForm; renderCurrentPanel(); };
  }
  const igdForm = document.getElementById("addIgdCaseForm");
  if (igdForm) {
    igdForm.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("/api/hospital/igd", {
          method: "POST",
          body: {
            patientName: document.getElementById("igdPatient").value,
            bay: document.getElementById("igdBay").value,
            triageLevel: document.getElementById("igdLevel").value,
            complaint: document.getElementById("igdComplaint").value,
            news2: Number(document.getElementById("igdNews2").value || 0),
          },
        });
        state.showIgdForm = false;
        await refreshRoleData();
        setBanner(true, "Kasus IGD baru berhasil dicatat dan disiarkan ke tim jaga.");
      } catch (err) { setBanner(false, err.message); }
    };
  }
}

const IBS_WHO_LABELS = {
  signIn: {
    title: "1. Sign-In (Sebelum Induksi)",
    items: [
      ["identityVerified", "Identitas & gelang pasien terverifikasi"],
      ["siteMarked", "Penandaan lokasi operasi selesai"],
      ["anesthesiaSafetyCheck", "Mesin & obat anestesi siap"],
      ["allergyChecked", "Riwayat alergi dikonfirmasi"],
    ],
  },
  timeOut: {
    title: "2. Time-Out (Sebelum Insisi)",
    items: [
      ["teamIntroduced", "Perkenalan seluruh tim bedah"],
      ["antibioticProphylaxis", "Antibiotik profilaksis diberikan"],
      ["criticalStepsReviewed", "Langkah kritis & risiko perdarahan ditinjau"],
      ["imagingDisplayed", "Hasil radiologi esensial terpasang"],
    ],
  },
  signOut: {
    title: "3. Sign-Out (Sebelum Keluar OK)",
    items: [
      ["instrumentCountCorrect", "Hitung instrumen & kassa lengkap"],
      ["specimenLabeled", "Label spesimen patologi terverifikasi"],
      ["recoveryPlanConfirmed", "Rencana pemulihan pascaoperasi disepakati"],
    ],
  },
};

function renderIbsBoardCard({ editable = false } = {}) {
  const cases = state.cache.operations?.surgeryCases || [];
  if (cases.length === 0) return "";
  return `
    <div class="bento-card">
      <div class="section-head">
        <div class="section-title-row">
          <h2 class="section-title">Instalasi Bedah Sentral (IBS) · WHO Surgical Safety Checklist</h2>
          <span class="badge badge-neutral">${cases.length} Jadwal OK</span>
        </div>
        <p class="section-sub">Pemantauan keselamatan operasi 3 fase standar WHO (Sign-In, Time-Out, Sign-Out) dengan pencatatan audit waktu nyata.</p>
      </div>
      <div class="ledger-list">
        ${cases.map((sc) => `
          <div class="ledger-row" style="flex-direction:column;align-items:stretch;gap:8px">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">
              <div>
                <div class="ledger-title"><span class="code-chip">${esc(sc.caseId)}</span> ${esc(sc.room)} · ${esc(sc.procedure)}</div>
                <div class="ledger-meta">Pasien: <strong>${esc(sc.patientName)}</strong> (${esc(sc.patientId)}) · Operator: ${esc(sc.surgeon)} · Anestesi: ${esc(sc.anesthesiologist)} · ${esc(sc.scheduledTime)}</div>
              </div>
              <span class="badge ${sc.status === "RECOVERY" || sc.status === "COMPLETED" ? "badge-dispensed" : sc.status === "IN_SURGERY" ? "badge-danger" : "badge-pending"}">${esc(sc.status)}</span>
            </div>
            <div class="ibs-phase-grid">
              ${Object.entries(IBS_WHO_LABELS).map(([phaseKey, phaseMeta]) => {
                const sec = sc.whoChecklist?.[phaseKey] || {};
                const signed = Boolean(sec.signedAt);
                return `
                  <div class="ibs-phase-card ${signed ? "is-signed" : ""}">
                    <div class="ibs-phase-head">
                      <span>${esc(phaseMeta.title)}</span>
                      <span class="badge ${signed ? "badge-dispensed" : "badge-neutral"}">${signed ? "Tersertifikasi" : "Proses"}</span>
                    </div>
                    ${phaseMeta.items.map(([k, lbl]) => `
                      <label class="ibs-check-item">
                        <input
                          type="checkbox"
                          class="ibs-who-chk"
                          data-case="${esc(sc.caseId)}"
                          data-phase="${phaseKey}"
                          data-key="${k}"
                          ${sec[k] ? "checked" : ""}
                          ${editable ? "" : "disabled"}
                        />
                        <span>${esc(lbl)}</span>
                      </label>
                    `).join("")}
                    ${signed ? `<span class="field-hint">Verifikasi: ${esc(sec.signedBy || "Tim IBS")}</span>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function bindIbsChecklists(mount) {
  mount.querySelectorAll(".ibs-who-chk").forEach((chk) => {
    chk.onchange = async () => {
      const caseId = chk.dataset.case;
      const phase = chk.dataset.phase;
      const key = chk.dataset.key;
      try {
        await api(`/api/hospital/surgery/${caseId}/checklist`, {
          method: "PATCH",
          body: { phase, checks: { [key]: chk.checked } },
        });
        await refreshRoleData();
        setBanner(true, `WHO Surgical Checklist (${caseId} · ${phase}) diperbarui.`);
      } catch (err) {
        setBanner(false, err.message);
      }
    };
  });
}

// =========================================================================
// ROLE 1: DIREKTUR RS (EXECUTIVE LUXURY BENTO)
// =========================================================================
function renderDirekturPanel(mount) {
  const r = state.cache.executive;
  if (!r) {
    mount.innerHTML = `<div class="bento-card"><p class="section-sub">Memuat ringkasan eksekutif rumah sakit...</p></div>`;
    return;
  }

  if (state.activeTab === "ops") {
    mount.innerHTML = `
      ${feedbackHtml()}
      <div class="form-stack" style="gap:20px">
        ${renderBedBoardCard({ editable: false })}
        ${renderIgdBoardCard()}
        ${renderIbsBoardCard({ editable: false })}
      </div>
    `;
    return;
  }

  const clinics = Object.entries(r.operations.visitsByClinic || {}).sort((a, b) => b[1] - a[1]);
  const maxVisit = Math.max(1, ...clinics.map(([, v]) => v));
  const payers = r.operations.visitsByPayer || { UMUM: 0, BPJS: 0, ASURANSI: 0 };
  const payerTotal = Math.max(1, payers.UMUM + payers.BPJS + payers.ASURANSI);
  const umumPct = Math.round((payers.UMUM / payerTotal) * 100);
  const bpjsPct = Math.round((payers.BPJS / payerTotal) * 100);
  const asurPct = Math.max(0, 100 - umumPct - bpjsPct);

  // Luminous 3-tone Fons Vitae editorial palette (distinct luminance: Burgundy + Champagne Gold + Airy Mineral Sage)
  const donutSegments = [
    { label: "Umum (Mandiri)", count: payers.UMUM, pct: umumPct, color: "#7A162B" },
    { label: "BPJS Kesehatan", count: payers.BPJS, pct: bpjsPct, color: "#D4A553" },
    { label: "Asuransi Internasional", count: payers.ASURANSI, pct: asurPct, color: "#6B9B94" },
  ];

  mount.innerHTML = `
    <div class="kpi-grid-4">
      <div class="kpi-card">
        <div class="kpi-card-top">
          <div class="icon-well">${ICONS.users}</div>
          <span class="badge badge-dispensed">Aktif Hari Ini</span>
        </div>
        <div>
          <span class="summary-label">Total Kunjungan &amp; BOR Inap</span>
          <span class="summary-val is-brand">${r.operations.totalEncounters} <small style="font-size:0.85rem;font-weight:700;color:var(--ink-secondary)">· BOR ${r.inpatient?.borPct ?? 50}%</small></span>
          <span class="metric-note">${r.operations.totalPatientsRegistered} pasien terdaftar · ${r.inpatient?.available ?? 3} kamar tersedia</span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-card-top">
          <div class="icon-well is-gold">${ICONS.receipt}</div>
          <span class="badge badge-neutral">Keuangan</span>
        </div>
        <div>
          <span class="summary-label">Pendapatan Bruto</span>
          <span class="summary-val">${fmtRp(r.finance.grossRevenueIdr)}</span>
          <span class="metric-note">Kas: ${fmtRp(r.finance.collectedCashIdr)} · Asuransi: ${fmtRp(r.finance.insuranceClaimIdr)}</span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-card-top">
          <div class="icon-well is-warn">${ICONS.box}</div>
          <span class="badge ${r.pharmacy.lowStockCount > 0 ? "badge-pending" : "badge-dispensed"}">${r.pharmacy.lowStockCount} Menipis</span>
        </div>
        <div>
          <span class="summary-label">Nilai Aset Farmasi</span>
          <span class="summary-val">${fmtRp(r.pharmacy.totalAssetValueIdr)}</span>
          <span class="metric-note">${r.pharmacy.totalSkus} obat formularium · ${r.pharmacy.nearExpiryLotCount} batch pantauan</span>
        </div>
      </div>

      <div class="kpi-card">
        <div class="kpi-card-top">
          <div class="icon-well is-ok">${ICONS.shield}</div>
          <span class="badge ${r.compliance.chainIntegrity ? "badge-dispensed" : "badge-danger"}">${r.compliance.chainIntegrity ? "Terverifikasi" : "Anomali"}</span>
        </div>
        <div>
          <span class="summary-label">Integritas Audit &amp; IGD 24 Jam</span>
          <span class="summary-val">${r.compliance.chainIntegrity ? "100% Utuh" : "Perlu Cek"}</span>
          <span class="metric-note">Respon IGD ${r.emergency?.avgResponseMin ?? 4} mnt · ${r.compliance.breakGlassCount} akses darurat</span>
        </div>
      </div>
    </div>

    <div class="bento-grid-2">
      <div class="bento-card">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">Tren Kunjungan 7 Hari &amp; Distribusi Poli</h2>
            <span class="badge badge-neutral">Kurva Ilustrasi · Batang Live</span>
          </div>
          <p class="section-sub">Ringkasan operasional lintas unit tanpa membuka catatan klinis pribadi pasien.</p>
        </div>

        <svg viewBox="0 0 520 140" width="100%" height="135" aria-label="Grafik tren kunjungan 7 hari" style="display:block;margin-bottom:18px">
          <defs>
            <linearGradient id="fvAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7A162B" stop-opacity="0.20"/>
              <stop offset="100%" stop-color="#7A162B" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          <line x1="0" y1="30" x2="520" y2="30" stroke="#ECE6E8" stroke-width="1"/>
          <line x1="0" y1="70" x2="520" y2="70" stroke="#ECE6E8" stroke-width="1"/>
          <line x1="0" y1="110" x2="520" y2="110" stroke="#ECE6E8" stroke-width="1"/>
          <path d="M12,92 C72,78 106,86 156,64 C214,38 256,54 312,42 C368,30 426,22 508,16 L508,118 L12,118 Z" fill="url(#fvAreaGrad)"/>
          <path d="M12,92 C72,78 106,86 156,64 C214,38 256,54 312,42 C368,30 426,22 508,16" fill="none" stroke="#7A162B" stroke-width="3" stroke-linecap="round"/>
          <circle cx="156" cy="64" r="4.5" fill="#FFFFFF" stroke="#7A162B" stroke-width="2.5"/>
          <circle cx="312" cy="42" r="4.5" fill="#FFFFFF" stroke="#7A162B" stroke-width="2.5"/>
          <circle cx="508" cy="16" r="5" fill="#7A162B" stroke="#FFFFFF" stroke-width="2"/>
          <text x="12" y="134" font-size="10" fill="#766D70">Sen</text>
          <text x="96" y="134" font-size="10" fill="#766D70">Sel</text>
          <text x="180" y="134" font-size="10" fill="#766D70">Rab</text>
          <text x="264" y="134" font-size="10" fill="#766D70">Kam</text>
          <text x="348" y="134" font-size="10" fill="#766D70">Jum</text>
          <text x="432" y="134" font-size="10" fill="#766D70">Sab</text>
          <text x="488" y="134" font-size="10" font-weight="700" fill="#7A162B">Hari Ini</text>
        </svg>

        ${clinics.length === 0 ? `<p class="section-sub">Belum ada kunjungan hari ini.</p>` : clinics.map(([name, cnt]) => `
          <div class="bar-row">
            <span>${esc(name)}</span>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / maxVisit) * 100)}%"></div></div>
            <strong class="num" style="text-align:right">${cnt}</strong>
          </div>
        `).join("")}
      </div>

      <div class="bento-card">
        <div class="section-head">
          <h2 class="section-title">Komposisi Penjamin &amp; Farmasi</h2>
          <p class="section-sub">Proporsi penjamin biaya pasien dan throughput penyerahan resep hari ini.</p>
        </div>

        <div class="donut-wrap" style="margin-bottom:22px">
          ${buildLuminousDonutSvg(donutSegments, r.operations.totalEncounters)}
          <div class="legend-list">
            ${donutSegments.map((s) => `
              <div class="legend-item">
                <span class="legend-dot" style="background:${s.color}"></span>
                <span>${esc(s.label)}: <strong class="num">${s.count} (${s.pct}%)</strong></span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="mini-stat-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
          <div class="mini-stat"><strong>${r.pharmacy.dispensedRx}</strong><span>Resep Diserahkan</span></div>
          <div class="mini-stat"><strong>${r.pharmacy.pendingRx}</strong><span>Menunggu Telaah</span></div>
          <div class="mini-stat"><strong>${r.pharmacy.clarificationRx}</strong><span>Klarifikasi Dokter</span></div>
          <div class="mini-stat"><strong>${r.pharmacy.returnedRx}</strong><span>Retur Farmasi</span></div>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// ROLE 2: ADMIN SIMRS / IT (USERS, MASTER SCHEDULES, SHA-256 AUDIT)
// =========================================================================
function renderAdminPanel(mount) {
  if (state.activeTab === "users") {
    const uq = state.adminUserQuery.trim().toLowerCase();
    const filteredUsers = state.cache.users.filter((u) => {
      if (state.adminRoleFilter !== "ALL" && u.role !== state.adminRoleFilter) return false;
      if (!uq) return true;
      return (
        u.fullName.toLowerCase().includes(uq) ||
        u.email.toLowerCase().includes(uq) ||
        (u.unitName || "").toLowerCase().includes(uq)
      );
    });

    mount.innerHTML = `
      ${feedbackHtml()}
      <div class="bento-grid-2">
        <div class="bento-card">
          <div class="section-head">
            <div class="section-title-row">
              <h2 class="section-title">Manajemen Akun Staf &amp; Hak Akses</h2>
              <span class="badge badge-neutral">${filteredUsers.length} dari ${state.cache.users.length} Akun</span>
            </div>
            <p class="section-sub">Admin mengelola akun dan peran operasional, tanpa akses tindakan klinis atau peresepan.</p>
          </div>
          <div class="toolbar-inline">
            <input type="search" id="adminUserSearch" value="${esc(state.adminUserQuery)}" placeholder="Cari nama, email, atau unit..." />
            <select id="adminRoleSelect" aria-label="Filter peran">
              <option value="ALL" ${state.adminRoleFilter === "ALL" ? "selected" : ""}>Semua Peran</option>
              ${Object.entries(ROLE_LABELS).map(([k, v]) => `<option value="${k}" ${state.adminRoleFilter === k ? "selected" : ""}>${esc(v)}</option>`).join("")}
            </select>
          </div>
          <div class="ledger-list">
            ${filteredUsers.map((u) => {
              const isSelf = u.userId === state.user.userId;
              const isExec = u.role === "direktur";
              return `
                <div class="ledger-row">
                  <div class="ledger-main">
                    <div class="ledger-title">${esc(u.fullName)} <span class="role-pill">${esc(ROLE_LABELS[u.role] || u.role)}</span></div>
                    <div class="ledger-meta">${esc(u.email)} · ${esc(u.unitName)}</div>
                  </div>
                  <div class="ledger-actions">
                    ${u.active ? `<span class="badge badge-dispensed">Aktif</span>` : `<span class="badge badge-danger">Nonaktif</span>`}
                    ${isSelf ? `<span class="badge badge-neutral">Sesi Anda</span>` : isExec ? `<span class="badge badge-neutral">Dilindungi</span>` : `
                      <button type="button" class="btn-utility toggle-user-btn" data-uid="${esc(u.userId)}" data-next="${!u.active}">
                        ${u.active ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    `}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="bento-card">
          <div class="section-head">
            <h2 class="section-title">Tambah Akun Staf Baru</h2>
            <p class="section-sub">Kata sandi dienkripsi dengan pengacakan garam kriptografis sebelum disimpan.</p>
          </div>
          <form id="createUserForm" class="form-stack">
            <div class="field"><label for="nuName">Nama Lengkap</label><input id="nuName" required placeholder="dr. / Ns. / apt. ..." /></div>
            <div class="field"><label for="nuEmail">Email Institusi</label><input id="nuEmail" type="email" required placeholder="nama@fonsvitae.org" /></div>
            <div class="form-row-2">
              <div class="field">
                <label for="nuRole">Peran Operasional</label>
                <select id="nuRole">
                  <option value="resepsionis">Resepsionis &amp; Kasir</option>
                  <option value="perawat">Perawat Poli</option>
                  <option value="dokter">Dokter</option>
                  <option value="apoteker">Apoteker</option>
                  <option value="direktur">Direktur RS</option>
                  <option value="admin">Admin SIMRS</option>
                </select>
              </div>
              <div class="field">
                <label for="nuUnit">Unit / Poliklinik</label>
                <select id="nuUnit">
                  <option value="FRONT-OFFICE|Loket Pendaftaran &amp; Kasir">Loket Pendaftaran &amp; Kasir</option>
                  <option value="FARMASI-RAWAT-JALAN|Instalasi Farmasi Rawat Jalan">Instalasi Farmasi Rawat Jalan</option>
                  <option value="IT-SIMRS|Teknologi Informasi &amp; SIMRS">Teknologi Informasi &amp; SIMRS</option>
                  <option value="DIREKSI|Direksi Rumah Sakit">Direksi Rumah Sakit</option>
                  ${state.cache.clinics.map((c) => `<option value="${esc(c.clinicId)}|${esc(c.clinicName)}">${esc(c.clinicName)} (${esc(c.clinicId)})</option>`).join("")}
                </select>
              </div>
            </div>
            <div class="field">
              <label for="nuPass">Kata Sandi Awal (min. 8 karakter)</label>
              <div class="pw-wrap">
                <input id="nuPass" type="password" placeholder="Buat kata sandi kuat min. 8 karakter" required />
                <button type="button" class="pw-toggle-btn" data-toggle-pw="nuPass" aria-label="Tampilkan kata sandi">Lihat</button>
              </div>
            </div>
            <div class="field" id="nuPinField" hidden>
              <label for="nuPin">PIN Klinis / TTE (Wajib 6 digit angka untuk Perawat, Dokter, Apoteker)</label>
              <div class="pw-wrap">
                <input id="nuPin" type="password" inputmode="numeric" pattern="\\d{6}" maxlength="6" placeholder="Contoh: 123456" autocomplete="off" />
                <button type="button" class="pw-toggle-btn" data-toggle-pw="nuPin" aria-label="Tampilkan PIN">Lihat</button>
              </div>
            </div>
            <button type="submit" class="btn-primary">Buat Akun Staf</button>
          </form>
        </div>
      </div>
    `;
    const us = document.getElementById("adminUserSearch");
    if (us) {
      us.oninput = (e) => {
        state.adminUserQuery = e.target.value;
        renderAdminPanel(mount);
        const f = document.getElementById("adminUserSearch");
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      };
    }
    const rs = document.getElementById("adminRoleSelect");
    if (rs) rs.onchange = (e) => { state.adminRoleFilter = e.target.value; renderAdminPanel(mount); };

    mount.querySelectorAll(".toggle-user-btn").forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/api/admin/users/${btn.dataset.uid}`, {
            method: "PATCH",
            body: { active: btn.dataset.next === "true" },
          });
          await refreshRoleData();
          setBanner(true, `Status akun ${btn.dataset.uid} berhasil diperbarui.`);
        } catch (err) {
          setBanner(false, err.message);
        }
      };
    });
    const nuRoleEl = document.getElementById("nuRole");
    const syncNuRoleFields = () => {
      const roleVal = nuRoleEl.value;
      const needsPin = ["dokter", "apoteker", "perawat"].includes(roleVal);
      const pinField = document.getElementById("nuPinField");
      const pinInput = document.getElementById("nuPin");
      if (pinField && pinInput) {
        pinField.hidden = !needsPin;
        pinInput.required = needsPin;
      }
      const unitSel = document.getElementById("nuUnit");
      if (unitSel) {
        const defaultMap = {
          resepsionis: "FRONT-OFFICE",
          apoteker: "FARMASI-RAWAT-JALAN",
          admin: "IT-SIMRS",
          direktur: "DIREKSI",
          dokter: "POLI-DALAM",
          perawat: "POLI-DALAM",
        };
        const matchOpt = Array.from(unitSel.options).find((o) => o.value.startsWith(`${defaultMap[roleVal]}|`));
        if (matchOpt) unitSel.value = matchOpt.value;
      }
    };
    if (nuRoleEl) {
      nuRoleEl.onchange = syncNuRoleFields;
      syncNuRoleFields();
    }
    document.getElementById("createUserForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const [unitId, unitName] = document.getElementById("nuUnit").value.split("|");
        const pinVal = document.getElementById("nuPin")?.value?.trim();
        await api("/api/admin/users", {
          method: "POST",
          body: {
            fullName: document.getElementById("nuName").value,
            email: document.getElementById("nuEmail").value,
            role: document.getElementById("nuRole").value,
            unitId,
            unitName: unitName || unitId,
            password: document.getElementById("nuPass").value,
            clinicalPin: pinVal || undefined,
          },
        });
        await refreshRoleData();
        setBanner(true, "Akun staf baru berhasil dibuat beserta konfigurasi unit dan PIN klinis.");
      } catch (err) {
        setBanner(false, err.message);
      }
    };
  } else if (state.activeTab === "schedules") {
    const editing = state.cache.schedules.find((s) => s.scheduleId === state.editingScheduleId) || null;
    const registeredDocs = state.cache.users.filter((u) => u.role === "dokter");
    mount.innerHTML = `
      ${feedbackHtml()}
      <div class="bento-grid-2">
        <div class="bento-card">
          <div class="section-head"><h2 class="section-title">Master Jadwal Praktik &amp; Kuota 12 Poli</h2></div>
          <div class="ledger-list">
            ${state.cache.schedules.map((s) => `
              <div class="ledger-row">
                <div class="ledger-main">
                  <div class="ledger-title">${esc(s.doctorName)} <span class="code-chip">${esc(s.clinicName)}</span></div>
                  <div class="ledger-meta">${esc(s.session)} · Terisi <strong class="num">${s.quotaUsed}/${s.quotaMax}</strong> (Sisa ${s.quotaRemaining})</div>
                </div>
                <div class="ledger-actions">
                  ${s.active !== false ? `<span class="badge badge-dispensed">Aktif</span>` : `<span class="badge badge-danger">Nonaktif</span>`}
                  <button type="button" class="btn-utility edit-sched-btn" data-id="${esc(s.scheduleId)}">Edit</button>
                  <button type="button" class="btn-utility toggle-sched-btn" data-id="${esc(s.scheduleId)}">${s.active !== false ? "Nonaktifkan" : "Aktifkan"}</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="bento-card">
          <div class="section-head">
            <div class="section-title-row">
              <h2 class="section-title">${editing ? `Edit Jadwal (${esc(editing.scheduleId)})` : "Tambah Jadwal Dokter"}</h2>
              ${editing ? `<button type="button" id="cancelEditSchedBtn" class="btn-utility">Batal Edit</button>` : ""}
            </div>
          </div>
          <form id="addScheduleForm" class="form-stack">
            <div class="field">
              <label for="scClinic">Poliklinik</label>
              <select id="scClinic">
                ${state.cache.clinics.map((c) => `<option value="${esc(c.clinicId)}" ${editing?.clinicId === c.clinicId ? "selected" : ""}>${esc(c.clinicName)} (${fmtRp(c.consultationFeeIdr)})</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="scDoctorPick">Pilih Akun Dokter Terdaftar (opsional)</label>
              <select id="scDoctorPick">
                <option value="">Ketik nama dokter baru di bawah...</option>
                ${registeredDocs.map((d) => `<option value="${esc(d.userId)}|${esc(d.fullName)}" ${editing?.doctorId === d.userId ? "selected" : ""}>${esc(d.fullName)} (${esc(d.userId)})</option>`).join("")}
              </select>
            </div>
            <div class="field"><label for="scDoctor">Nama Dokter</label><input id="scDoctor" value="${esc(editing?.doctorName || "")}" placeholder="dr. Nama Dokter, Sp...." required /></div>
            <div class="form-row-2">
              <div class="field"><label for="scSession">Sesi Praktik</label><input id="scSession" value="${esc(editing?.session || "Sore (14:00 - 17:00)")}" required /></div>
              <div class="field"><label for="scQuota">Kuota Maksimal</label><input id="scQuota" type="number" value="${editing?.quotaMax || 20}" min="1" required /></div>
            </div>
            <button type="submit" class="btn-primary">${editing ? "Simpan Perubahan Jadwal" : "Simpan Jadwal Poli"}</button>
          </form>
        </div>
      </div>
    `;
    const docPick = document.getElementById("scDoctorPick");
    if (docPick) {
      docPick.onchange = () => {
        if (!docPick.value) return;
        const [, name] = docPick.value.split("|");
        if (name) document.getElementById("scDoctor").value = name;
      };
    }
    const cancelEdit = document.getElementById("cancelEditSchedBtn");
    if (cancelEdit) cancelEdit.onclick = () => { state.editingScheduleId = null; renderAdminPanel(mount); };
    mount.querySelectorAll(".edit-sched-btn").forEach((b) => {
      b.onclick = () => { state.editingScheduleId = b.dataset.id; renderAdminPanel(mount); };
    });
    mount.querySelectorAll(".toggle-sched-btn").forEach((b) => {
      b.onclick = async () => {
        const target = state.cache.schedules.find((s) => s.scheduleId === b.dataset.id);
        if (!target) return;
        try {
          await api("/api/admin/schedules", { method: "POST", body: { ...target, active: target.active === false } });
          await refreshRoleData();
          setBanner(true, `Status jadwal ${target.doctorName} diperbarui.`);
        } catch (err) { setBanner(false, err.message); }
      };
    });
    document.getElementById("addScheduleForm").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const picked = document.getElementById("scDoctorPick").value;
        const doctorName = document.getElementById("scDoctor").value.trim();
        const derivedId = picked
          ? picked.split("|")[0]
          : editing?.doctorId || `DOC-${doctorName.replace(/[^A-Za-z0-9]/g, "").slice(0, 6).toUpperCase() || "NEW"}-${Date.now().toString(36).slice(-3).toUpperCase()}`;
        await api("/api/admin/schedules", {
          method: "POST",
          body: {
            scheduleId: editing?.scheduleId,
            clinicId: document.getElementById("scClinic").value,
            doctorId: derivedId,
            doctorName,
            session: document.getElementById("scSession").value.trim(),
            quotaMax: Number(document.getElementById("scQuota").value),
            active: editing ? editing.active !== false : true,
          },
        });
        const wasEdit = Boolean(editing);
        state.editingScheduleId = null;
        await refreshRoleData();
        setBanner(true, wasEdit ? "Perubahan jadwal poliklinik tersimpan." : "Jadwal poliklinik berhasil ditambahkan.");
      } catch (err) {
        setBanner(false, err.message);
      }
    };
  } else {
    const audit = state.cache.audit;
    const aq = state.auditQuery.trim().toLowerCase();
    const entries = (audit?.data || []).filter((e) => {
      if (state.auditBreakGlassOnly && !e.breakGlass) return false;
      if (!aq) return true;
      return (
        e.action.toLowerCase().includes(aq) ||
        e.role.toLowerCase().includes(aq) ||
        e.actorId.toLowerCase().includes(aq) ||
        e.detail.toLowerCase().includes(aq)
      );
    });
    const bgCount = (audit?.data || []).filter((e) => e.breakGlass).length;
    mount.innerHTML = `
      ${feedbackHtml()}
      <div class="bento-card">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">Audit Trail RME Berantai SHA-256</h2>
            <span class="badge ${audit?.integrity?.valid ? "badge-dispensed" : "badge-danger"}">
              ${audit?.integrity?.valid ? `Rantai Hash Valid (${audit.integrity.checkedCount} entri)` : "Rantai Terdeteksi Diubah"}
            </span>
          </div>
          <p class="section-sub">Setiap akses rekam medis, penolakan akses, dan akses darurat dicatat berantai append-only dengan verifikasi SHA-256.</p>
        </div>
        <div class="toolbar-inline">
          <label for="auditSearchInput" class="sr-only">Filter audit trail</label>
          <input type="search" id="auditSearchInput" value="${esc(state.auditQuery)}" placeholder="Filter aksi, aktor, peran, atau detail..." />
          <button type="button" id="toggleBreakGlassAuditBtn" class="filter-pill ${state.auditBreakGlassOnly ? "is-active" : ""}">
            Hanya Break-Glass (${bgCount})
          </button>
          <button type="button" id="exportAuditCsvBtn" class="btn-utility">${ICONS.printer}<span>Ekspor CSV</span></button>
          ${state.confirmKey === "RESET_DEMO" ? `
            <button type="button" id="confirmDemoResetBtn" class="btn-danger-outline">Ya, Reset Seed Awal</button>
            <button type="button" id="cancelDemoResetBtn" class="btn-utility">Batal</button>
          ` : `
            <button type="button" id="askDemoResetBtn" class="btn-danger-outline">Reset Data Demo</button>
          `}
        </div>
        ${entries.length === 0 ? `<div class="empty-state"><h3>Tidak Ada Entri Audit Cocok</h3><p>Ubah kata kunci pencarian atau matikan filter Break-Glass.</p></div>` : `
          <div class="ledger-list">
            ${entries.map((e) => `
              <div class="ledger-row">
                <div class="ledger-main">
                  <div class="ledger-title">
                    <span class="code-chip">#${e.seq}</span> ${esc(e.action)}
                    <span class="role-pill">${esc(e.role)}</span>
                    ${e.breakGlass ? `<span class="badge badge-danger">DARURAT</span>` : ""}
                  </div>
                  <div class="ledger-meta">${esc(e.detail)} · Aktor: <code>${esc(e.actorId)}</code> · Hash: <span class="mono">${esc(e.hash.slice(0, 18))}...</span></div>
                </div>
                ${e.status === "SUCCESS" ? `<span class="badge badge-dispensed">OK</span>` : `<span class="badge badge-danger">${esc(e.status)}</span>`}
              </div>
            `).join("")}
          </div>
        `}
      </div>
    `;
    const ai = document.getElementById("auditSearchInput");
    if (ai) {
      ai.oninput = (e) => {
        state.auditQuery = e.target.value;
        renderAdminPanel(mount);
        const f = document.getElementById("auditSearchInput");
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      };
    }
    const bgBtn = document.getElementById("toggleBreakGlassAuditBtn");
    if (bgBtn) bgBtn.onclick = () => { state.auditBreakGlassOnly = !state.auditBreakGlassOnly; renderAdminPanel(mount); };
    const askReset = document.getElementById("askDemoResetBtn");
    if (askReset) askReset.onclick = () => { state.confirmKey = "RESET_DEMO"; renderAdminPanel(mount); };
    const cancelReset = document.getElementById("cancelDemoResetBtn");
    if (cancelReset) cancelReset.onclick = () => { state.confirmKey = null; renderAdminPanel(mount); };
    const confirmReset = document.getElementById("confirmDemoResetBtn");
    if (confirmReset) {
      confirmReset.onclick = async () => {
        try {
          await api("/api/admin/reset-demo", { method: "POST", body: {} });
          state.confirmKey = null;
          await refreshRoleData();
          setBanner(true, "Seluruh data demo berhasil dikembalikan ke kondisi seed awal.");
        } catch (err) {
          state.confirmKey = null;
          setBanner(false, err.message);
        }
      };
    }
    const expBtn = document.getElementById("exportAuditCsvBtn");
    if (expBtn) {
      expBtn.onclick = () => {
        const rows = [["Seq", "Timestamp", "Action", "Role", "Actor", "Status", "Detail", "SHA256"]];
        entries.forEach((e) => rows.push([e.seq, csvSafeCell(e.timestamp), csvSafeCell(e.action), csvSafeCell(e.role), csvSafeCell(e.actorId), csvSafeCell(e.status), csvSafeCell(e.detail), csvSafeCell(e.hash)]));
        const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "fons-vitae-audit-sha256.csv";
        a.click();
        URL.revokeObjectURL(a.href);
        showToast("Audit Diekspor", "Berkas CSV Audit Trail SHA-256 berhasil diunduh.");
      };
    }
  }
}

// =========================================================================
// ROLE 3: RESEPSIONIS & KASIR (FRONT OFFICE + BILLING POS)
// =========================================================================
function renderResepsionisPanel(mount) {
  if (state.activeTab === "beds") {
    mount.innerHTML = `${clinicalWorkflowRibbonHtml()}${feedbackHtml()}${renderBedBoardCard({ editable: true })}`;
    bindWorkflowRibbon(mount);
    bindBedStatusButtons(mount);
    return;
  }
  if (state.activeTab === "frontdesk") {
    const allEnc = state.cache.encounters;
    const countNeedCheckin = allEnc.filter((e) => e.status === "BOOKED").length;
    const countInClinic = allEnc.filter((e) =>
      ["CHECKED_IN", "TRIAGE_DONE", "IN_CONSULTATION", "PHARMACY_REVIEW", "NEEDS_CLARIFICATION"].includes(e.status),
    ).length;
    const countDone = allEnc.filter((e) => ["DISPENSED", "PAID", "CANCELLED"].includes(e.status)).length;

    const filteredEnc = allEnc.filter((e) => {
      if (state.deskStatusFilter === "NEED_CHECKIN") return e.status === "BOOKED";
      if (state.deskStatusFilter === "IN_CLINIC") {
        return ["CHECKED_IN", "TRIAGE_DONE", "IN_CONSULTATION", "PHARMACY_REVIEW", "NEEDS_CLARIFICATION"].includes(e.status);
      }
      if (state.deskStatusFilter === "DONE") return ["DISPENSED", "PAID", "CANCELLED"].includes(e.status);
      return true;
    });

    const filterButtons = [
      { id: "ALL", label: `Semua (${allEnc.length})` },
      { id: "NEED_CHECKIN", label: `Perlu Check-In (${countNeedCheckin})` },
      { id: "IN_CLINIC", label: `Proses Klinis (${countInClinic})` },
      { id: "DONE", label: `Siap Bayar / Selesai (${countDone})` },
    ];

    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-grid-2">
        <div class="form-stack" style="gap:20px">
          <div class="bento-card">
            <div class="section-head">
              <div class="section-title-row">
                <h2 class="section-title">Antrean Rawat Jalan &amp; Check-In</h2>
                <span class="badge badge-dispensed">Privasi Klinis Terjaga</span>
              </div>
              <p class="section-sub">Kelola registrasi loket dan check-in pasien via kode QR tiket tanpa membuka catatan medis dokter.</p>
            </div>
            <form id="quickQrCheckInForm" class="qr-checkin-bar">
              <input id="quickQrCodeInput" type="text" placeholder="Scan QR / Ketik Kode Tiket (mis. A044-00412), Antrean, atau No. RM" aria-label="Kode tiket QR untuk check-in cepat" required />
              <button type="submit" class="btn-primary-sm">Check-In QR</button>
            </form>
            <div class="filter-pills" role="group" aria-label="Filter Status Antrean" style="margin-bottom:14px">
              ${filterButtons.map((fb) => `
                <button type="button" class="filter-pill desk-filter-btn ${state.deskStatusFilter === fb.id ? "is-active" : ""}" data-filter="${fb.id}">
                  ${esc(fb.label)}
                </button>
              `).join("")}
            </div>
            ${filteredEnc.length === 0 ? `
              <div class="empty-state">
                <h3>Tidak Ada Antrean pada Filter Ini</h3>
                <p>Pilih filter "Semua" atau daftarkan kunjungan baru pada formulir di sebelah kanan.</p>
              </div>
            ` : `
              <div class="ledger-list">
                ${filteredEnc.slice().reverse().map((e) => `
                  <div class="ledger-row">
                    <div class="ledger-main">
                      <div class="ledger-title">
                        <span class="code-chip">${esc(e.queueNumber)}</span> ${esc(e.patientName)}
                        ${statusBadge(e.status)}
                      </div>
                      <div class="ledger-meta">${esc(e.clinicName)} · ${esc(e.doctorName)} · Penjamin: <strong>${esc(e.payerType)}</strong> ${e.sepNumber ? `(${esc(e.sepNumber)})` : ""}</div>
                      <div class="queue-stage-hint">${esc(encounterStageHint(e.status))}</div>
                    </div>
                    <div class="ledger-actions">
                      ${e.status === "BOOKED" ? `<button type="button" class="btn-inline checkin-btn" data-id="${esc(e.encounterId)}">Check-In</button>` : ""}
                      ${(e.status === "DISPENSED" || e.status === "READY_FOR_PAYMENT") ? `<button type="button" class="btn-inline goto-cashier-btn">Buka Kasir</button>` : ""}
                      ${["BOOKED", "CHECKED_IN"].includes(e.status) ? (state.confirmKey === `CANCEL-${e.encounterId}`
                        ? `<button type="button" class="btn-danger-outline confirm-cancel-enc-btn" data-id="${esc(e.encounterId)}">Ya, Batalkan</button><button type="button" class="btn-utility clear-confirm-btn">Tidak</button>`
                        : `<button type="button" class="btn-danger-outline cancel-enc-btn" data-id="${esc(e.encounterId)}">Batal</button>`) : ""}
                    </div>
                  </div>
                `).join("")}
              </div>
            `}
          </div>

          <div class="bento-card">
            <div class="section-head">
              <div class="section-title-row">
                <h2 class="section-title">Ringkasan Kuota Poliklinik Hari Ini</h2>
                <span class="badge badge-neutral">${state.cache.schedules.length} Jadwal Aktif</span>
              </div>
            </div>
            <div class="mini-stat-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
              ${state.cache.schedules.slice(0, 6).map((s) => `
                <div class="mini-stat">
                  <strong>Sisa ${s.quotaRemaining}</strong>
                  <span>${esc(s.clinicName)}</span>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="form-stack" style="gap:20px">
          <div class="bento-card">
            <div class="segmented-tabs" role="tablist" aria-label="Pilih Formulir Loket">
              <button type="button" role="tab" aria-selected="${state.deskFormMode === "queue" ? "true" : "false"}" class="segmented-btn desk-mode-btn ${state.deskFormMode === "queue" ? "is-active" : ""}" data-mode="queue">
                1. Daftar Antrean Kunjungan
              </button>
              <button type="button" role="tab" aria-selected="${state.deskFormMode === "mpi" ? "true" : "false"}" class="segmented-btn desk-mode-btn ${state.deskFormMode === "mpi" ? "is-active" : ""}" data-mode="mpi">
                2. Registrasi Pasien Baru
              </button>
            </div>

            ${state.deskFormMode === "queue" ? `
              <div class="section-head">
                <h2 class="section-title">Pendaftaran Antrean Baru (Loket)</h2>
                <p class="section-sub">Pasien yang didaftarkan langsung di loket otomatis berstatus Check-In dan masuk antrean Triase Perawat.</p>
              </div>
              <form id="deskBookForm" class="form-stack">
                <div class="field">
                  <label for="dbPatientFilter">Cari Pasien (Nama / No. RM)</label>
                  <input id="dbPatientFilter" type="search" value="${esc(state.dbPatientQuery)}" placeholder="Ketik nama atau RM-2026-..." />
                </div>
                <div class="field">
                  <label for="dbPatient">Pilih Pasien Terdaftar</label>
                  <select id="dbPatient">
                    ${state.cache.patients.filter((p) => {
                      const pq = state.dbPatientQuery.trim().toLowerCase();
                      return !pq || p.fullName.toLowerCase().includes(pq) || p.patientId.toLowerCase().includes(pq);
                    }).map((p) => `<option value="${esc(p.patientId)}" data-payer="${esc(p.payerType)}" ${state.deskNewPatientId === p.patientId ? "selected" : ""}>${esc(p.fullName)} (${esc(p.patientId)} · ${esc(p.payerType)})</option>`).join("")}
                  </select>
                </div>
                <div class="field">
                  <label for="dbSchedule">Poliklinik &amp; Jadwal Dokter Aktif</label>
                  <select id="dbSchedule">
                    ${state.cache.schedules.filter((s) => s.active !== false).map((s) => `<option value="${esc(s.scheduleId)}">${esc(s.clinicName)} · ${esc(s.doctorName)} (Sisa ${s.quotaRemaining})</option>`).join("")}
                  </select>
                </div>
                <div class="form-row-2">
                  <div class="field">
                    <label for="dbPayer">Penjamin</label>
                    <select id="dbPayer">
                      <option value="UMUM">Umum (Mandiri)</option>
                      <option value="BPJS">BPJS Kesehatan</option>
                      <option value="ASURANSI">Asuransi Internasional / Swasta</option>
                    </select>
                  </div>
                  <div class="field" id="dbSepField" hidden>
                    <label for="dbSep" id="dbSepLabel">No. SEP / Guarantee Letter</label>
                    <input id="dbSep" placeholder="0112R004... atau GL-INT-..." />
                  </div>
                </div>
                <div class="field"><label for="dbComplaint">Keluhan Singkat</label><input id="dbComplaint" placeholder="Demam / kontrol rutin..." /></div>
                <button type="submit" class="btn-primary">Daftarkan &amp; Check-In Langsung</button>
              </form>
            ` : `
              <div class="section-head">
                <h2 class="section-title">Registrasi Pasien Baru (WNI &amp; Internasional)</h2>
                <p class="section-sub">Setelah data pasien disimpan, formulir akan otomatis beralih ke pendaftaran antrean dengan pasien baru terpilih.</p>
              </div>
              <form id="mpiForm" class="form-stack">
                <div class="form-row-2">
                  <div class="field"><label for="mpName">Nama Lengkap</label><input id="mpName" required placeholder="Sesuai KTP / Paspor" /></div>
                  <div class="field">
                    <label for="mpIdType">Identitas</label>
                    <select id="mpIdType"><option value="NIK">NIK (WNI)</option><option value="PASSPORT">Paspor / KITAS</option></select>
                  </div>
                </div>
                <div class="form-row-2">
                  <div class="field"><label for="mpNik">No. NIK / Paspor</label><input id="mpNik" required placeholder="332001... atau P8924..." /></div>
                  <div class="field">
                    <label for="mpPayer">Penjamin</label>
                    <select id="mpPayer"><option value="UMUM">Umum</option><option value="BPJS">BPJS</option><option value="ASURANSI">Asuransi Internasional</option></select>
                  </div>
                </div>
                <div class="field"><label for="mpBpjs">No. BPJS / Polis Asuransi (opsional)</label><input id="mpBpjs" placeholder="000123... atau GL-INT-..." /></div>
                <button type="submit" class="btn-primary">Simpan Pasien &amp; Lanjut Daftar Antrean</button>
              </form>
            `}
          </div>
        </div>
      </div>
    `;
    bindWorkflowRibbon(mount);
    const quickQrForm = document.getElementById("quickQrCheckInForm");
    if (quickQrForm) {
      quickQrForm.onsubmit = async (e) => {
        e.preventDefault();
        const code = document.getElementById("quickQrCodeInput")?.value?.trim();
        if (!code) return;
        try {
          const res = await api("/api/encounters/check-in-by-code", { method: "POST", body: { code } });
          await refreshRoleData();
          renderRoleTabs();
          setBanner(
            true,
            `Check-In QR berhasil untuk ${res.data.patientName} (${res.data.queueNumber} · ${res.data.clinicName}).`,
            "Pasien otomatis diteruskan ke antrean Triase Perawat Poli.",
          );
        } catch (err) {
          setBanner(false, err.message);
        }
      };
    }
    mount.querySelectorAll(".desk-filter-btn").forEach((b) => {
      b.onclick = () => { state.deskStatusFilter = b.dataset.filter; renderResepsionisPanel(mount); };
    });
    mount.querySelectorAll(".desk-mode-btn").forEach((b) => {
      b.onclick = () => { state.deskFormMode = b.dataset.mode; renderResepsionisPanel(mount); };
    });
    mount.querySelectorAll(".goto-cashier-btn").forEach((b) => {
      b.onclick = () => { state.activeTab = "cashier"; state.lastFeedback = null; renderRoleTabs(); renderCurrentPanel(); };
    });
    mount.querySelectorAll(".checkin-btn").forEach((b) => {
      b.onclick = async () => {
        try {
          await api(`/api/encounters/${b.dataset.id}/check-in`, { method: "POST", body: {} });
          await refreshRoleData();
          renderRoleTabs();
          setBanner(
            true,
            `Pasien ${b.dataset.id} berhasil Check-In.`,
            "Masuk dengan akun Perawat (perawat@fonsvitae.org) di menu Stasiun Triase Poli untuk asesmen tanda vital.",
          );
        } catch (err) { setBanner(false, err.message); }
      };
    });
    mount.querySelectorAll(".cancel-enc-btn").forEach((b) => {
      b.onclick = () => { state.confirmKey = `CANCEL-${b.dataset.id}`; renderResepsionisPanel(mount); };
    });
    mount.querySelectorAll(".clear-confirm-btn").forEach((b) => {
      b.onclick = () => { state.confirmKey = null; renderResepsionisPanel(mount); };
    });
    mount.querySelectorAll(".confirm-cancel-enc-btn").forEach((b) => {
      b.onclick = async () => {
        try {
          await api(`/api/encounters/${b.dataset.id}/cancel`, { method: "POST", body: { reason: "Batal di loket" } });
          state.confirmKey = null;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(true, `Antrean ${b.dataset.id} dibatalkan dan kuota dokter dikembalikan.`);
        } catch (err) { setBanner(false, err.message); }
      };
    });
    const pf = document.getElementById("dbPatientFilter");
    if (pf) {
      pf.oninput = (e) => {
        state.dbPatientQuery = e.target.value;
        renderResepsionisPanel(mount);
        const ref = document.getElementById("dbPatientFilter");
        if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
      };
    }
    const dbPayerEl = document.getElementById("dbPayer");
    const syncSepField = () => {
      const val = dbPayerEl?.value || "UMUM";
      const wrap = document.getElementById("dbSepField");
      const inp = document.getElementById("dbSep");
      const lbl = document.getElementById("dbSepLabel");
      if (!wrap || !inp || !lbl) return;
      wrap.hidden = val === "UMUM";
      inp.required = val === "BPJS";
      lbl.textContent = val === "BPJS" ? "No. SEP BPJS (Wajib)" : "No. Guarantee Letter (opsional)";
    };
    if (dbPayerEl) {
      dbPayerEl.onchange = syncSepField;
      syncSepField();
    }
    const deskBookForm = document.getElementById("deskBookForm");
    if (deskBookForm) {
      deskBookForm.onsubmit = async (e) => {
        e.preventDefault();
        try {
          const res = await api("/api/encounters", {
            method: "POST",
            body: {
              patientId: document.getElementById("dbPatient").value,
              scheduleId: document.getElementById("dbSchedule").value,
              payerType: document.getElementById("dbPayer").value,
              sepNumber: document.getElementById("dbSep").value || undefined,
              chiefComplaint: document.getElementById("dbComplaint").value,
              autoCheckIn: true,
            },
          });
          state.deskNewPatientId = null;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(
            true,
            `Antrean ${res.data.queueNumber} tercatat dan langsung berstatus Check-In.`,
            "Masuk dengan akun Perawat (perawat@fonsvitae.org) di Stasiun Triase Poli untuk mencatat tanda vital pasien.",
          );
        } catch (err) { setBanner(false, err.message); }
      };
    }
    const mpiForm = document.getElementById("mpiForm");
    if (mpiForm) {
      mpiForm.onsubmit = async (e) => {
        e.preventDefault();
        try {
          const res = await api("/api/patients", {
            method: "POST",
            body: {
              fullName: document.getElementById("mpName").value,
              identityType: document.getElementById("mpIdType").value,
              nik: document.getElementById("mpNik").value,
              payerType: document.getElementById("mpPayer").value,
              bpjsNumber: document.getElementById("mpBpjs").value || null,
            },
          });
          state.deskNewPatientId = res.data.patientId;
          state.deskFormMode = "queue";
          await refreshRoleData();
          setBanner(
            true,
            `Pasien baru tersimpan dengan No. RM ${res.data.patientId}.`,
            "Pasien sudah otomatis dipilih pada formulir Daftar Antrean Kunjungan. Pilih poliklinik lalu klik Daftarkan & Check-In Langsung.",
          );
        } catch (err) { setBanner(false, err.message); }
      };
    }
  } else {
    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-card">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">Kasir Pembayaran &amp; Tagihan Pasien</h2>
            <span class="badge badge-neutral">${state.cache.invoices.length} Tagihan</span>
          </div>
          <p class="section-sub">Rincian otomatis konsultasi, penunjang, obat, serta cakupan penjamin Umum, BPJS, dan Asuransi Internasional.</p>
        </div>
        <div class="toolbar-inline">
          <label for="cashierMethodSelect" class="field-hint" style="font-weight:700">Metode Terima Bayar:</label>
          <select id="cashierMethodSelect">
            <option value="QRIS" ${state.cashierMethod === "QRIS" ? "selected" : ""}>QRIS Instan</option>
            <option value="CARD" ${state.cashierMethod === "CARD" ? "selected" : ""}>Kartu Kredit / Debit (Visa/Mastercard)</option>
            <option value="VA" ${state.cashierMethod === "VA" ? "selected" : ""}>Virtual Account Bank</option>
            <option value="INSURANCE_GL" ${state.cashierMethod === "INSURANCE_GL" ? "selected" : ""}>Guarantee Letter Asuransi</option>
            <option value="TUNAI" ${state.cashierMethod === "TUNAI" ? "selected" : ""}>Tunai</option>
          </select>
        </div>
        ${state.cache.invoices.length === 0 ? `<div class="empty-state"><h3>Belum Ada Tagihan Masuk</h3><p>Tagihan muncul otomatis setelah Instalasi Farmasi menyelesaikan penyerahan obat pasien.</p></div>` : `
          <table class="billing-table">
            <thead>
              <tr><th>ID Tagihan</th><th>Pasien</th><th>Penjamin</th><th>Total Bruto</th><th>Bayar Pasien</th><th>Status</th><th class="col-right">Aksi</th></tr>
            </thead>
            <tbody>
              ${state.cache.invoices.map((inv) => `
                <tr>
                  <td data-label="ID"><span class="mono">${esc(inv.invoiceId)}</span>${inv.receiptNumber ? `<div class="field-hint">${esc(inv.receiptNumber)}</div>` : ""}</td>
                  <td data-label="Pasien">${esc(inv.patientId)}<div class="field-hint">${esc(inv.drugName)}</div></td>
                  <td data-label="Penjamin"><strong>${esc(inv.payerType)}</strong></td>
                  <td data-label="Bruto" class="num">${fmtRp(inv.totalAmountIdr)}</td>
                  <td data-label="Bayar Pasien" class="num"><strong>${fmtRp(inv.patientPayableIdr)}</strong></td>
                  <td data-label="Status">${statusBadge(inv.status)}</td>
                  <td data-label="Aksi" class="col-right">
                    ${inv.status === "UNPAID"
                      ? (state.confirmKey === `PAY-${inv.invoiceId}`
                        ? `<button type="button" class="btn-inline confirm-pay-inv-btn" data-id="${esc(inv.invoiceId)}" data-amt="${inv.patientPayableIdr}">Konfirmasi ${esc(state.cashierMethod)}</button> <button type="button" class="btn-utility clear-confirm-btn">Batal</button>`
                        : `<button type="button" class="btn-inline pay-inv-btn" data-id="${esc(inv.invoiceId)}">Terima ${esc(state.cashierMethod)}</button>`)
                      : inv.receiptNumber
                        ? `<button type="button" class="btn-utility cashier-print-btn" data-id="${esc(inv.invoiceId)}">${ICONS.printer}<span>Kuitansi</span></button>`
                        : `<span class="field-hint">${esc(inv.paymentMethod || "-")}</span>`}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        `}
      </div>
    `;
    bindWorkflowRibbon(mount);
    const ms = document.getElementById("cashierMethodSelect");
    if (ms) ms.onchange = (e) => { state.cashierMethod = e.target.value; renderResepsionisPanel(mount); };
    mount.querySelectorAll(".pay-inv-btn").forEach((b) => {
      b.onclick = () => { state.confirmKey = `PAY-${b.dataset.id}`; renderResepsionisPanel(mount); };
    });
    mount.querySelectorAll(".clear-confirm-btn").forEach((b) => {
      b.onclick = () => { state.confirmKey = null; renderResepsionisPanel(mount); };
    });
    mount.querySelectorAll(".confirm-pay-inv-btn").forEach((b) => {
      b.onclick = async () => {
        try {
          const res = await api(`/api/billing/invoices/${b.dataset.id}/pay`, {
            method: "POST",
            body: { paymentMethod: state.cashierMethod, tenderedAmountIdr: Number(b.dataset.amt) },
          });
          state.confirmKey = null;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(
            true,
            `Pembayaran ${res.data.invoiceId} lunas via ${res.data.paymentMethod}. Nomor Kuitansi: ${res.data.receiptNumber}.`,
            "Alur kunjungan selesai (5/5). Status pasien otomatis berubah menjadi Lunas.",
          );
        } catch (err) { setBanner(false, err.message); }
      };
    });
    mount.querySelectorAll(".cashier-print-btn").forEach((b) => {
      b.onclick = () => {
        const inv = state.cache.invoices.find((i) => i.invoiceId === b.dataset.id);
        if (!inv) return;
        printDocumentHtml("Fons Vitae Foundation · Kuitansi Resmi", `
          <p><strong>No. Kuitansi:</strong> ${esc(inv.receiptNumber || "-")}</p>
          <p><strong>ID Tagihan:</strong> ${esc(inv.invoiceId)} · <strong>Pasien:</strong> ${esc(inv.patientId)}</p>
          <p><strong>Rincian:</strong> ${esc(inv.drugName || "Konsultasi & Farmasi")}</p>
          <p><strong>Penjamin:</strong> ${esc(inv.payerType)} · <strong>Metode:</strong> ${esc(inv.paymentMethod || "-")}</p>
          <p><strong>Total Bruto:</strong> ${fmtRp(inv.totalAmountIdr)} · <strong>Dibayar Pasien:</strong> ${fmtRp(inv.patientPayableIdr)}</p>
          <p><strong>Status:</strong> LUNAS</p>
        `);
      };
    });
  }
}

// =========================================================================
// ROLE 4: PERAWAT POLI (TRIASE & TANDA VITAL NEWS2)
// =========================================================================
function computeLiveNews2Preview({ sys, dia, hr, rr, temp, spo2, wt, ht, pain }) {
  let score = 0;
  if (rr <= 8 || rr >= 25) score += 3; else if (rr >= 21) score += 2; else if (rr <= 11) score += 1;
  if (spo2 <= 91) score += 3; else if (spo2 <= 93) score += 2; else if (spo2 <= 95) score += 1;
  if (sys <= 90 || sys >= 220) score += 3; else if (sys <= 100) score += 2; else if (sys <= 110) score += 1;
  if (hr <= 40 || hr >= 131) score += 3; else if (hr >= 111) score += 2; else if (hr <= 50 || hr >= 91) score += 1;
  if (temp <= 35.0) score += 3; else if (temp >= 39.1) score += 2; else if (temp <= 36.0 || temp >= 38.1) score += 1;
  const map = Math.round((sys + 2 * dia) / 3);
  const bmi = wt > 0 && ht > 40 ? (wt / ((ht / 100) ** 2)).toFixed(1) : "-";
  let level = "HIJAU_NORMAL";
  let cls = "";
  if (score >= 7 || spo2 <= 91 || sys <= 90) { level = "MERAH_KRITIS"; cls = "is-crit"; }
  else if (score >= 5 || pain >= 7) { level = "KUNING_WASPADA"; cls = "is-warn"; }
  return { score, map, bmi, level, cls };
}

function renderPerawatPanel(mount) {
  if (state.activeTab === "acute") {
    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="form-stack" style="gap:20px">
        ${renderIgdBoardCard({ editable: true })}
        ${renderIbsBoardCard({ editable: true })}
        ${renderBedBoardCard({ editable: true })}
      </div>
    `;
    bindWorkflowRibbon(mount);
    bindBedStatusButtons(mount);
    bindIbsChecklists(mount);
    return;
  }

  const waiting = state.cache.encounters.filter((e) => e.status === "CHECKED_IN");
  const done = state.cache.encounters.filter((e) => e.status !== "CHECKED_IN");
  const target = waiting.find((e) => e.encounterId === state.selectedEncounterId) || waiting[0] || null;
  if (target) state.selectedEncounterId = target.encounterId;

  mount.innerHTML = `
    ${clinicalWorkflowRibbonHtml()}
    ${feedbackHtml()}
    <div class="bento-grid-2">
      <div class="form-stack" style="gap:20px">
        <div class="bento-card">
          <div class="section-head">
            <div class="section-title-row">
              <h2 class="section-title">Antrean Triase · ${esc(state.user.unitName)}</h2>
              <span class="badge badge-pending">${waiting.length} Menunggu</span>
            </div>
            <p class="section-sub">Pasien yang sudah check-in di loket dan siap dilakukan asesmen tanda vital awal.</p>
          </div>
          ${waiting.length === 0 ? `<div class="empty-state"><h3>Semua Pasien Sudah Di-Triase</h3><p>Menunggu pasien baru Check-In dari loket Resepsionis.</p></div>` : `
            <div class="ledger-list">
              ${waiting.map((e) => `
                <div class="ledger-row ${target?.encounterId === e.encounterId ? "is-selected" : ""}">
                  <div class="ledger-main">
                    <div class="ledger-title"><span class="code-chip">${esc(e.queueNumber)}</span> ${esc(e.patientName)} ${statusBadge(e.status)}</div>
                    <div class="ledger-meta">Keluhan: ${esc(e.chiefComplaint || "-")} · No. RM: ${esc(e.patientId)}</div>
                  </div>
                  <button type="button" class="btn-inline pick-triage-btn" data-id="${esc(e.encounterId)}">Pilih</button>
                </div>
              `).join("")}
            </div>
          `}
        </div>

        ${done.length > 0 ? `
          <div class="bento-card">
            <div class="section-head"><h2 class="section-title">Selesai Triase Hari Ini</h2></div>
            <div class="ledger-list">
              ${done.map((e) => `
                <div class="ledger-row">
                  <div class="ledger-main">
                    <div class="ledger-title"><span class="code-chip">${esc(e.queueNumber)}</span> ${esc(e.patientName)} ${statusBadge(e.status)}</div>
                    <div class="ledger-meta">${e.triage ? `NEWS2: ${esc(e.triage.assessment.news2Score)} · TD ${esc(e.triage.systolicBp)}/${esc(e.triage.diastolicBp)} · Alergi: ${e.triage.allergies.length ? e.triage.allergies.map(esc).join(", ") : "Tidak ada"}` : ""}</div>
                  </div>
                  ${e.triage ? statusBadge(e.triage.assessment.acuityLevel) : ""}
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </div>

      <div class="bento-card">
        <div class="section-head">
          <h2 class="section-title">Form Asesmen Awal &amp; Skor NEWS2 Live</h2>
          <p class="section-sub">${target ? `Pasien aktif: ${esc(target.patientName)} (${esc(target.queueNumber)})` : "Pilih pasien di sebelah kiri untuk memulai asesmen."}</p>
        </div>
        ${target ? `
          <div id="news2PreviewBar" class="news2-live-bar">
            <div>
              <strong style="font-size:0.86rem">Kalkulasi NEWS2 Langsung: <span id="news2Val" class="num">0</span></strong>
              <div class="field-hint">IMT: <span id="bmiVal" class="num">22.8</span> · MAP: <span id="mapVal" class="num">97</span> mmHg</div>
            </div>
            <div id="news2Badge">${statusBadge("HIJAU_NORMAL")}</div>
          </div>
          <form id="triageForm" class="form-stack">
            <div class="form-row-3">
              <div class="field"><label for="trSys">TD Sistolik (mmHg)</label><input id="trSys" type="number" value="128" required /></div>
              <div class="field"><label for="trDia">TD Diastolik (mmHg)</label><input id="trDia" type="number" value="82" required /></div>
              <div class="field"><label for="trHr">Nadi (x/menit)</label><input id="trHr" type="number" value="88" required /></div>
            </div>
            <div class="form-row-3">
              <div class="field"><label for="trRr">Laju Napas (x/mnt)</label><input id="trRr" type="number" value="19" required /></div>
              <div class="field"><label for="trTemp">Suhu Tubuh (°C)</label><input id="trTemp" type="number" step="0.1" value="37.4" required /></div>
              <div class="field"><label for="trSpo2">SpO2 (%)</label><input id="trSpo2" type="number" value="98" required /></div>
            </div>
            <div class="form-row-3">
              <div class="field"><label for="trWt">Berat Badan (kg)</label><input id="trWt" type="number" value="62" /></div>
              <div class="field"><label for="trHt">Tinggi Badan (cm)</label><input id="trHt" type="number" value="165" /></div>
              <div class="field"><label for="trPain">Skala Nyeri (0-10)</label><input id="trPain" type="number" min="0" max="10" value="3" /></div>
            </div>
            <div class="field"><label for="trAllergy">Alergi Obat Terverifikasi (pisah koma)</label><input id="trAllergy" placeholder="contoh: Penisilin, NSAID" /></div>
            <div class="field"><label for="trNotes">Catatan Asuhan Keperawatan</label><textarea id="trNotes" placeholder="Hasil observasi awal perawat..."></textarea></div>
            <button type="submit" class="btn-primary">Simpan Triase &amp; Teruskan ke Dokter</button>
          </form>
        ` : `<div class="empty-state"><h3>Belum Ada Pasien Dipilih</h3><p>Pilih pasien yang sedang menunggu triase untuk mengisi tanda vital.</p></div>`}
      </div>
    </div>
  `;
  bindWorkflowRibbon(mount);
  mount.querySelectorAll(".pick-triage-btn").forEach((b) => {
    b.onclick = () => { state.selectedEncounterId = b.dataset.id; renderCurrentPanel(); };
  });
  const form = document.getElementById("triageForm");
  if (form && target) {
    const updateNews2Preview = () => {
      const calc = computeLiveNews2Preview({
        sys: Number(document.getElementById("trSys").value || 120),
        dia: Number(document.getElementById("trDia").value || 80),
        hr: Number(document.getElementById("trHr").value || 80),
        rr: Number(document.getElementById("trRr").value || 18),
        temp: Number(document.getElementById("trTemp").value || 36.8),
        spo2: Number(document.getElementById("trSpo2").value || 98),
        wt: Number(document.getElementById("trWt").value || 62),
        ht: Number(document.getElementById("trHt").value || 165),
        pain: Number(document.getElementById("trPain").value || 0),
      });
      const bar = document.getElementById("news2PreviewBar");
      if (bar) bar.className = `news2-live-bar ${calc.cls}`;
      document.getElementById("news2Val").textContent = String(calc.score);
      document.getElementById("bmiVal").textContent = String(calc.bmi);
      document.getElementById("mapVal").textContent = String(calc.map);
      document.getElementById("news2Badge").innerHTML = statusBadge(calc.level);
    };
    ["trSys", "trDia", "trHr", "trRr", "trTemp", "trSpo2", "trWt", "trHt", "trPain"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.oninput = updateNews2Preview;
    });
    updateNews2Preview();

    form.onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await api(`/api/encounters/${target.encounterId}/triage`, {
          method: "POST",
          body: {
            systolicBp: Number(document.getElementById("trSys").value),
            diastolicBp: Number(document.getElementById("trDia").value),
            heartRate: Number(document.getElementById("trHr").value),
            respiratoryRate: Number(document.getElementById("trRr").value),
            temperatureC: Number(document.getElementById("trTemp").value),
            spo2Pct: Number(document.getElementById("trSpo2").value),
            weightKg: Number(document.getElementById("trWt").value),
            heightCm: Number(document.getElementById("trHt").value),
            painScale: Number(document.getElementById("trPain").value),
            allergies: document.getElementById("trAllergy").value,
            nursingNotes: document.getElementById("trNotes").value,
          },
        });
        const a = res.data.triage.assessment;
        await refreshRoleData();
        renderRoleTabs();
        setBanner(
          true,
          `Triase selesai. Skor NEWS2 = ${a.news2Score} (${a.priorityLabel}) · IMT = ${a.bmi ?? "-"} · MAP = ${a.mapMmHg} mmHg.`,
          "Masuk dengan akun Dokter Poli (dokter@fonsvitae.org) di menu Antrean & SOAP untuk pemeriksaan dan penulisan E-Resep.",
        );
      } catch (err) { setBanner(false, err.message); }
    };
  }
}

// =========================================================================
// ROLE 5: DOKTER (CPPT/SOAP + MULTI-ITEM E-RESEP + KLARIFIKASI)
// =========================================================================
function renderDokterPanel(mount) {
  const waitingConsult = state.cache.encounters.filter((e) =>
    ["TRIAGE_DONE", "IN_CONSULTATION", "NEEDS_CLARIFICATION"].includes(e.status),
  );
  const sentToPharmacy = state.cache.encounters.filter((e) =>
    ["PHARMACY_REVIEW", "READY_FOR_PAYMENT", "DISPENSED", "PAID"].includes(e.status),
  );
  const selectableEncs = [...waitingConsult, ...sentToPharmacy];
  const activeEnc =
    selectableEncs.find((e) => e.encounterId === state.selectedEncounterId) ||
    waitingConsult[0] ||
    sentToPharmacy[0] ||
    null;
  if (activeEnc) state.selectedEncounterId = activeEnc.encounterId;

  if (state.activeTab === "consult") {
    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-grid-2">
        <div class="form-stack" style="gap:20px">
          <div class="bento-card">
            <div class="section-head">
              <div class="section-title-row">
                <h2 class="section-title">Menunggu Diperiksa · ${state.doctorAllUnits ? "Semua Poliklinik (Darurat)" : esc(state.user.unitName)}</h2>
                <span class="badge ${waitingConsult.length > 0 ? "badge-pending" : "badge-dispensed"}">${waitingConsult.length} Pasien</span>
              </div>
              <p class="section-sub">Pasien yang sudah selesai triase Perawat dan membutuhkan pemeriksaan SOAP serta E-Resep.</p>
              <div style="margin-top:8px">
                <button type="button" id="toggleDocAllUnitsBtn" class="filter-pill ${state.doctorAllUnits ? "is-active" : ""}">
                  ${state.doctorAllUnits ? "Kembali ke Poli Saya" : "Mode Darurat Lintas Poli (Break-Glass)"}
                </button>
              </div>
            </div>
            ${waitingConsult.length === 0 ? `
              <div class="empty-state">
                <h3>Tidak Ada Pasien Menunggu</h3>
                <p>Semua pasien yang selesai triase sudah diperiksa. Pasien baru akan muncul otomatis setelah Perawat menyimpan triase.</p>
              </div>
            ` : `
              <div class="ledger-list">
                ${waitingConsult.map((e) => `
                  <div class="ledger-row ${activeEnc?.encounterId === e.encounterId ? "is-selected" : ""}">
                    <div class="ledger-main">
                      <div class="ledger-title"><span class="code-chip">${esc(e.queueNumber)}</span> ${esc(e.patientName)} ${statusBadge(e.status)}</div>
                      <div class="ledger-meta">
                        ${e.triage ? `TD ${e.triage.systolicBp}/${e.triage.diastolicBp} · Suhu ${e.triage.temperatureC}°C · SpO2 ${e.triage.spo2Pct}% · NEWS2 ${e.triage.assessment.news2Score}` : ""}
                      </div>
                    </div>
                    <button type="button" class="btn-inline pick-doc-enc" data-id="${esc(e.encounterId)}">Periksa</button>
                  </div>
                `).join("")}
              </div>
            `}
          </div>

          ${sentToPharmacy.length > 0 ? `
            <div class="bento-card">
              <div class="section-head">
                <div class="section-title-row">
                  <h2 class="section-title">Sudah Diteruskan ke Farmasi / Selesai</h2>
                  <span class="badge badge-neutral">${sentToPharmacy.length} Pasien</span>
                </div>
                <p class="section-sub">Kunjungan yang sudah memiliki resep dan sedang diproses Apoteker atau sudah selesai.</p>
              </div>
              <div class="ledger-list">
                ${sentToPharmacy.map((e) => `
                  <div class="ledger-row ${activeEnc?.encounterId === e.encounterId ? "is-selected" : ""}">
                    <div class="ledger-main">
                      <div class="ledger-title"><span class="code-chip">${esc(e.queueNumber)}</span> ${esc(e.patientName)} ${statusBadge(e.status)}</div>
                      <div class="ledger-meta">${esc(encounterStageHint(e.status))}</div>
                    </div>
                    <button type="button" class="btn-utility pick-doc-enc" data-id="${esc(e.encounterId)}">Lihat</button>
                  </div>
                `).join("")}
              </div>
            </div>
          ` : ""}

          ${activeEnc?.triage ? `
            <div class="bento-card">
              <div class="section-head">
                <div class="section-title-row">
                  <h2 class="section-title">Ringkasan Tanda Vital · ${esc(activeEnc.patientName)}</h2>
                  ${statusBadge(activeEnc.triage.assessment.acuityLevel)}
                </div>
                <p class="section-sub">Hasil asesmen awal oleh ${esc(activeEnc.triage.nurseName || "Perawat Poli")}</p>
              </div>
              <div class="mini-stat-grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
                <div class="mini-stat"><strong>${activeEnc.triage.systolicBp}/${activeEnc.triage.diastolicBp}</strong><span>Tekanan Darah (mmHg)</span></div>
                <div class="mini-stat"><strong>${activeEnc.triage.heartRate} bpm</strong><span>Denyut Nadi</span></div>
                <div class="mini-stat"><strong>${activeEnc.triage.temperatureC}°C</strong><span>Suhu Tubuh</span></div>
                <div class="mini-stat"><strong>${activeEnc.triage.spo2Pct}%</strong><span>Saturasi Oksigen (SpO2)</span></div>
              </div>
              ${activeEnc.triage.nursingNotes ? `<p class="field-hint" style="margin:12px 0 0"><strong>Catatan Perawat:</strong> ${esc(activeEnc.triage.nursingNotes)}</p>` : ""}
            </div>
          ` : ""}
        </div>

        <div class="bento-card">
          ${activeEnc ? `
            <div class="section-head">
              <div class="section-title-row">
                <h2 class="section-title">CPPT / SOAP · ${esc(activeEnc.patientName)}</h2>
                <button type="button" id="jumpErxDirectBtn" class="btn-utility">Buka Tab E-Resep</button>
              </div>
              <p class="section-sub">No. RM ${esc(activeEnc.patientId)} · Status: ${esc(encounterStageHint(activeEnc.status))}</p>
            </div>
            ${activeEnc.triage?.allergies?.length ? `
              <div class="alert-clinical">
                <strong>Peringatan Alergi Terverifikasi Perawat</strong>
                Pasien memiliki alergi: <b>${esc(activeEnc.triage.allergies.join(", "))}</b>. Pemeriksaan keamanan obat akan otomatis memblokir golongan obat terkait saat peresepan.
              </div>
            ` : ""}
            <form id="soapForm" class="form-stack">
              ${activeEnc.clinicId !== state.user.unitId ? `
                <div class="alert-clinical" style="margin-bottom:4px">
                  <strong>Akses Darurat Lintas Poli (Break-Glass)</strong>
                  Pasien ini terdaftar di <b>${esc(activeEnc.clinicName)}</b>. Penyimpanan SOAP wajib menyertakan alasan klinis dan tercatat permanen di Audit Trail SHA-256.
                  <div class="field" style="margin-top:8px">
                    <label for="cpBreakGlassReason">Alasan Klinis Break-Glass (Wajib)</label>
                    <input id="cpBreakGlassReason" required placeholder="Contoh: Dokter jaga pengganti darurat / konsul cito" />
                  </div>
                </div>
              ` : ""}
              <div class="field"><label for="cpSubj">Subjective (Keluhan Utama)</label><textarea id="cpSubj" required>${esc(activeEnc.clinicalRecord?.subjective || activeEnc.chiefComplaint || "")}</textarea></div>
              <div class="field"><label for="cpObj">Objective (Pemeriksaan Fisik)</label><input id="cpObj" value="${esc(activeEnc.clinicalRecord?.objective || "Keadaan umum baik, kesadaran compos mentis")}" /></div>
              <div class="form-row-2">
                <div class="field"><label for="cpIcd">Kode ICD-10</label><input id="cpIcd" value="${esc(activeEnc.clinicalRecord?.diagnosisCode || "J06.9")}" required /></div>
                <div class="field"><label for="cpDiag">Nama Diagnosis</label><input id="cpDiag" value="${esc(activeEnc.clinicalRecord?.diagnosisName || "Infeksi Saluran Pernapasan Akut")}" required /></div>
              </div>
              <div class="field"><label for="cpPlan">Rencana Terapi &amp; Edukasi</label><input id="cpPlan" value="${esc(activeEnc.clinicalRecord?.plan || "Terapi oral + istirahat cukup, kontrol 3 hari bila keluhan menetap")}" /></div>
              <div class="form-row-2">
                <div class="field">
                  <label for="cpLab">Order Penunjang (Lab / Radiologi)</label>
                  <select id="cpLab">
                    <option value="">Tanpa Penunjang</option>
                    <option value="Darah Rutin">Cek Darah Rutin (+Rp 65.000)</option>
                    <option value="Darah Rutin,Foto Thorax">Darah Rutin + Foto Thorax (+Rp 130.000)</option>
                    <option value="Kimia Darah &amp; Gula Puasa">Kimia Darah &amp; Gula Puasa (+Rp 65.000)</option>
                  </select>
                </div>
                <div class="field">
                  <label for="cpFollowUp">Jadwal Kontrol Ulang</label>
                  <input id="cpFollowUp" type="date" value="${esc(activeEnc.clinicalRecord?.followUpDate || defaultFollowUpDate(7))}" />
                </div>
              </div>
              <div class="field">
                <label for="cpSickDays">Surat Keterangan Sakit (Hari Istirahat · 0 jika tidak perlu)</label>
                <input id="cpSickDays" type="number" min="0" max="14" value="${Number(activeEnc.clinicalRecord?.sickLeaveDays || 0)}" />
              </div>
              <div>
                <button type="button" id="toggleOdontogramBtn" class="btn-utility" style="margin-bottom:8px">
                  ${state.showOdontogram || activeEnc.clinicId === "POLI-GIGI" ? "Sembunyikan Odontogram 32 Gigi" : "Buka Odontogram Digital 32 Gigi (FDI)"}
                </button>
                ${(state.showOdontogram || activeEnc.clinicId === "POLI-GIGI")
                  ? renderOdontogramHtml(
                      Object.keys(state.draftOdontogram || {}).length > 0
                        ? state.draftOdontogram
                        : (activeEnc.clinicalRecord?.odontogram || {}),
                      { editable: true },
                    )
                  : ""}
              </div>
              <div style="display:flex;flex-direction:column;gap:8px">
                <button type="submit" class="btn-primary" style="width:100%">Simpan CPPT &amp; Lanjut Tulis E-Resep</button>
                <button type="button" id="soapCompleteNoRxBtn" class="btn-secondary" style="width:100%">Selesai Tanpa Obat (Langsung ke Kasir)</button>
              </div>
            </form>
          ` : `<div class="empty-state"><h3>Belum Ada Pasien Selesai Triase</h3><p>Pasien akan muncul otomatis setelah Perawat menyelesaikan Asesmen Awal.</p></div>`}
        </div>
      </div>
    `;
    bindWorkflowRibbon(mount);
    const toggleAllUnits = document.getElementById("toggleDocAllUnitsBtn");
    if (toggleAllUnits) {
      toggleAllUnits.onclick = async () => {
        state.doctorAllUnits = !state.doctorAllUnits;
        state.selectedEncounterId = null;
        await refreshRoleData();
        renderRoleTabs();
        renderCurrentPanel();
      };
    }
    const jumpErxBtn = document.getElementById("jumpErxDirectBtn");
    if (jumpErxBtn) {
      jumpErxBtn.onclick = () => {
        state.activeTab = "erx";
        state.lastFeedback = null;
        renderRoleTabs();
        renderCurrentPanel();
      };
    }
    mount.querySelectorAll(".pick-doc-enc").forEach((b) => {
      b.onclick = () => {
        state.selectedEncounterId = b.dataset.id;
        state.draftOdontogram = {};
        renderCurrentPanel();
      };
    });
    const toggleOdonto = document.getElementById("toggleOdontogramBtn");
    if (toggleOdonto) {
      toggleOdonto.onclick = () => {
        state.showOdontogram = !state.showOdontogram;
        renderCurrentPanel();
      };
    }
    mount.querySelectorAll(".odonto-tooth").forEach((btn) => {
      btn.onclick = () => {
        if (!activeEnc) return;
        const base = Object.keys(state.draftOdontogram || {}).length > 0
          ? { ...state.draftOdontogram }
          : { ...(activeEnc.clinicalRecord?.odontogram || {}) };
        const nextCond = cycleToothCondition(base[btn.dataset.tooth] || "NORMAL");
        if (nextCond === "NORMAL") delete base[btn.dataset.tooth];
        else base[btn.dataset.tooth] = nextCond;
        state.draftOdontogram = base;
        renderCurrentPanel();
      };
    });
    const submitSoap = async ({ completeWithoutRx = false } = {}) => {
      try {
        const rawLabs = document.getElementById("cpLab").value;
        const labOrders = rawLabs ? rawLabs.split(",").map((s) => s.trim()).filter(Boolean) : [];
        const isCrossUnit = activeEnc.clinicId !== state.user.unitId;
        const breakGlassReason = document.getElementById("cpBreakGlassReason")?.value?.trim() || "";
        const odontoMap = Object.keys(state.draftOdontogram || {}).length > 0
          ? state.draftOdontogram
          : (activeEnc.clinicalRecord?.odontogram || null);
        await api(`/api/encounters/${activeEnc.encounterId}/consultation`, {
          method: "POST",
          body: {
            subjective: document.getElementById("cpSubj").value,
            objective: document.getElementById("cpObj").value,
            diagnosisCode: document.getElementById("cpIcd").value,
            diagnosisName: document.getElementById("cpDiag").value,
            plan: document.getElementById("cpPlan").value,
            labOrders,
            odontogram: odontoMap,
            followUpDate: document.getElementById("cpFollowUp").value || null,
            sickLeaveDays: Number(document.getElementById("cpSickDays").value || 0),
            completeWithoutRx,
            ...(isCrossUnit ? { breakGlass: true, breakGlassReason } : {}),
          },
        });
        state.draftOdontogram = {};
        await refreshRoleData();
        if (!completeWithoutRx) state.activeTab = "erx";
        renderRoleTabs();
        setBanner(
          true,
          completeWithoutRx
            ? "CPPT/SOAP tersimpan dan kunjungan selesai tanpa resep. Tagihan konsultasi otomatis diterbitkan di Kasir."
            : `CPPT/SOAP${labOrders.length ? ` dan Order Penunjang (${labOrders.join(", ")})` : ""} tersimpan.`,
          completeWithoutRx
            ? "Pasien atau Resepsionis Kasir kini dapat menyelesaikan pembayaran konsultasi."
            : "Pilih obat untuk pasien di formulir E-Resep ini, isi 6 digit PIN Dokter, lalu klik Tanda Tangani & Kirim ke Farmasi.",
        );
      } catch (err) { setBanner(false, err.message); }
    };
    const soapForm = document.getElementById("soapForm");
    if (soapForm && activeEnc) {
      soapForm.onsubmit = async (e) => {
        e.preventDefault();
        await submitSoap({ completeWithoutRx: false });
      };
      const noRxBtn = document.getElementById("soapCompleteNoRxBtn");
      if (noRxBtn) {
        noRxBtn.onclick = async () => {
          await submitSoap({ completeWithoutRx: true });
        };
      }
    }
  } else if (state.activeTab === "erx") {
    const drugOpts = state.cache.inventory.map((d) => `<option value="${esc(d.drugCode)}">${esc(d.drugName)} (Stok: ${d.availableQty})</option>`).join("");
    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-grid-2">
        <div class="bento-card">
          <div class="section-head">
            <div class="section-title-row">
              <h2 class="section-title">E-Resep Multi-Obat</h2>
              <button type="button" id="backToSoapBtn" class="btn-utility">Kembali ke SOAP</button>
            </div>
            <p class="section-sub">Setiap resep diperiksa otomatis terhadap riwayat alergi dan interaksi antar-obat sebelum dikirim ke Instalasi Farmasi.</p>
          </div>
          <form id="erxForm" class="form-stack">
            <div class="form-row-2">
              <div class="field">
                <label for="rxEncSelect">Pasien / Kunjungan Aktif</label>
                <select id="rxEncSelect">
                  ${selectableEncs.map((e) => `<option value="${esc(e.encounterId)}|${esc(e.patientId)}" ${activeEnc?.encounterId === e.encounterId ? "selected" : ""}>${esc(e.patientName)} (${esc(e.patientId)} · ${esc(e.queueNumber)})</option>`).join("")}
                </select>
              </div>
              <div class="field">
                <label for="rxPin">PIN Tanda Tangan Elektronik Dokter</label>
                <div class="pw-wrap">
                  <input id="rxPin" type="password" inputmode="numeric" maxlength="6" placeholder="Masukkan 6 digit PIN TTE" autocomplete="off" required />
                  <button type="button" class="pw-toggle-btn" data-toggle-pw="rxPin" aria-label="Tampilkan PIN Dokter">Lihat</button>
                </div>
              </div>
            </div>

            <div id="rxItemsContainer" class="form-stack">
              ${state.draftRxItems.map((it, idx) => `
                <div class="rx-item-row">
                  <div class="field">
                    <label for="rxDrug_${idx}">Obat #${idx + 1}</label>
                    <select id="rxDrug_${idx}" class="rx-drug" data-idx="${idx}">${drugOpts}</select>
                  </div>
                  <div class="field">
                    <label for="rxQty_${idx}">Qty</label>
                    <input id="rxQty_${idx}" class="rx-qty" type="number" min="1" max="90" value="${it.qty}" data-idx="${idx}" />
                  </div>
                  <div class="field">
                    <label for="rxDosage_${idx}">Aturan Pakai</label>
                    <input id="rxDosage_${idx}" class="rx-dosage" value="${esc(it.dosage)}" data-idx="${idx}" />
                  </div>
                  ${state.draftRxItems.length > 1 ? `<button type="button" class="btn-danger-outline rm-rx-row" data-idx="${idx}">Hapus</button>` : ""}
                </div>
              `).join("")}
            </div>

            ${(state.cdssBlockReport?.allergyConflicts?.length || state.cdssBlockReport?.paediatricAlerts?.length) ? `
              <div class="cdss-override-box" id="cdssOverrideBox" role="alert">
                <strong>Blokir CDSS (HTTP 422): ${esc(state.cdssBlockReport.allergyConflicts?.[0]?.message || state.cdssBlockReport.paediatricAlerts?.[0]?.message)}</strong>
                <span class="field-hint">Disarankan mengganti obat ke alternatif aman / dosis pediatrik. Jika indikasi klinis darurat memaksa, centang override dan tuliskan alasan medis (tercatat di Audit SHA-256).</span>
                <label class="check-inline"><input type="checkbox" id="rxOverrideCheck" /> Saya mengonfirmasi override klinis CDSS</label>
                <input id="rxOverrideReason" type="text" placeholder="Alasan klinis wajib (mis. manfaat melebihi risiko, observasi ketat)" />
              </div>
            ` : ""}

            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button type="button" id="addRxItemBtn" class="btn-secondary">+ Tambah Obat</button>
              <button type="submit" class="btn-primary" style="flex:1">Tanda Tangani &amp; Kirim ke Farmasi</button>
            </div>
          </form>
        </div>

        <div class="bento-card">
          <div class="section-head"><h2 class="section-title">Riwayat Resep Hari Ini</h2></div>
          <div class="ledger-list">
            ${state.cache.prescriptions.slice().reverse().map((rx) => `
              <div class="ledger-row">
                <div class="ledger-main">
                  <div class="ledger-title"><span class="code-chip">${esc(rx.prescriptionId)}</span> v${rx.version || 1} ${statusBadge(rx.status)}</div>
                  <div class="ledger-meta">${esc(rx.patientId)} · ${(rx.items || []).map((i) => `${esc(i.drugName)} (${Number(i.qty)})`).join(", ")}</div>
                  ${rx.safetyReport?.interactions?.length ? `<div class="field-error">Peringatan Interaksi Obat (${esc(rx.safetyReport.interactions[0].severity)}${rx.safetyReport.interactions[0].source === "ACTIVE_THERAPY" ? " · Lintas Resep Aktif" : ""}): ${esc(rx.safetyReport.interactions[0].mechanism)}</div>` : ""}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
    bindWorkflowRibbon(mount);
    const backSoap = document.getElementById("backToSoapBtn");
    if (backSoap) {
      backSoap.onclick = () => { state.activeTab = "consult"; state.lastFeedback = null; renderRoleTabs(); renderCurrentPanel(); };
    }
    mount.querySelectorAll(".rx-drug").forEach((sel) => {
      sel.value = state.draftRxItems[Number(sel.dataset.idx)].drugCode;
      sel.onchange = () => {
        state.draftRxItems[Number(sel.dataset.idx)].drugCode = sel.value;
        if (state.cdssBlockReport) { state.cdssBlockReport = null; renderCurrentPanel(); }
      };
    });
    mount.querySelectorAll(".rx-qty").forEach((inp) => {
      inp.onchange = () => (state.draftRxItems[Number(inp.dataset.idx)].qty = Number(inp.value));
    });
    mount.querySelectorAll(".rx-dosage").forEach((inp) => {
      inp.onchange = () => (state.draftRxItems[Number(inp.dataset.idx)].dosage = inp.value);
    });
    mount.querySelectorAll(".rm-rx-row").forEach((btn) => {
      btn.onclick = () => { state.draftRxItems.splice(Number(btn.dataset.idx), 1); state.cdssBlockReport = null; renderCurrentPanel(); };
    });
    document.getElementById("addRxItemBtn").onclick = () => {
      state.draftRxItems.push({ drugCode: "DRUG-OMEP-20", qty: 10, dosage: "1x1 sebelum makan" });
      renderCurrentPanel();
    };
    document.getElementById("erxForm").onsubmit = async (e) => {
      e.preventDefault();
      const [encounterId, patientId] = (document.getElementById("rxEncSelect").value || "|RM-2026-00412").split("|");
      const overrideAllergy = Boolean(document.getElementById("rxOverrideCheck")?.checked);
      const overrideReason = (document.getElementById("rxOverrideReason")?.value || "").trim();
      try {
        const res = await api("/api/prescriptions", {
          method: "POST",
          body: {
            patientId,
            encounterId: encounterId || null,
            clinicalPin: document.getElementById("rxPin").value,
            items: state.draftRxItems,
            overrideAllergy,
            overrideReason,
          },
        });
        state.cdssBlockReport = null;
        await refreshRoleData();
        renderRoleTabs();
        const ddiWarn = res.data.safetyReport?.interactions?.length
          ? ` (Catatan interaksi obat: ${res.data.safetyReport.interactions[0].mechanism})`
          : "";
        setBanner(
          true,
          `E-Resep ${res.data.prescriptionId} (${res.data.items.length} obat) terkirim ke Farmasi.${ddiWarn}`,
          "Masuk dengan akun Apoteker (apoteker@fonsvitae.org) di menu Telaah & Dispense untuk menyerahkan obat via FEFO.",
        );
      } catch (err) {
        state.cdssBlockReport =
          err.code === "ALLERGY_CONTRAINDICATION" || err.code === "PAEDIATRIC_DOSE_WARNING"
            ? err.details
            : null;
        setBanner(false, err.message);
      }
    };
  } else if (state.activeTab === "diagnostics") {
    const diagList = state.cache.operations?.diagnostics || [];
    const patMap = new Map();
    [...(state.cache.patients || []), ...(state.cache.encounters || []), ...diagList].forEach((p) => {
      if (p.patientId && !patMap.has(p.patientId)) {
        patMap.set(p.patientId, p.fullName || p.patientName || p.patientId);
      }
    });
    const patOpts = Array.from(patMap.entries())
      .map(([id, name]) => `<option value="${esc(id)}">${esc(name)} (${esc(id)})</option>`)
      .join("");
    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-card">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">Hasil Pemeriksaan Laboratorium (LIS) &amp; Radiologi (RIS)</h2>
            <div style="display:flex;gap:8px;align-items:center">
              <span class="badge badge-neutral">${diagList.length} Pemeriksaan</span>
              <button type="button" id="toggleDiagFormBtn" class="btn-primary-sm">${state.showDiagForm ? "Tutup Form" : "+ Order Penunjang"}</button>
            </div>
          </div>
          <p class="section-sub">Buat permintaan baru atau verifikasi hasil penunjang diagnostik pasien sebelum diterbitkan ke Riwayat Medis Pasien.</p>
        </div>
        ${state.showDiagForm ? `
          <form id="createDiagForm" class="form-stack diag-create-form">
            <div class="form-row-2">
              <div class="field">
                <label for="dgPatient">Pasien</label>
                <select id="dgPatient" required>${patOpts}</select>
              </div>
              <div class="field">
                <label for="dgModality">Unit Penunjang</label>
                <select id="dgModality">
                  <option value="Laboratorium (LIS)">Laboratorium (LIS)</option>
                  <option value="Radiologi (CT/X-Ray)">Radiologi (CT/X-Ray)</option>
                </select>
              </div>
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="dgTestName">Nama Pemeriksaan</label>
                <input id="dgTestName" type="text" placeholder="mis. Darah Lengkap (CBC) & CRP" required />
              </div>
              <div class="field">
                <label for="dgFlag">Prioritas / Penanda</label>
                <select id="dgFlag">
                  <option value="NORMAL">Normal</option>
                  <option value="WATCH">Perlu Pantau (Watch)</option>
                  <option value="CRITICAL">Kritis (Cito)</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="dgSummary">Indikasi Klinis / Catatan Awal</label>
              <input id="dgSummary" type="text" placeholder="Opsional, mis. Evaluasi demam hari ke-3" />
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px">
              <button type="submit" class="btn-primary-sm">Kirim Order Penunjang</button>
            </div>
          </form>
        ` : ""}
        <div class="ledger-list">
          ${diagList.map((d) => `
            <div class="ledger-row">
              <div class="ledger-main">
                <div class="ledger-title">
                  <span class="code-chip">${esc(d.orderId)}</span> ${esc(d.testName)}
                  ${statusBadge(d.flag)}
                  ${d.status === "VERIFIED" ? `<span class="badge badge-dispensed">Terverifikasi</span>` : `<span class="badge badge-pending">Menunggu Verifikasi</span>`}
                </div>
                <div class="ledger-meta">${esc(d.modality)} · Pasien: <strong>${esc(d.patientName)}</strong> (${esc(d.patientId)})</div>
                <div class="ledger-meta" style="color:var(--ink-primary);margin-top:4px">${esc(d.summary)}</div>
              </div>
              <div class="ledger-actions">
                ${d.status !== "VERIFIED" ? `<button type="button" class="btn-inline verify-diag-btn" data-id="${esc(d.orderId)}">Verifikasi Hasil</button>` : `<span class="field-hint">${esc(d.verifiedBy || "")}</span>`}
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    bindWorkflowRibbon(mount);
    const toggleDg = document.getElementById("toggleDiagFormBtn");
    if (toggleDg) {
      toggleDg.onclick = () => { state.showDiagForm = !state.showDiagForm; renderCurrentPanel(); };
    }
    const createDg = document.getElementById("createDiagForm");
    if (createDg) {
      createDg.onsubmit = async (e) => {
        e.preventDefault();
        try {
          const res = await api("/api/hospital/diagnostics", {
            method: "POST",
            body: {
              patientId: document.getElementById("dgPatient").value,
              modality: document.getElementById("dgModality").value,
              testName: document.getElementById("dgTestName").value.trim(),
              flag: document.getElementById("dgFlag").value,
              summary: document.getElementById("dgSummary").value.trim(),
            },
          });
          state.showDiagForm = false;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(true, `Order penunjang ${res.data.orderId} (${res.data.testName}) berhasil dibuat.`);
        } catch (err) { setBanner(false, err.message); }
      };
    }
    mount.querySelectorAll(".verify-diag-btn").forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api(`/api/hospital/diagnostics/${btn.dataset.id}/verify`, { method: "POST", body: {} });
          await refreshRoleData();
          setBanner(true, `Hasil penunjang ${btn.dataset.id} berhasil diverifikasi dan disinkronkan ke Rekam Medis Pasien.`);
        } catch (err) { setBanner(false, err.message); }
      };
    });
  } else {
    const clarifyList = state.cache.prescriptions.filter((r) => r.status === "NEEDS_CLARIFICATION");
    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-card">
        <div class="section-head">
          <h2 class="section-title">Inbox Klarifikasi Resep dari Apoteker</h2>
          <p class="section-sub">Setiap revisi otomatis mengarsipkan versi sebelumnya dan menerbitkan versi baru agar riwayat klinis tetap utuh.</p>
        </div>
        ${clarifyList.length === 0 ? `<div class="empty-state"><h3>Tidak Ada Permintaan Klarifikasi</h3><p>Semua resep yang dikirim sedang diproses atau sudah diserahkan ke pasien.</p></div>` : `
          <div class="ledger-list">
            ${clarifyList.map((rx) => `
              <form class="ledger-row revise-rx-form" data-id="${esc(rx.prescriptionId)}" style="flex-direction:column;align-items:stretch;gap:10px">
                <div class="ledger-main">
                  <div class="ledger-title"><span class="code-chip">${esc(rx.prescriptionId)}</span> · ${esc(rx.patientId)} ${statusBadge(rx.status)}</div>
                  <div class="ledger-meta">Alasan Apoteker: <strong>${esc(rx.clarification?.reason || "-")}</strong></div>
                </div>
                <div class="rx-item-row">
                  <div class="field">
                    <label for="revDrug_${esc(rx.prescriptionId)}">Obat Pengganti</label>
                    <select id="revDrug_${esc(rx.prescriptionId)}" class="rev-drug">
                      ${state.cache.inventory.map((d) => `<option value="${esc(d.drugCode)}" ${d.drugCode === (rx.items?.[0]?.drugCode || "DRUG-PARA-500") ? "selected" : ""}>${esc(d.drugName)} (Stok: ${d.availableQty})</option>`).join("")}
                    </select>
                  </div>
                  <div class="field">
                    <label for="revQty_${esc(rx.prescriptionId)}">Qty</label>
                    <input id="revQty_${esc(rx.prescriptionId)}" class="rev-qty" type="number" min="1" max="90" value="${rx.items?.[0]?.qty || 10}" required />
                  </div>
                  <div class="field">
                    <label for="revDose_${esc(rx.prescriptionId)}">Aturan Pakai</label>
                    <input id="revDose_${esc(rx.prescriptionId)}" class="rev-dose" value="${esc(rx.items?.[0]?.dosage || "3x1 sesudah makan")}" required />
                  </div>
                  <button type="submit" class="btn-inline">Kirim Revisi v${(rx.version || 1) + 1}</button>
                </div>
              </form>
            `).join("")}
          </div>
        `}
      </div>
    `;
    bindWorkflowRibbon(mount);
    mount.querySelectorAll(".revise-rx-form").forEach((formEl) => {
      formEl.onsubmit = async (e) => {
        e.preventDefault();
        try {
          const res = await api(`/api/prescriptions/${formEl.dataset.id}/revise`, {
            method: "POST",
            body: {
              items: [{
                drugCode: formEl.querySelector(".rev-drug").value,
                qty: Number(formEl.querySelector(".rev-qty").value),
                dosage: formEl.querySelector(".rev-dose").value.trim(),
              }],
            },
          });
          await refreshRoleData();
          renderRoleTabs();
          setBanner(
            true,
            `Resep ${formEl.dataset.id} diarsipkan. Resep aktif baru: ${res.data.activeNew.prescriptionId} (v${res.data.activeNew.version}).`,
            "Masuk dengan akun Apoteker (apoteker@fonsvitae.org) untuk menelaah dan menyerahkan resep hasil revisi.",
          );
        } catch (err) { setBanner(false, err.message); }
      };
    });
  }
}

// =========================================================================
// ROLE 6: APOTEKER (TELAAH 7 BENAR, FEFO, E-ETIKET & INVENTORI)
// =========================================================================
function renderApotekerPanel(mount) {
  if (state.activeTab === "rxqueue") {
    const allRx = state.cache.prescriptions.slice().reverse();
    const pendingRx = allRx.filter((rx) => rx.status === "PENDING");
    const historyRx = allRx.filter((rx) => rx.status !== "PENDING");

    const renderRxRow = (rx) => `
      <div class="ledger-row" style="flex-direction:column;align-items:stretch;gap:10px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div class="ledger-main">
            <div class="ledger-title"><span class="code-chip">${esc(rx.prescriptionId)}</span> v${rx.version || 1} ${statusBadge(rx.status)}</div>
            <div class="ledger-meta">${esc(rx.patientId)} · ${(rx.items || []).map((i) => `${esc(i.drugName)} × ${Number(i.qty)} (${esc(i.dosage)})`).join(" + ")}</div>
            ${rx.safetyReport?.interactions?.length ? `<div class="field-error">Peringatan Interaksi Obat: ${esc(rx.safetyReport.interactions[0].mechanism)}</div>` : ""}
          </div>
          <div class="ledger-actions">
            ${rx.status === "PENDING" ? `
              <button type="button" class="btn-utility clarify-toggle-btn" data-id="${esc(rx.prescriptionId)}">Klarifikasi</button>
              <button type="button" class="btn-inline dispense-btn" data-id="${esc(rx.prescriptionId)}">Serahkan (FEFO)</button>
            ` : ""}
            ${rx.status === "DISPENSED" ? `<button type="button" class="btn-danger-outline return-toggle-btn" data-id="${esc(rx.prescriptionId)}">Retur Obat</button>` : ""}
          </div>
        </div>
        ${state.aptClarifyRxId === rx.prescriptionId ? `
          <form class="inline-action-panel clarify-inline-form" data-id="${esc(rx.prescriptionId)}">
            <div class="field">
              <label for="clarifyReason_${esc(rx.prescriptionId)}">Alasan Klarifikasi ke Dokter</label>
              <input id="clarifyReason_${esc(rx.prescriptionId)}" class="clarify-reason-input" type="text" value="Mohon konfirmasi interaksi atau dosis obat pada resep ini." required />
            </div>
            <div class="inline-action-row">
              <button type="submit" class="btn-inline">Kirim ke Inbox Dokter</button>
              <button type="button" class="btn-utility cancel-inline-btn">Batal</button>
            </div>
          </form>
        ` : ""}
        ${state.aptConfirmReturnId === rx.prescriptionId ? `
          <div class="inline-action-panel">
            <p class="field-hint" style="margin:0;color:var(--ink-primary)"><strong>Konfirmasi Retur:</strong> Stok batch akan dikembalikan ke gudang Farmasi dan tagihan Kasir yang belum lunas akan dibatalkan.</p>
            <div class="inline-action-row">
              <button type="button" class="btn-danger-outline confirm-return-btn" data-id="${esc(rx.prescriptionId)}">Ya, Proses Retur Obat</button>
              <button type="button" class="btn-utility cancel-inline-btn">Batal</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;

    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-grid-2">
        <div class="form-stack" style="gap:20px">
          <div class="bento-card">
            <div class="section-head">
              <div class="section-title-row">
                <h2 class="section-title">Antrean Telaah &amp; Penyerahan FEFO</h2>
                <span class="badge ${pendingRx.length > 0 ? "badge-pending" : "badge-dispensed"}">${pendingRx.length} Menunggu</span>
              </div>
              <p class="section-sub">Langkah 1: isi 6 digit PIN Apoteker di kotak verifikasi bawah. Langkah 2: klik Serahkan (FEFO) pada resep.</p>
            </div>

            <div class="pin-verify-bar ${state.aptPinAttention ? "is-attention" : ""}" id="aptPinBar">
              <div class="field">
                <label for="aptPin">Langkah 1 · PIN Verifikasi Apoteker (Wajib sebelum Serahkan)</label>
                <div class="pw-wrap">
                  <input id="aptPin" type="password" inputmode="numeric" maxlength="6" placeholder="Masukkan 6 digit PIN Apoteker" autocomplete="off" />
                  <button type="button" class="pw-toggle-btn" data-toggle-pw="aptPin" aria-label="Tampilkan PIN Apoteker">Lihat</button>
                </div>
              </div>
            </div>

            ${pendingRx.length === 0 ? `
              <div class="empty-state">
                <h3>Semua Resep Sudah Diproses</h3>
                <p>Resep baru dari Poliklinik Dokter akan muncul otomatis di bagian ini.</p>
              </div>
            ` : `
              <div class="ledger-list">
                ${pendingRx.map(renderRxRow).join("")}
              </div>
            `}
          </div>

          ${historyRx.length > 0 ? `
            <div class="bento-card">
              <div class="section-head">
                <div class="section-title-row">
                  <h2 class="section-title">Riwayat Resep Diproses</h2>
                  <span class="badge badge-neutral">${historyRx.length} Resep</span>
                </div>
              </div>
              <div class="ledger-list">
                ${historyRx.map(renderRxRow).join("")}
              </div>
            </div>
          ` : ""}
        </div>

        <div class="bento-card">
          <div class="section-head">
            <div class="section-title-row">
              <h2 class="section-title">Stiker E-Etiket Resmi (FEFO)</h2>
              ${state.lastDispenseEtiket.length > 0 ? `<button type="button" id="printEtiketBtn" class="btn-utility">${ICONS.printer}<span>Cetak E-Etiket</span></button>` : ""}
            </div>
            <p class="section-sub">Pemilihan batch dengan kedaluwarsa terdekat (FEFO) otomatis tercetak pada etiket pasien setelah obat diserahkan.</p>
          </div>
          ${state.lastDispenseEtiket.length === 0 ? `<div class="empty-state"><h3>Belum Ada E-Etiket Tercetak</h3><p>Isi PIN Apoteker di sebelah kiri lalu klik "Serahkan (FEFO)" untuk mencetak stiker E-Etiket digital.</p></div>` : `<div id="etiketPrintList">${state.lastDispenseEtiket.map((et) => `
            <div class="etiket-card">
              <h4>${esc(et.hospital)} · INSTALASI FARMASI</h4>
              <div><strong>Pasien:</strong> ${esc(et.patientName)} (${esc(et.patientId)})</div>
              <div><strong>Obat:</strong> ${esc(et.drugName)} · <strong>Jumlah:</strong> ${et.qty}</div>
              <div><strong>Aturan Pakai:</strong> ${esc(et.dosage)} (${esc(et.route)})</div>
              <div class="field-hint" style="margin-top:6px">Batch FEFO: <code>${esc(et.batchNo)}</code> · Exp: <code>${esc(et.expiryDate)}</code> · Apoteker: ${esc(et.pharmacist)}</div>
            </div>
          `).join("")}</div>`}
        </div>
      </div>
    `;
    bindWorkflowRibbon(mount);
    const printEtBtn = document.getElementById("printEtiketBtn");
    if (printEtBtn) {
      printEtBtn.onclick = () => {
        const html = document.getElementById("etiketPrintList")?.innerHTML || "";
        if (html) printDocumentHtml("Fons Vitae Foundation · E-Etiket Farmasi", html);
      };
    }
    const pinInput = document.getElementById("aptPin");
    if (pinInput) {
      pinInput.oninput = () => {
        if (state.aptPinAttention && pinInput.value.trim().length > 0) {
          state.aptPinAttention = false;
          document.getElementById("aptPinBar")?.classList.remove("is-attention");
        }
      };
      if (state.aptPinAttention) pinInput.focus();
    }
    mount.querySelectorAll(".dispense-btn").forEach((b) => {
      b.onclick = async () => {
        const pinEl = document.getElementById("aptPin");
        const pin = (pinEl?.value || "").trim();
        if (pin.length < 4) {
          state.aptPinAttention = true;
          setBanner(
            false,
            "PIN Verifikasi Apoteker belum diisi.",
            "Ketik 6 digit PIN Apoteker pada kotak Langkah 1 di atas daftar resep, lalu klik Serahkan (FEFO) kembali.",
          );
          return;
        }
        state.aptPinAttention = false;
        try {
          const res = await api(`/api/prescriptions/${b.dataset.id}/dispense`, {
            method: "POST",
            headers: { "Idempotency-Key": `UI-${b.dataset.id}` },
            body: { clinicalPin: pin },
          });
          state.lastDispenseEtiket = res.data.eEtiket || [];
          state.aptClarifyRxId = null;
          state.aptConfirmReturnId = null;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(
            true,
            `Resep ${b.dataset.id} diserahkan via FEFO dan E-Etiket resmi diterbitkan.`,
            "Tagihan otomatis dibuat. Selesaikan pembayaran di akun Resepsionis (resepsionis@fonsvitae.org, tab Kasir) atau langsung dari akun Pasien.",
          );
        } catch (err) {
          state.aptPinAttention = /pin/i.test(err.message);
          setBanner(false, err.message);
        }
      };
    });
    mount.querySelectorAll(".clarify-toggle-btn").forEach((b) => {
      b.onclick = () => {
        state.aptConfirmReturnId = null;
        state.aptClarifyRxId = state.aptClarifyRxId === b.dataset.id ? null : b.dataset.id;
        renderApotekerPanel(mount);
      };
    });
    mount.querySelectorAll(".return-toggle-btn").forEach((b) => {
      b.onclick = () => {
        state.aptClarifyRxId = null;
        state.aptConfirmReturnId = state.aptConfirmReturnId === b.dataset.id ? null : b.dataset.id;
        renderApotekerPanel(mount);
      };
    });
    mount.querySelectorAll(".cancel-inline-btn").forEach((b) => {
      b.onclick = () => {
        state.aptClarifyRxId = null;
        state.aptConfirmReturnId = null;
        renderApotekerPanel(mount);
      };
    });
    mount.querySelectorAll(".clarify-inline-form").forEach((formEl) => {
      formEl.onsubmit = async (e) => {
        e.preventDefault();
        const reason = formEl.querySelector(".clarify-reason-input")?.value?.trim();
        if (!reason) return;
        try {
          await api(`/api/prescriptions/${formEl.dataset.id}/clarify`, { method: "POST", body: { reason } });
          state.aptClarifyRxId = null;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(
            true,
            `Permintaan klarifikasi untuk ${formEl.dataset.id} telah dikirim ke Inbox Dokter.`,
            "Dokter (dokter@fonsvitae.org) akan meninjau di menu Inbox Klarifikasi dan menerbitkan resep revisi.",
          );
        } catch (err) { setBanner(false, err.message); }
      };
    });
    mount.querySelectorAll(".confirm-return-btn").forEach((b) => {
      b.onclick = async () => {
        try {
          await api(`/api/prescriptions/${b.dataset.id}/return`, {
            method: "POST",
            body: { reason: "Pasien membatalkan sebagian/seluruh penebusan" },
          });
          state.aptConfirmReturnId = null;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(true, `Retur ${b.dataset.id} selesai: batch stok dikembalikan dan tagihan Kasir dibatalkan.`);
        } catch (err) { setBanner(false, err.message); }
      };
    });
  } else {
    const iq = state.inventoryQuery.trim().toLowerCase();
    const invItems = state.cache.inventory.filter((d) => {
      if (!iq) return true;
      return d.drugName.toLowerCase().includes(iq) || d.drugCode.toLowerCase().includes(iq);
    });
    mount.innerHTML = `
      ${clinicalWorkflowRibbonHtml()}
      ${feedbackHtml()}
      <div class="bento-grid-2">
        <div class="bento-card">
          <div class="section-head">
            <div class="section-title-row">
              <h2 class="section-title">Inventori Farmasi Multi-Batch (FEFO)</h2>
              <span class="badge badge-neutral">${invItems.length} Formularium</span>
            </div>
            <p class="section-sub">Batch terurut berdasarkan tanggal kedaluwarsa terdekat; batch kedaluwarsa otomatis dilewati.</p>
          </div>
          <div class="toolbar-inline">
            <label for="invSearchInput" class="sr-only">Cari obat</label>
            <input type="search" id="invSearchInput" value="${esc(state.inventoryQuery)}" placeholder="Cari nama obat atau kode formularium..." />
          </div>
          <div class="stock-list">
            ${invItems.map((d) => {
              const pct = Math.min(100, Math.round((d.availableQty / 300) * 100));
              return `
                <div class="stock-item">
                  <div class="stock-head">
                    <strong>${esc(d.drugName)} <span class="mono">(${esc(d.drugCode)})</span></strong>
                    <span>${d.lowStock ? `<span class="badge badge-danger">Stok Menipis</span>` : ""} <strong class="num">${d.availableQty}</strong> ${esc(d.dosageForm)}</span>
                  </div>
                  <div class="stock-bar-track"><div class="stock-bar-fill ${d.lowStock ? "is-low" : ""}" style="width:${pct}%"></div></div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap">
                    ${(d.batches || []).map((b) => `<span class="batch-pill ${b.nearExpiry ? "is-exp" : ""}">${esc(b.batchNo)} · Exp ${esc(b.expiryDate)} · Qty ${b.qty}${b.nearExpiry ? " · Mendekati Exp" : ""}</span>`).join("")}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="bento-card">
          <div class="section-head"><h2 class="section-title">Penerimaan / Restock Batch Baru</h2></div>
          <form id="restockForm" class="form-stack">
            <div class="field">
              <label for="rsDrug">Pilih Obat</label>
              <select id="rsDrug">${state.cache.inventory.map((d) => `<option value="${esc(d.drugCode)}">${esc(d.drugName)}</option>`).join("")}</select>
            </div>
            <div class="form-row-2">
              <div class="field"><label for="rsBatch">No. Batch</label><input id="rsBatch" placeholder="BATCH-2027-..." required /></div>
              <div class="field"><label for="rsExp">Tanggal Kedaluwarsa</label><input id="rsExp" type="date" value="2028-06-30" required /></div>
            </div>
            <div class="field"><label for="rsQty">Jumlah Masuk</label><input id="rsQty" type="number" min="1" value="100" required /></div>
            <button type="submit" class="btn-primary">Simpan Restock ke Gudang Farmasi</button>
          </form>
        </div>
      </div>
    `;
    bindWorkflowRibbon(mount);
    const is = document.getElementById("invSearchInput");
    if (is) {
      is.oninput = (e) => {
        state.inventoryQuery = e.target.value;
        renderApotekerPanel(mount);
        const f = document.getElementById("invSearchInput");
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      };
    }
    document.getElementById("restockForm").onsubmit = async (e) => {
      e.preventDefault();
      const drugCode = document.getElementById("rsDrug").value;
      try {
        const res = await api(`/api/inventory/${drugCode}/restock`, {
          method: "POST",
          body: {
            batchNo: document.getElementById("rsBatch").value,
            expiryDate: document.getElementById("rsExp").value,
            qty: Number(document.getElementById("rsQty").value),
          },
        });
        await refreshRoleData();
        setBanner(true, `Restock ${drugCode} berhasil. Total stok layak edar sekarang: ${res.data.availableQty}.`);
      } catch (err) { setBanner(false, err.message); }
    };
  }
}

// =========================================================================
// ROLE 7: PASIEN (LUXURY WEB + MOBILE PORTAL + PINNED + MEDICAL REPORT HISTORY)
// =========================================================================
function buildPatientMedChecklist() {
  const meds = [];
  state.cache.prescriptions.forEach((rx) => {
    const items = rx.eEtiket && rx.eEtiket.length > 0 ? rx.eEtiket : rx.items || [];
    items.forEach((it, idx) => {
      meds.push({
        id: `RX-${rx.prescriptionId}-${idx}`,
        name: it.drugName,
        dosage: it.dosage,
        qty: it.qty,
        slot: idx === 0 ? "Pagi · 07:30" : "Malam · 20:00",
        purpose: "Sesuai resep dokter kunjungan aktif Anda",
        expiry: it.expiryDate || null,
      });
    });
  });
  if (meds.length === 0) {
    meds.push(
      {
        id: "MED-MORNING-0",
        name: "Paracetamol 500mg",
        dosage: "3x1 tablet sesudah makan",
        qty: 10,
        slot: "Pagi · 07:30",
        purpose: "Penurun demam dan pereda nyeri ringan",
        expiry: "2027-08-15",
      },
      {
        id: "MED-NOON-1",
        name: "Vitamin D3 1000 IU",
        dosage: "1x1 kapsul sesudah makan siang",
        qty: 30,
        slot: "Siang · 12:30",
        purpose: "Suplemen daya tahan tubuh & kesehatan tulang",
        expiry: "2027-11-30",
      },
    );
  }
  return meds;
}

function journeyStageIndex(status) {
  const order = {
    BOOKED: 0,
    CHECKED_IN: 1,
    TRIAGE_DONE: 2,
    IN_CONSULTATION: 2,
    READY_FOR_PAYMENT: 4,
    NEEDS_CLARIFICATION: 2,
    PHARMACY_REVIEW: 3,
    DISPENSED: 4,
    PAID: 5,
    COVERED_BPJS: 5,
  };
  return order[status] ?? 0;
}

function patientNextStepNote(enc, isEn) {
  if (!enc) {
    return isEn
      ? "No active queue yet. Open 12 Live Clinics or Book Appointment to schedule a visit."
      : "Belum ada kunjungan aktif. Klik 12 Poliklinik Live atau Reservasi Poli Baru untuk mendaftar.";
  }
  const mapId = {
    BOOKED: "Langkah saat ini: Tunjukkan QR Kartu Pasien di Loket Resepsionis untuk Check-In.",
    CHECKED_IN: "Langkah saat ini: Check-In selesai. Menunggu panggilan Perawat untuk pemeriksaan tanda vital (Triase).",
    TRIAGE_DONE: "Langkah saat ini: Triase selesai. Silakan menunggu panggilan di depan ruang Dokter.",
    IN_CONSULTATION: "Langkah saat ini: Anda sedang dalam sesi pemeriksaan bersama Dokter spesialis.",
    READY_FOR_PAYMENT: "Langkah saat ini: Pemeriksaan selesai tanpa resep obat. Silakan selesaikan pembayaran di tab Reservasi & Tagihan.",
    NEEDS_CLARIFICATION: "Langkah saat ini: Dokter dan Apoteker sedang mengonfirmasi keamanan resep obat Anda.",
    PHARMACY_REVIEW: "Langkah saat ini: Resep diterima Instalasi Farmasi. Menunggu penyiapan dan penyerahan obat.",
    DISPENSED: "Langkah saat ini: Obat sudah diserahkan. Silakan selesaikan pembayaran di tab Reservasi & Tagihan atau Kasir.",
    PAID: "Kunjungan selesai dan tagihan sudah lunas. Riwayat medis dan E-Etiket tersimpan di menu Riwayat Medis.",
    COVERED_BPJS: "Kunjungan selesai dan ditanggung BPJS Kesehatan. Riwayat medis tersimpan di menu Riwayat Medis.",
    CANCELLED: "Kunjungan ini dibatalkan. Anda dapat membuat reservasi baru kapan saja.",
  };
  const mapEn = {
    BOOKED: "Current step: Present your Patient QR at Reception Desk to Check-In.",
    CHECKED_IN: "Current step: Checked in. Waiting for Nurse vital-signs assessment (Triage).",
    TRIAGE_DONE: "Current step: Triage complete. Please wait to be called into the Doctor's room.",
    IN_CONSULTATION: "Current step: Currently in consultation with the specialist.",
    READY_FOR_PAYMENT: "Current step: Consultation completed without prescription. Complete payment in Reservations & Billing.",
    NEEDS_CLARIFICATION: "Current step: Doctor and Pharmacist are verifying prescription safety.",
    PHARMACY_REVIEW: "Current step: Prescription received by Pharmacy. Preparing your medications.",
    DISPENSED: "Current step: Medications dispensed. Complete payment in Reservations & Billing or at Cashier.",
    PAID: "Visit completed and invoice paid. Medical records and E-Labels are available in Medical History.",
    COVERED_BPJS: "Visit completed under BPJS coverage. Records are saved in Medical History.",
    CANCELLED: "This visit was cancelled. You may book a new appointment anytime.",
  };
  return (isEn ? mapEn : mapId)[enc.status] || "";
}

function renderFamilySwitcherHtml() {
  const isEn = state.lang === "en";
  const profiles = getFamilyProfilesList();
  const activeId = state.activeFamilyId || profiles[0]?.patientId;
  return `
    <div class="family-bar" aria-label="${isEn ? "Family Member Profiles" : "Profil Keluarga"}">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <strong style="font-size:0.82rem;color:var(--ink-primary)">${isEn ? "Active Profile" : "Profil Pasien Aktif"}</strong>
        <span class="field-hint">${isEn ? "Switch linked member for live bookings, allergies & billing" : "Ganti anggota keluarga terdaftar untuk reservasi, alergi & tagihan live"}</span>
      </div>
      <div class="family-chips" role="tablist">
        ${profiles.map((f) => {
          const meta = FAMILY_META_DEFAULTS[f.patientId] || {};
          const rel = isEn ? (meta.relationEn || f.relation || "Member") : (f.relation || "Utama");
          return `
            <button type="button" class="family-chip ${activeId === f.patientId ? "is-active" : ""}" data-fam-id="${esc(f.patientId)}">
              <span>${esc(f.fullName)}</span>
              <small>(${esc(rel)})</small>
            </button>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function bindFamilySwitcher(mount) {
  mount.querySelectorAll("[data-fam-id]").forEach((btn) => {
    btn.onclick = async () => {
      state.activeFamilyId = btn.dataset.famId;
      state.patientSelectedEncId = null;
      await refreshRoleData();
      renderRoleTabs();
      renderCurrentPanel();
    };
  });
}

function renderPasienPanel(mount) {
  const mergedClinics = getMergedClinics();
  const orderedEncs = state.cache.encounters.slice().reverse();
  const activeEnc =
    orderedEncs.find((e) => e.encounterId === state.patientSelectedEncId) ||
    orderedEncs.find((e) => !["CANCELLED", "NO_SHOW"].includes(e.status)) ||
    orderedEncs[0] ||
    null;
  const latestTriage = orderedEncs.find((e) => e.triage)?.triage || null;
  const unpaidCount = state.cache.invoices.filter((i) => i.status === "UNPAID").length;
  const fam = getActiveFamilyProfile();
  const isEn = state.lang === "en";

  if (state.activeTab === "home") {
    const pinnedList = mergedClinics.filter((c) => state.pinnedClinics.includes(c.id));
    const stageIdx = activeEnc ? journeyStageIndex(activeEnc.status) : -1;
    const stages = isEn
      ? ["1. Desk", "2. Triage", "3. Doctor", "4. Pharmacy", "5. Cashier"]
      : ["1. Loket", "2. Triase", "3. Dokter", "4. Farmasi", "5. Kasir"];

    mount.innerHTML = `
      ${feedbackHtml()}
      ${renderFamilySwitcherHtml()}
      <div class="patient-hero-grid">
        <div class="bento-card-burgundy">
          ${guillocheOverlaySvg("idcard")}
          <div class="patient-id-card">
            <div>
              <p class="hero-eyebrow" style="color:#FDE8EE">${isEn ? "Digital Patient Card" : "Kartu Pasien Digital"} · Fons Vitae Foundation</p>
              <h2 class="patient-id-name">${esc(fam.displayName)}</h2>
              <p class="section-sub">${isEn ? "Present this QR code at reception check-in or Pharmacy pickup." : "Tunjukkan kode QR ini saat check-in di loket atau pengambilan obat Farmasi."}</p>
              <div class="patient-id-meta">
                <span class="pill-on-dark mono">${esc(fam.displayRm)}</span>
                <span class="pill-on-dark">${esc(fam.displayRelation)} · ${esc(fam.ageLabel)}</span>
                <span class="pill-on-dark">${isEn ? "Allergy" : "Alergi"}: ${esc(fam.allergy)}</span>
              </div>
            </div>
            <div class="qr-grid-box" aria-label="QR Check-in Pasien ${esc(fam.displayRm)}">
              ${brandedQrSvg(fam.displayRm, { idPrefix: "idqr", ariaLabel: `QR Rekam Medis ${fam.displayRm}` })}
            </div>
          </div>
        </div>

        <div class="bento-card">
          <div class="section-head" style="margin-bottom:10px">
            <div class="section-title-row">
              <h2 class="section-title">${isEn ? "Active Visit Status" : "Status Kunjungan Aktif"}</h2>
              ${activeEnc ? statusBadge(activeEnc.status) : `<span class="badge badge-neutral">${isEn ? "No Active Queue" : "Belum Ada Antrean"}</span>`}
            </div>
            <p class="section-sub">
              ${activeEnc ? `${esc(activeEnc.queueNumber)} · ${esc(activeEnc.clinicName)} (${esc(activeEnc.doctorName)})` : "Cek 12 Poliklinik untuk menjadwalkan pemeriksaan Anda."}
            </p>
          </div>
          <div class="journey-steps">
            ${stages.map((st, idx) => `
              <div class="journey-step ${idx < stageIdx ? "is-done" : idx === stageIdx ? "is-active" : ""}" ${idx === stageIdx ? 'aria-current="step"' : ""}>${esc(st)}</div>
            `).join("")}
          </div>
          <p class="patient-next-note">${esc(patientNextStepNote(activeEnc, isEn))}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
            ${activeEnc ? `<button type="button" id="openActiveTicketBtn" class="btn-inline" data-enc-id="${esc(activeEnc.encounterId)}">${ICONS.receipt}<span>${isEn ? "View Visit Ticket" : "Tiket Antrean"}</span></button>` : ""}
            <button type="button" id="goHistoryQuickBtn" class="btn-utility">${ICONS.fileHeart}<span>${isEn ? "View Medical History" : "Lihat Riwayat Medis"}</span></button>
            <button type="button" id="goBookQuickBtn" class="btn-utility">${ICONS.calendar}<span>${isEn ? "Book Appointment" : "Reservasi Poli Baru"}</span></button>
          </div>
        </div>
      </div>

      <div class="kpi-grid-4">
        <button type="button" class="kpi-card kpi-card-action" data-kpi-tab="history">
          <div class="kpi-card-top"><div class="icon-well">${ICONS.pulse}</div><span class="badge badge-dispensed">${isEn ? "Stable" : "Stabil"}</span></div>
          <div>
            <span class="summary-label">${isEn ? "Latest Vitals" : "Tanda Vital Terakhir"}</span>
            <div class="kpi-val-row">
              <span class="summary-val">${fam.isSelf && latestTriage ? `${latestTriage.systolicBp}/${latestTriage.diastolicBp}` : fam.bp}</span>
              <svg class="kpi-spark" viewBox="0 0 48 18" aria-hidden="true"><path d="M2 12 L12 12 L16 5 L21 15 L26 9 L31 11 L46 11" fill="none" stroke="#6B0F22" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46" cy="11" r="2.2" fill="#6B0F22"/></svg>
            </div>
            <span class="metric-note">mmHg · SpO2 ${fam.isSelf && latestTriage ? latestTriage.spo2Pct : fam.spo2}% · ${fam.isSelf && latestTriage ? latestTriage.temperatureC : fam.temp}°C</span>
            <span class="kpi-action-hint">${isEn ? "Open lab & vitals" : "Lihat riwayat medis"}</span>
          </div>
        </button>
        <button type="button" class="kpi-card kpi-card-action" data-kpi-tab="booking">
          <div class="kpi-card-top"><div class="icon-well is-gold">${ICONS.calendar}</div><span class="badge badge-pending">${isEn ? "Upcoming" : "Segera"}</span></div>
          <div>
            <span class="summary-label">${isEn ? "Next Checkup" : "Jadwal Cek Berikutnya"}</span>
            <div class="kpi-val-row">
              <span class="summary-val kpi-val-compact">${esc(fam.nextCheckup)}</span>
              <svg class="kpi-spark" viewBox="0 0 48 18" aria-hidden="true"><line x1="6" y1="9" x2="42" y2="9" stroke="#DDD5D2" stroke-width="2" stroke-linecap="round"/><circle cx="6" cy="9" r="3" fill="#B89352"/><circle cx="18" cy="9" r="2.5" fill="#B89352"/><circle cx="30" cy="9" r="2.5" fill="#DDD5D2"/><circle cx="42" cy="9" r="3.5" fill="#6B0F22"/></svg>
            </div>
            <span class="metric-note">${esc(fam.nextClinic)}</span>
            <span class="kpi-action-hint">${isEn ? "Manage appointment" : "Kelola reservasi"}</span>
          </div>
        </button>
        <button type="button" class="kpi-card kpi-card-action" data-kpi-tab="history">
          <div class="kpi-card-top"><div class="icon-well is-ok">${ICONS.pill}</div><span class="badge badge-neutral">${isEn ? "Active Rx" : "Resep Aktif"}</span></div>
          <div>
            <span class="summary-label">${isEn ? "Medications & E-Label" : "Obat & E-Etiket"}</span>
            <div class="kpi-val-row">
              <span class="summary-val">${buildPatientMedChecklist().length} Item</span>
              <svg class="kpi-spark" viewBox="0 0 48 18" aria-hidden="true"><rect x="2" y="6" width="7" height="7" rx="2.5" fill="#14532D"/><rect x="11" y="6" width="7" height="7" rx="2.5" fill="#14532D"/><rect x="20" y="6" width="7" height="7" rx="2.5" fill="#14532D"/><rect x="29" y="6" width="7" height="7" rx="2.5" fill="#14532D"/><rect x="38" y="6" width="8" height="7" rx="2.5" fill="#D5ECE0"/></svg>
            </div>
            <span class="metric-note">${isEn ? "Daily medication adherence tracked" : "Jadwal minum obat terpantau harian"}</span>
            <span class="kpi-action-hint">${isEn ? "Open medication checklist" : "Buka daftar obat"}</span>
          </div>
        </button>
        <button type="button" class="kpi-card kpi-card-action" data-kpi-tab="booking">
          <div class="kpi-card-top"><div class="icon-well ${unpaidCount > 0 ? "is-warn" : "is-ok"}">${ICONS.receipt}</div><span class="badge ${unpaidCount > 0 ? "badge-pending" : "badge-dispensed"}">${unpaidCount > 0 ? (isEn ? "Due" : "Perlu Bayar") : (isEn ? "Paid" : "Lunas")}</span></div>
          <div>
            <span class="summary-label">${isEn ? "Active Invoices" : "Tagihan Aktif"}</span>
            <div class="kpi-val-row">
              <span class="summary-val">${unpaidCount}</span>
              <svg class="kpi-spark" viewBox="0 0 48 18" aria-hidden="true"><rect x="2" y="7" width="44" height="5" rx="2.5" fill="#E8E1DE"/><rect x="2" y="7" width="${unpaidCount > 0 ? 22 : 44}" height="5" rx="2.5" fill="${unpaidCount > 0 ? "#B45309" : "#14532D"}"/></svg>
            </div>
            <span class="metric-note">QRIS · Virtual Account · Card</span>
            <span class="kpi-action-hint">${unpaidCount > 0 ? (isEn ? "Pay invoice now" : "Bayar tagihan sekarang") : (isEn ? "View receipts" : "Lihat rincian tagihan")}</span>
          </div>
        </button>
      </div>

      <div class="bento-card">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">Layanan Tersemat</h2>
            <button type="button" id="managePinsBtn" class="btn-utility">Kelola di 12 Poliklinik</button>
          </div>
          <p class="section-sub">Poliklinik favorit Anda tampil langsung di sini lengkap dengan status kehadiran dokter hari ini.</p>
        </div>
        ${pinnedList.length === 0 ? `
          <div class="empty-state">
            <h3>Belum Ada Layanan yang Disematkan</h3>
            <p>Buka menu 12 Poliklinik Live dan tekan ikon sematkan pada layanan kesehatan yang paling sering Anda butuhkan.</p>
          </div>
        ` : `
          <div class="pinned-grid">
            ${pinnedList.map((c) => clinicTileHtml(c, true)).join("")}
          </div>
        `}
      </div>

      ${orderedEncs.length > 0 ? `
        <div class="bento-card">
          <div class="section-head">
            <h2 class="section-title">Daftar Kunjungan Saya</h2>
            <p class="section-sub">Urutan terbaru di atas. Klik Pantau untuk melihat progres kunjungan pada kartu status di atas.</p>
          </div>
          <div class="ledger-list">
            ${orderedEncs.map((e) => `
              <div class="ledger-row ${activeEnc?.encounterId === e.encounterId ? "is-selected" : ""}">
                <div class="ledger-main">
                  <div class="ledger-title"><span class="code-chip">${esc(e.queueNumber)}</span> ${esc(e.clinicName)} · ${esc(e.doctorName)} ${statusBadge(e.status)}</div>
                  <div class="ledger-meta">Penjamin: ${esc(e.payerType)} · Keluhan: ${esc(e.chiefComplaint || "-")}</div>
                </div>
                <div class="ledger-actions">
                  <button type="button" class="btn-utility pat-ticket-btn" data-id="${esc(e.encounterId)}">${ICONS.receipt}<span>${isEn ? "Ticket" : "Tiket"}</span></button>
                  ${["BOOKED", "CHECKED_IN"].includes(e.status) ? `<button type="button" class="btn-utility pat-resched-btn" data-id="${esc(e.encounterId)}">${ICONS.calendar}<span>${isEn ? "Reschedule" : "Ubah Jadwal"}</span></button>` : ""}
                  ${orderedEncs.length > 1 && activeEnc?.encounterId !== e.encounterId ? `<button type="button" class="btn-utility pat-track-btn" data-id="${esc(e.encounterId)}">Pantau</button>` : ""}
                  ${["BOOKED", "CHECKED_IN"].includes(e.status) ? (state.confirmKey === `PCANCEL-${e.encounterId}`
                    ? `<button type="button" class="btn-danger-outline confirm-pat-cancel-btn" data-id="${esc(e.encounterId)}">Ya, Batalkan</button><button type="button" class="btn-utility clear-pat-confirm-btn">Tidak</button>`
                    : `<button type="button" class="btn-danger-outline pat-cancel-btn" data-id="${esc(e.encounterId)}">Batalkan</button>`) : ""}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `;

    bindFamilySwitcher(mount);
    const openActiveBtn = document.getElementById("openActiveTicketBtn");
    if (openActiveBtn) {
      openActiveBtn.onclick = () => openTicketModal(openActiveBtn.dataset.encId, { isConfirmation: false, trigger: openActiveBtn });
    }
    document.getElementById("goHistoryQuickBtn").onclick = () => { state.activeTab = "history"; renderRoleTabs(); renderCurrentPanel(); };
    document.getElementById("goBookQuickBtn").onclick = () => { state.activeTab = "booking"; renderRoleTabs(); renderCurrentPanel(); };
    document.getElementById("managePinsBtn").onclick = () => { state.activeTab = "services"; renderRoleTabs(); renderCurrentPanel(); };
    mount.querySelectorAll(".pat-ticket-btn").forEach((b) => {
      b.onclick = () => openTicketModal(b.dataset.id, { isConfirmation: false, trigger: b });
    });
    mount.querySelectorAll(".pat-resched-btn").forEach((b) => {
      b.onclick = () => openRescheduleModal(b.dataset.id);
    });
    mount.querySelectorAll("[data-kpi-tab]").forEach((card) => {
      card.onclick = () => {
        state.activeTab = card.dataset.kpiTab;
        state.lastFeedback = null;
        renderRoleTabs();
        renderCurrentPanel();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });

    mount.querySelectorAll(".pin-toggle-btn").forEach((btn) => {
      btn.onclick = () => {
        togglePinClinic(btn.dataset.clinicId);
        renderRoleTabs();
        renderCurrentPanel();
      };
    });
    mount.querySelectorAll(".book-clinic-btn").forEach((btn) => {
      btn.onclick = () => {
        state.preselectedClinicId = btn.dataset.clinicId;
        state.activeTab = "booking";
        renderRoleTabs();
        renderCurrentPanel();
      };
    });
    mount.querySelectorAll(".pat-track-btn").forEach((b) => {
      b.onclick = () => { state.patientSelectedEncId = b.dataset.id; renderPasienPanel(mount); window.scrollTo({ top: 0, behavior: "smooth" }); };
    });
    mount.querySelectorAll(".pat-cancel-btn").forEach((b) => {
      b.onclick = () => { state.confirmKey = `PCANCEL-${b.dataset.id}`; renderPasienPanel(mount); };
    });
    mount.querySelectorAll(".clear-pat-confirm-btn").forEach((b) => {
      b.onclick = () => { state.confirmKey = null; renderPasienPanel(mount); };
    });
    mount.querySelectorAll(".confirm-pat-cancel-btn").forEach((b) => {
      b.onclick = async () => {
        try {
          await api(`/api/encounters/${b.dataset.id}/cancel`, { method: "POST", body: { reason: "Dibatalkan pasien" } });
          state.confirmKey = null;
          await refreshRoleData();
          renderRoleTabs();
          setBanner(true, `Antrean ${b.dataset.id} berhasil dibatalkan.`);
        } catch (err) { setBanner(false, err.message); }
      };
    });
  } else if (state.activeTab === "services") {
    const wrap = document.createElement("div");
    mount.innerHTML = "";
    mount.appendChild(wrap);
    renderClinicDirectoryInto(wrap, { isGuest: false });
  } else if (state.activeTab === "history") {
    renderPatientMedicalHistory(mount);
  } else {
    renderPatientBookingAndBilling(mount);
  }
}

// =========================================================================
// PATIENT PERSONAL MEDICAL REPORT HISTORY (APPLE HEALTH RECONSTRUCTION)
// Interactive Trend Chart + Shaded Normal Band + Two-Tone Pill Icons + Grouped Lists
// =========================================================================
function pillShapeSvg(index) {
  if (index % 2 === 0) {
    // Round clinical tablet (scored)
    return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="#FAF2F4" stroke="#6B0F22" stroke-width="1.8"/>
      <line x1="7" y1="12" x2="17" y2="12" stroke="#6B0F22" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`;
  }
  // Two-tone amber/ivory capsule
  return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <g transform="rotate(-35 12 12)">
      <rect x="4" y="8" width="16" height="8" rx="4" fill="#FFFFFF" stroke="#7D5611" stroke-width="1.6"/>
      <path d="M12 8h4a4 4 0 0 1 0 8h-4V8Z" fill="#7D5611"/>
    </g>
  </svg>`;
}

function renderPatientMedicalHistory(mount) {
  const meds = buildPatientMedChecklist();
  const takenCount = meds.filter((m) => state.takenMeds.includes(m.id)).length;
  const adherencePct = Math.round((takenCount / Math.max(1, meds.length)) * 100);
  const ringCirc = 2 * Math.PI * 19;
  const ringOffset = ringCirc * (1 - adherencePct / 100);

  const activeLab = PATIENT_LAB_HISTORY.find((l) => l.id === state.selectedLabId) || PATIENT_LAB_HISTORY[0];
  const clinicalEncs = state.cache.encounters.filter((e) => e.clinicalRecord);

  // Merge live follow-up dates from doctor SOAP into Apple Calendar checkup tiles
  const checkups = [...PATIENT_PREVENTIVE_CHECKUPS];
  clinicalEncs.forEach((e) => {
    if (e.clinicalRecord.followUpDate) {
      const d = new Date(e.clinicalRecord.followUpDate);
      const dayStr = isNaN(d.getTime()) ? "07" : String(d.getDate()).padStart(2, "0");
      const monStr = isNaN(d.getTime()) ? "DES" : d.toLocaleDateString("id-ID", { month: "short" }).toUpperCase();
      checkups.unshift({
        id: `FU-${e.encounterId}`,
        month: monStr,
        day: dayStr,
        title: `Kontrol ${e.clinicName}`,
        clinicId: e.clinicId || "POLI-DALAM",
        doctor: e.doctorName,
        note: `Tindak lanjut ${e.clinicalRecord.diagnosisName}.`,
      });
    }
  });

  const fam = getActiveFamilyProfile();
  mount.innerHTML = `
    ${feedbackHtml()}
    ${renderFamilySwitcherHtml()}

    <div class="ah-section-bar">
      <div>
        <h2 class="ah-title">${state.lang === "en" ? "Health Summary" : "Ringkasan Kesehatan"} · ${esc(fam.displayName)}</h2>
        <div class="ah-privacy-note">
          ${ICONS.shield}
          <span>${state.lang === "en" ? "Encrypted clinical records · Accessible only by you and attending physicians" : "Rekam klinis terenkripsi · Hanya dapat diakses Anda dan dokter pemeriksa"}</span>
        </div>
      </div>
      <button type="button" id="printReportBtn" class="btn-secondary-pill">
        ${ICONS.printer}
        <span>${state.lang === "en" ? "Export Summary (PDF)" : "Ekspor Ringkasan (PDF)"}</span>
      </button>
    </div>

    <!-- ROW 1: APPLE HEALTH INTERACTIVE TREND CARD + MEDICATIONS CARD -->
    <div class="ah-grid-top">
      <div class="ah-card">
        <div class="ah-card-head">
          <span class="ah-card-label">Sorotan · ${esc(activeLab.name)}</span>
          <div class="ah-segment" role="tablist" aria-label="Rentang waktu tren">
            ${["6B", "1T", "Semua"].map((hz) => `
              <button type="button" class="ah-seg-btn ${state.labHorizon === hz ? "is-active" : ""}" data-hz="${hz}">${hz}</button>
            `).join("")}
          </div>
        </div>

        <div class="ah-hero-metric">
          <div>
            <span class="ah-big-num">${activeLab.value}</span>
            <span class="ah-big-unit">${esc(activeLab.unit)}</span>
          </div>
          ${statusBadge(activeLab.status)}
        </div>

        <p class="ah-insight">${esc(activeLab.insight)}</p>

        <div class="ah-chart-wrap">
          ${buildAppleHealthChartSvg(activeLab)}
        </div>

        <p class="field-hint" style="margin:0 0 14px">
          <strong>Tentang pemeriksaan ini:</strong> ${esc(activeLab.plainDesc)} (${esc(activeLab.refLabel)} · ${esc(activeLab.date)}).
        </p>

        <div class="ah-metric-chips" aria-label="Pilih indikator laboratorium">
          ${PATIENT_LAB_HISTORY.map((l) => `
            <button type="button" class="ah-metric-chip ${l.id === activeLab.id ? "is-active" : ""}" data-lab-id="${esc(l.id)}">${esc(l.shortName)}</button>
          `).join("")}
        </div>
      </div>

      <!-- APPLE HEALTH MEDICATIONS CARD -->
      <div class="ah-card">
        <div class="ah-med-head">
          <div>
            <span class="ah-card-label">Obat Hari Ini</span>
            <h3 class="section-title" style="margin-top:3px">Jadwal Minum Obat</h3>
          </div>
          <div class="ah-ring-wrap" aria-label="Kepatuhan minum obat ${takenCount} dari ${meds.length}">
            <svg width="48" height="48" viewBox="0 0 48 48" style="transform:rotate(-90deg)">
              <circle cx="24" cy="24" r="19" fill="none" stroke="#EAE4E6" stroke-width="4.5"/>
              <circle cx="24" cy="24" r="19" fill="none" stroke="#14532D" stroke-width="4.5" stroke-linecap="round"
                stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}"/>
            </svg>
            <span class="ah-ring-label">${takenCount}/${meds.length}</span>
          </div>
        </div>

        <div class="ah-grouped-list">
          ${meds.map((m, idx) => {
            const taken = state.takenMeds.includes(m.id);
            return `
              <div class="ah-med-row">
                <div class="ah-med-left">
                  <div class="ah-pill-well">${pillShapeSvg(idx)}</div>
                  <div style="min-width:0">
                    <span class="ah-med-name">${esc(m.name)}</span>
                    <span class="ah-med-sub">${esc(m.dosage)}</span>
                    <span class="ah-med-time">${esc(m.slot)} · ${esc(m.purpose)}</span>
                  </div>
                </div>
                <button type="button" class="ah-check-circle toggle-med-btn ${taken ? "is-taken" : ""}" data-med-id="${esc(m.id)}" aria-pressed="${taken ? "true" : "false"}" aria-label="Tandai ${esc(m.name)}">
                  ${taken ? ICONS.check : ""}
                </button>
              </div>
            `;
          }).join("")}
        </div>

        <div class="ah-allergy-strip" style="margin-top:16px">
          ${ICONS.alert}
          <span>Alergi Terverifikasi (${esc(fam.displayName)}): <strong>${esc(fam.allergy)}</strong></span>
        </div>
      </div>
    </div>

    <!-- ROW 2: APPLE HEALTH CLINICAL LAB LIST + APPLE CALENDAR CHECKUP LIST -->
    <div class="ah-grid-mid">
      <div class="ah-card">
        <div class="ah-card-head" style="margin-bottom:8px">
          <div>
            <span class="ah-card-label">Rekam Klinis</span>
            <h3 class="section-title" style="margin-top:3px">Hasil Laboratorium</h3>
          </div>
          <span class="field-hint">Pilih baris untuk melihat grafik</span>
        </div>

        <div class="ah-grouped-list">
          ${PATIENT_LAB_HISTORY.map((lab) => {
            const valPct = Math.max(5, Math.min(95, Math.round(((lab.value - lab.min) / (lab.max - lab.min)) * 100)));
            const normStart = Math.max(0, Math.round(((lab.normLow - lab.min) / (lab.max - lab.min)) * 100));
            const normWidth = Math.max(12, Math.round(((lab.normHigh - lab.normLow) / (lab.max - lab.min)) * 100));
            return `
              <button type="button" class="ah-lab-row ${lab.id === activeLab.id ? "is-selected" : ""}" data-lab-id="${esc(lab.id)}">
                <div class="ah-lab-top">
                  <span class="ah-lab-name">${esc(lab.name)}</span>
                  <span class="ah-lab-date">${esc(lab.date)}</span>
                </div>
                <div class="ah-lab-bottom">
                  <div class="ah-lab-val">${lab.value} <small>${esc(lab.unit)}</small></div>
                  <div>
                    <div class="ah-range-track">
                      <span class="ah-range-normal" style="left:${normStart}%;width:${normWidth}%"></span>
                      <span class="ah-range-dot ${lab.status === "WATCH" ? "is-watch" : ""}" style="left:${valPct}%"></span>
                    </div>
                    <div class="ah-range-meta">
                      <span>${esc(lab.refLabel)}</span>
                      <strong>${lab.status === "WATCH" ? "Sedikit Tinggi" : "Dalam Rentang Normal"}</strong>
                    </div>
                  </div>
                </div>
              </button>
            `;
          }).join("")}
        </div>
      </div>

      <div class="ah-card">
        <div class="ah-card-head" style="margin-bottom:8px">
          <div>
            <span class="ah-card-label">Perawatan Preventif</span>
            <h3 class="section-title" style="margin-top:3px">Jadwal Cek Kesehatan</h3>
          </div>
          <span class="badge badge-neutral">${checkups.length} Agenda</span>
        </div>

        <div class="ah-grouped-list">
          ${checkups.map((chk) => `
            <div class="ah-checkup-row">
              <div class="ah-cal-tile" aria-hidden="true">
                <span class="ah-cal-month">${esc(chk.month)}</span>
                <span class="ah-cal-day">${esc(chk.day)}</span>
              </div>
              <div class="ah-checkup-body">
                <strong>${esc(chk.title)}</strong>
                <span>${esc(chk.doctor)}</span>
                <span style="color:var(--ink-muted)">${esc(chk.note)}</span>
              </div>
              <button type="button" class="btn-utility quick-schedule-btn" data-clinic-id="${esc(chk.clinicId)}">Jadwalkan</button>
            </div>
          `).join("")}
        </div>
      </div>
    </div>

    <!-- ROW 3: PROGRESSIVE DISCLOSURE CLINICAL DOCUMENTS (APPLE HEALTH INSET LIST) -->
    <div class="ah-card">
      <div class="ah-card-head" style="margin-bottom:6px">
        <div>
          <span class="ah-card-label">Arsip Medis &amp; E-Etiket</span>
          <h3 class="section-title" style="margin-top:3px">Riwayat Kunjungan &amp; Dokumen Resmi</h3>
        </div>
        <span class="field-hint">Ketuk baris untuk membuka rincian</span>
      </div>

      <div class="ah-grouped-list">
        ${clinicalEncs.length > 0 ? clinicalEncs.map((e, i) => `
          <details class="ah-record-item" ${i === 0 ? "open" : ""}>
            <summary>
              <div class="ah-record-left">
                <div class="icon-well">${ICONS.fileHeart}</div>
                <div>
                  <strong style="display:block;font-size:0.9rem">Resume Kunjungan · ${esc(e.clinicName)}</strong>
                  <span class="field-hint">${esc(e.doctorName)} · ${esc(e.clinicalRecord.diagnosisName)}</span>
                </div>
              </div>
              <span class="badge badge-dispensed">Terverifikasi</span>
            </summary>
            <div class="ah-record-body">
              <p><strong>Diagnosis (${esc(e.clinicalRecord.diagnosisCode)}):</strong> ${esc(e.clinicalRecord.diagnosisName)}</p>
              <p><strong>Rencana Perawatan:</strong> ${esc(e.clinicalRecord.plan || "Istirahat cukup dan minum obat sesuai jadwal.")}</p>
              ${e.clinicalRecord.labOrders?.length ? `<p><strong>Pemeriksaan Penunjang:</strong> ${esc(e.clinicalRecord.labOrders.join(", "))}</p>` : ""}
              ${e.clinicalRecord.followUpDate ? `<p><strong>Jadwal Kontrol:</strong> ${esc(e.clinicalRecord.followUpDate)}</p>` : ""}
              ${e.clinicalRecord.sickLeaveDays > 0 ? `<p><strong>Surat Keterangan Sakit:</strong> Istirahat medis ${e.clinicalRecord.sickLeaveDays} hari</p>` : ""}
            </div>
          </details>
        `).join("") : `
          <details class="ah-record-item" open>
            <summary>
              <div class="ah-record-left">
                <div class="icon-well">${ICONS.fileHeart}</div>
                <div>
                  <strong style="display:block;font-size:0.9rem">Resume Kunjungan · Poli Penyakit Dalam</strong>
                  <span class="field-hint">28 Nov 2026 · dr. Hendra Kusuma, Sp.PD</span>
                </div>
              </div>
              <span class="badge badge-dispensed">Selesai</span>
            </summary>
            <div class="ah-record-body">
              <p><strong>Ringkasan Dokter:</strong> Evaluasi rutin stabil. Kolesterol total 208 mg/dL disarankan pengaturan pola makan rendah lemak jenuh serta olahraga aerobik 150 menit/minggu.</p>
              <p><strong>Anjuran Kontrol:</strong> ${esc(formatShortFutureDate(5))} di Poli Penyakit Dalam.</p>
            </div>
          </details>
        `}

        <details class="ah-record-item">
          <summary>
            <div class="ah-record-left">
              <div class="icon-well is-gold">${ICONS.pill}</div>
              <div>
                <strong style="display:block;font-size:0.9rem">Stiker E-Etiket Farmasi Resmi</strong>
                <span class="field-hint">${state.cache.prescriptions.length > 0 ? `${state.cache.prescriptions.length} resep tercatat di Instalasi Farmasi` : "Paracetamol 500mg · Vitamin D3 1000 IU"}</span>
              </div>
            </div>
            <span class="badge badge-neutral">Lihat Etiket</span>
          </summary>
          <div class="ah-record-body">
            ${state.cache.prescriptions.length > 0 ? state.cache.prescriptions.map((rx) => `
              <p><strong>Resep ${esc(rx.prescriptionId)}:</strong> ${(rx.eEtiket && rx.eEtiket.length > 0 ? rx.eEtiket : rx.items || []).map((it) => `${esc(it.drugName)} (${it.qty}) · ${esc(it.dosage)}`).join(" | ")}</p>
            `).join("") : `
              <p><strong>Paracetamol 500mg</strong> (10 tablet) · 3x1 sesudah makan bila demam atau nyeri · Exp 2027-08-15</p>
              <p><strong>Vitamin D3 1000 IU</strong> (30 kapsul) · 1x1 sesudah makan siang · Exp 2027-11-30</p>
            `}
          </div>
        </details>
      </div>
    </div>
  `;

  bindFamilySwitcher(mount);
  document.getElementById("printReportBtn").onclick = () => window.print();

  mount.querySelectorAll("[data-lab-id]").forEach((btn) => {
    btn.onclick = () => {
      state.selectedLabId = btn.dataset.labId;
      renderPatientMedicalHistory(mount);
    };
  });

  mount.querySelectorAll("[data-hz]").forEach((btn) => {
    btn.onclick = () => {
      state.labHorizon = btn.dataset.hz;
      renderPatientMedicalHistory(mount);
    };
  });

  mount.querySelectorAll(".toggle-med-btn").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.medId;
      const idx = state.takenMeds.indexOf(id);
      if (idx >= 0) state.takenMeds.splice(idx, 1);
      else state.takenMeds.push(id);
      saveJsonStorage("fv_taken_meds", state.takenMeds);
      renderPatientMedicalHistory(mount);
    };
  });

  mount.querySelectorAll(".quick-schedule-btn").forEach((btn) => {
    btn.onclick = () => {
      state.preselectedClinicId = btn.dataset.clinicId;
      state.activeTab = "booking";
      renderRoleTabs();
      renderCurrentPanel();
    };
  });
}

function renderPatientBookingAndBilling(mount) {
  const preselected = HOSPITAL_CLINICS.find((c) => c.id === state.preselectedClinicId);
  const fam = getActiveFamilyProfile();
  const isEn = state.lang === "en";
  mount.innerHTML = `
    ${feedbackHtml()}
    ${renderFamilySwitcherHtml()}
    <div class="bento-grid-2">
      <div class="bento-card">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">${isEn ? "Outpatient, MCU & Telemedicine Booking" : "Reservasi Poliklinik, MCU & Telemedicine"}</h2>
            <span class="badge badge-dispensed">12 Poli Aktif</span>
          </div>
          <p class="section-sub">${preselected ? `Pilihan dari direktori: ${esc(preselected.name)} (${esc(preselected.doctor)})` : `${isEn ? "Booking for" : "Reservasi untuk"}: ${esc(fam.displayName)} (${esc(fam.displayRelation)})`}</p>
        </div>
        <form id="patBookForm" class="form-stack">
          <div class="form-row-2">
            <div class="field">
              <label>${isEn ? "Service Mode" : "Tipe Layanan"}</label>
              <select id="pbMode">
                <option value="OUTPATIENT">${isEn ? "In-Hospital Specialist Clinic" : "Tatap Muka Poliklinik Spesialis"}</option>
                <option value="MCU">${isEn ? "Executive Medical Check-Up (MCU)" : "Medical Check-Up Eksekutif (MCU)"}</option>
                <option value="TELEMED">${isEn ? "Video Telemedicine Consultation" : "Konsultasi Telemedicine Video"}</option>
              </select>
            </div>
            <div class="field">
              <label>${isEn ? "Payer / Coverage" : "Penjamin Biaya"}</label>
              <select id="pbPayer">
                <option value="UMUM">${isEn ? "Self-Pay (Private)" : "Umum (Mandiri)"}</option>
                <option value="BPJS">BPJS Kesehatan</option>
                <option value="ASURANSI">${isEn ? "International Insurance / GL" : "Asuransi Internasional / Guarantee Letter"}</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>${isEn ? "Specialist Clinic & Doctor Schedule" : "Poliklinik & Jadwal Dokter (12 Poli)"}</label>
            <select id="pbSched">
              ${state.cache.schedules.filter((s) => s.active !== false).map((s) => {
                const match = preselected && (s.clinicId === preselected.id || (s.clinicName || "").toLowerCase().includes(preselected.name.replace("Poli ", "").toLowerCase()));
                return `<option value="${esc(s.scheduleId)}" ${match ? "selected" : ""}>${esc(s.clinicName)} · ${esc(s.doctorName)} (${esc(s.session)} · Sisa ${s.quotaRemaining})</option>`;
              }).join("")}
            </select>
          </div>
          <div class="field">
            <label>${isEn ? "Chief Complaint / Notes" : "Keluhan Utama / Catatan Kunjungan"}</label>
            <textarea id="pbComp" placeholder="${isEn ? "Describe your symptoms or checkup goal..." : "Tuliskan keluhan singkat atau tujuan pemeriksaan agar dokter dapat bersiap..."}"></textarea>
          </div>
          <button type="submit" class="btn-primary">${isEn ? "Confirm Online Appointment" : "Ambil Nomor Antrean Online"}</button>
        </form>
      </div>

      <div class="bento-card">
        <div class="section-head">
          <div class="section-title-row">
            <h2 class="section-title">${isEn ? "Billing & Multi-Method Payment" : "Tagihan & Pembayaran Digital"}</h2>
            <span class="badge badge-neutral">${state.cache.invoices.length} ${isEn ? "Invoices" : "Tagihan"}</span>
          </div>
          <p class="section-sub">${isEn ? "Pay consultations & prescriptions via QRIS, Virtual Account, International Card, or Insurance GL." : "Selesaikan tagihan konsultasi dan obat melalui QRIS, Virtual Account, Kartu Kredit/Debit, atau Guarantee Letter."}</p>
        </div>
        <div class="toolbar-inline">
          <label for="patPayMethod" class="field-hint" style="font-weight:700">${isEn ? "Method:" : "Metode:"}</label>
          <select id="patPayMethod">
            <option value="QRIS">QRIS Instan</option>
            <option value="CARD">Kartu Kredit / Debit (Visa · Mastercard)</option>
            <option value="VA">Virtual Account Bank</option>
            <option value="INSURANCE_GL">Asuransi Internasional (GL)</option>
          </select>
        </div>
        ${state.cache.invoices.length === 0 ? `<div class="empty-state"><h3>Tidak Ada Tagihan Aktif</h3><p>Semua tagihan Anda sudah lunas atau akan muncul otomatis setelah layanan selesai.</p></div>` : `
          <div class="ledger-list">
            ${state.cache.invoices.map((inv) => `
              <div class="ledger-row">
                <div class="ledger-main">
                  <div class="ledger-title"><span class="code-chip">${esc(inv.invoiceId)}</span> ${statusBadge(inv.status)}</div>
                  <div class="ledger-meta">${esc(inv.drugName || "Konsultasi & Farmasi")} · ${esc(inv.payerType)} · Total: <strong class="num">${fmtRp(inv.patientPayableIdr)}</strong></div>
                  ${inv.receiptNumber ? `<div class="field-hint">Kuitansi: <span class="mono">${esc(inv.receiptNumber)}</span> (${esc(inv.paymentMethod || "")})</div>` : ""}
                </div>
                <div class="ledger-actions">
                  ${inv.status === "UNPAID"
                    ? (state.confirmKey === `PPAY-${inv.invoiceId}`
                      ? `<button type="button" class="btn-inline confirm-pat-pay-btn" data-id="${esc(inv.invoiceId)}" data-amt="${inv.patientPayableIdr}">${isEn ? "Confirm Payment" : "Ya, Bayar"}</button><button type="button" class="btn-utility clear-pat-confirm-btn">${isEn ? "Cancel" : "Batal"}</button>`
                      : `<button type="button" class="btn-inline pat-pay-btn" data-id="${esc(inv.invoiceId)}">${isEn ? "Pay Now" : "Bayar Sekarang"}</button>`)
                    : `<button type="button" class="btn-utility print-receipt-btn" data-id="${esc(inv.invoiceId)}">${ICONS.printer}<span>${isEn ? "Receipt" : "Kuitansi"}</span></button>`}
                </div>
              </div>
            `).join("")}
          </div>
        `}
      </div>
    </div>
  `;

  bindFamilySwitcher(mount);

  document.getElementById("patBookForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const mode = document.getElementById("pbMode").value;
      const modePrefix = mode === "MCU" ? "[MCU Eksekutif] " : mode === "TELEMED" ? "[Telemedicine Video] " : "";
      const res = await api("/api/encounters", {
        method: "POST",
        body: {
          patientId: fam.displayRm,
          scheduleId: document.getElementById("pbSched").value,
          payerType: document.getElementById("pbPayer").value,
          chiefComplaint: `${modePrefix}${document.getElementById("pbComp").value}`.trim(),
        },
      });
      state.preselectedClinicId = null;
      await refreshRoleData();
      state.activeTab = "home";
      state.patientSelectedEncId = res.data.encounterId;
      renderRoleTabs();
      setBanner(true, `Reservasi berhasil. Nomor antrean Anda: ${res.data.queueNumber}. Silakan lakukan Check-In saat tiba di loket.`);
      openTicketModal(res.data, { isConfirmation: true });
    } catch (err) { setBanner(false, err.message); }
  };

  mount.querySelectorAll(".pat-pay-btn").forEach((b) => {
    b.onclick = () => {
      const method = document.getElementById("patPayMethod")?.value || "QRIS";
      if (method === "QRIS" || method === "VA") {
        openQrisModal(b.dataset.id, method);
        return;
      }
      state.confirmKey = `PPAY-${b.dataset.id}`;
      renderPatientBookingAndBilling(mount);
    };
  });
  mount.querySelectorAll(".clear-pat-confirm-btn").forEach((b) => {
    b.onclick = () => { state.confirmKey = null; renderPatientBookingAndBilling(mount); };
  });
  mount.querySelectorAll(".confirm-pat-pay-btn").forEach((b) => {
    b.onclick = async () => {
      try {
        const method = document.getElementById("patPayMethod")?.value || "QRIS";
        const res = await api(`/api/billing/invoices/${b.dataset.id}/pay`, {
          method: "POST",
          body: { paymentMethod: method, tenderedAmountIdr: Number(b.dataset.amt) },
        });
        state.confirmKey = null;
        await refreshRoleData();
        renderRoleTabs();
        setBanner(true, `Pembayaran berhasil via ${res.data.paymentMethod}. Kuitansi digital: ${res.data.receiptNumber}.`);
      } catch (err) { setBanner(false, err.message); }
    };
  });

  mount.querySelectorAll(".print-receipt-btn").forEach((b) => {
    b.onclick = () => {
      const inv = state.cache.invoices.find((i) => i.invoiceId === b.dataset.id);
      if (!inv) return window.print();
      printDocumentHtml("Fons Vitae Foundation · Kuitansi Digital Pasien", `
        <p><strong>No. Kuitansi:</strong> ${esc(inv.receiptNumber || "-")}</p>
        <p><strong>ID Tagihan:</strong> ${esc(inv.invoiceId)} · <strong>Pasien:</strong> ${esc(inv.patientId)}</p>
        <p><strong>Layanan:</strong> ${esc(inv.drugName || "Konsultasi & Farmasi")}</p>
        <p><strong>Penjamin:</strong> ${esc(inv.payerType)} · <strong>Metode:</strong> ${esc(inv.paymentMethod || "-")}</p>
        <p><strong>Total Dibayar:</strong> ${fmtRp(inv.patientPayableIdr)} · <strong>Status:</strong> LUNAS</p>
      `);
    };
  });
}

function renderCurrentPanel() {
  const mount = document.getElementById("rolePanelMount");
  if (!state.user || !mount) return;
  const role = state.user.role;
  if (role === "direktur") renderDirekturPanel(mount);
  else if (role === "admin") renderAdminPanel(mount);
  else if (role === "resepsionis") renderResepsionisPanel(mount);
  else if (role === "perawat") renderPerawatPanel(mount);
  else if (role === "dokter") renderDokterPanel(mount);
  else if (role === "apoteker") renderApotekerPanel(mount);
  else if (role === "pasien") renderPasienPanel(mount);
}

// =========================================================================
// PUBLIC QUEUE DISPLAY & GUEST DIRECTORY HANDLERS
// =========================================================================
async function openQueueBoard() {
  setScreenMode("queue");
  const loadBoard = async () => {
    const list = document.getElementById("queueDisplayList");
    try {
      const res = await api("/api/queue/display");
      const items = res.data || [];
      if (items.length === 0) {
        list.innerHTML = `<div class="bento-card"><div class="empty-state"><h3>Belum Ada Antrean Aktif</h3><p>Nomor antrean poliklinik dan farmasi akan tampil secara otomatis.</p></div></div>`;
        return;
      }
      const [activeCall, ...waiting] = items;
      list.innerHTML = `
        <div class="bento-card-burgundy queue-hero-call">
          <div>
            <p class="hero-eyebrow" style="color:rgba(255,255,255,0.78)">Sedang Dipanggil Sekarang · Perbarui otomatis tiap 10 dtk</p>
            <div class="queue-big-num num">${esc(activeCall.queueNumber)}</div>
            <p class="section-sub" style="margin-top:8px">${esc(activeCall.maskedName)} · ${esc(activeCall.clinicName)} (${esc(activeCall.doctorName)})</p>
          </div>
          <span class="pill-on-dark">Silakan Menuju Ruang Pemeriksaan</span>
        </div>
        <div class="bento-card">
          <div class="section-head"><h3 class="section-title">Antrean Berikutnya</h3></div>
          <div class="ledger-list">
            ${waiting.map((q) => `
              <div class="ledger-row">
                <div class="ledger-main">
                  <div class="ledger-title"><span class="code-chip" style="font-size:0.95rem">${esc(q.queueNumber)}</span> ${esc(q.maskedName)} ${statusBadge(q.status)}</div>
                  <div class="ledger-meta">${esc(q.clinicName)} · ${esc(q.doctorName)}</div>
                </div>
                ${statusBadge(q.priority)}
              </div>
            `).join("") || `<p class="section-sub">Tidak ada antrean menunggu lainnya.</p>`}
          </div>
        </div>
      `;
    } catch (err) {
      list.innerHTML = `<div class="bento-card"><p class="field-error">${esc(err.message)}</p></div>`;
    }
  };
  await loadBoard();
  state.queueTimer = setInterval(loadBoard, 10000);
}

function openEmergencyModal() {
  const modal = document.getElementById("emergencyModal");
  if (!modal) return;
  modal.hidden = false;
  document.getElementById("closeEmergencyModalBtn")?.focus();
}

function closeEmergencyModal() {
  const modal = document.getElementById("emergencyModal");
  if (modal) modal.hidden = true;
}

async function openGuestDirectory() {
  setScreenMode("guest");
  try {
    const res = await api("/api/public/clinics");
    if (Array.isArray(res.data) && res.data.length > 0) {
      state.cache.publicClinics = res.data;
    }
  } catch {}
  renderClinicDirectoryInto(document.getElementById("guestDirectoryMount"), { isGuest: true });
}

function showAuthFeedback(ok, msg) {
  const box = document.getElementById("authFeedback");
  box.hidden = false;
  box.className = `feedback-banner ${ok ? "is-ok" : "is-err"}`;
  document.getElementById("authFeedbackMsg").textContent = msg;
}

let lastTicketTrigger = null;

function openTicketModal(encOrId, opts = {}) {
  const modal = document.getElementById("ticketModal");
  const body = document.getElementById("ticketModalBody");
  if (!modal || !body) return;
  const enc = typeof encOrId === "string"
    ? state.cache.encounters.find((e) => e.encounterId === encOrId)
    : encOrId;
  if (!enc) return;
  lastTicketTrigger = opts.trigger || document.activeElement;
  const fam = getActiveFamilyProfile();
  const isEn = state.lang === "en";
  const isCancelled = enc.status === "CANCELLED";
  const canResched = enc.status === "BOOKED" || enc.status === "CHECKED_IN";
  const titleText = isCancelled
    ? (isEn ? "Visit Cancelled" : "Kunjungan Dibatalkan")
    : opts.isConfirmation
      ? (isEn ? "Appointment confirmed" : "Jadwal terkonfirmasi")
      : (isEn ? "Digital Visit Ticket" : "Tiket Kunjungan Digital");
  const subText = isCancelled
    ? (isEn ? "This queue ticket is no longer active." : "Nomor antrean ini sudah dibatalkan dan kuota telah dikembalikan.")
    : (isEn ? "Present this pass at reception check-in." : "Tunjukkan tiket ini saat daftar ulang di anjungan atau loket.");

  body.innerHTML = `
    <div class="tactile-modal-top">
      <div class="tactile-confirm-badge">
        <span class="tactile-check-disc" style="${isCancelled ? "background:#FEE2E2;color:#991B1B" : ""}" aria-hidden="true">
          ${isCancelled
            ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
            : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'}
        </span>
        <div>
          <h2 id="ticketModalTitle" class="tactile-modal-title">${esc(titleText)}</h2>
          <p class="tactile-modal-sub">${esc(subText)}</p>
        </div>
      </div>
      <button type="button" id="closeTicketModalBtn" class="btn-icon-round" aria-label="${esc(isEn ? "Close ticket dialog" : "Tutup tiket kunjungan")}">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    ${renderTactileTicketHtml(enc, fam)}

    <div class="tactile-pass-actions">
      <button type="button" id="saveTicketIcsBtn" class="btn-primary">
        ${ICONS.calendar}
        <span>${isEn ? "Save to Calendar (.ics)" : "Simpan ke Kalender"}</span>
      </button>
      <div class="tactile-sub-actions">
        ${canResched ? `<button type="button" id="reschedFromTicketBtn" class="btn-utility">${ICONS.calendar}<span>${isEn ? "Reschedule" : "Ubah Jadwal"}</span></button>` : ""}
        <button type="button" id="printTicketPassBtn" class="btn-utility">
          ${ICONS.printer}
          <span>${isEn ? "Print Ticket" : "Cetak Tiket"}</span>
        </button>
        <button type="button" id="doneTicketModalBtn" class="tactile-done-btn">${isEn ? "Done" : "Selesai"}</button>
      </div>
    </div>
  `;

  modal.hidden = false;
  document.getElementById("closeTicketModalBtn")?.addEventListener("click", closeTicketModal);
  document.getElementById("doneTicketModalBtn")?.addEventListener("click", closeTicketModal);
  document.getElementById("saveTicketIcsBtn")?.addEventListener("click", () => downloadTicketIcs(enc));
  document.getElementById("reschedFromTicketBtn")?.addEventListener("click", () => {
    closeTicketModal();
    openRescheduleModal(enc.encounterId);
  });
  document.getElementById("printTicketPassBtn")?.addEventListener("click", () => {
    const meta = formatTicketVisitMeta(enc);
    printDocumentHtml(`Fons Vitae Foundation · Tiket Antrean ${enc.queueNumber}`, `
      <p><strong>No. Antrean:</strong> ${esc(enc.queueNumber)} (${esc(meta.refCode)})</p>
      <p><strong>Pasien:</strong> ${esc(enc.patientName || fam.displayName)} (${esc(enc.patientId || fam.displayRm)})</p>
      <p><strong>Poliklinik &amp; Dokter:</strong> ${esc(enc.clinicName)} · ${esc(enc.doctorName)}</p>
      <p><strong>Jadwal &amp; Lokasi:</strong> ${esc(meta.dateLabel)} · ${esc(meta.heroTime)} · ${esc(meta.room)}</p>
      <p><strong>Penjamin:</strong> ${esc(enc.payerType || "UMUM")}</p>
    `);
  });
  document.getElementById("closeTicketModalBtn")?.focus();
}

function closeTicketModal() {
  const modal = document.getElementById("ticketModal");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  if (lastTicketTrigger && typeof lastTicketTrigger.focus === "function") {
    lastTicketTrigger.focus();
  }
  lastTicketTrigger = null;
}

function openRescheduleModal(encounterId) {
  const modal = document.getElementById("rescheduleModal");
  const body = document.getElementById("rescheduleModalBody");
  const enc = state.cache.encounters.find((e) => e.encounterId === encounterId);
  if (!modal || !body || !enc) return;
  const isEn = state.lang === "en";
  const options = state.cache.schedules
    .filter((s) => s.active !== false && s.scheduleId !== enc.scheduleId && s.quotaRemaining > 0)
    .map((s) => `<option value="${esc(s.scheduleId)}">${esc(s.clinicName)} · ${esc(s.doctorName)} (${esc(s.session)} · Sisa ${s.quotaRemaining})</option>`)
    .join("");

  body.innerHTML = `
    <div class="modal-head">
      <div>
        <p class="hero-eyebrow" style="margin-bottom:4px">${isEn ? "Atomic Quota Transfer" : "Transfer Kuota Otomatis"}</p>
        <h2 id="reschedModalTitle" class="section-title">${isEn ? "Reschedule Visit" : "Ubah Jadwal Kunjungan"} (${esc(enc.queueNumber)})</h2>
      </div>
      <button type="button" id="closeReschedModalBtn" class="btn-icon-round" aria-label="Tutup dialog ubah jadwal">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <p class="section-sub" style="margin-top:8px">Jadwal saat ini: <strong>${esc(enc.clinicName)}</strong> · ${esc(enc.doctorName)}</p>
    <form id="rescheduleForm" class="form-stack" style="margin-top:12px">
      <div class="field">
        <label for="reschedNewSched">${isEn ? "Select New Clinic & Schedule" : "Pilih Poliklinik & Jadwal Tujuan"}</label>
        <select id="reschedNewSched" required>${options}</select>
      </div>
      <div class="field">
        <label for="reschedReason">${isEn ? "Reason (optional)" : "Alasan Perubahan (opsional)"}</label>
        <input id="reschedReason" type="text" placeholder="Contoh: Menyesuaikan jadwal sore" />
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px">
        <button type="button" id="cancelReschedBtn" class="btn-secondary">${esc(t("cancel_btn"))}</button>
        <button type="submit" class="btn-primary">${isEn ? "Confirm Reschedule" : "Simpan Jadwal Baru"}</button>
      </div>
    </form>
  `;
  modal.hidden = false;
  document.getElementById("closeReschedModalBtn").onclick = closeRescheduleModal;
  document.getElementById("cancelReschedBtn").onclick = closeRescheduleModal;
  document.getElementById("rescheduleForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api(`/api/encounters/${enc.encounterId}/reschedule`, {
        method: "POST",
        body: {
          newScheduleId: document.getElementById("reschedNewSched").value,
          reason: document.getElementById("reschedReason").value.trim() || "Perubahan jadwal pasien",
        },
      });
      closeRescheduleModal();
      await refreshRoleData();
      state.patientSelectedEncId = res.data.encounterId;
      renderRoleTabs();
      setBanner(true, `Jadwal berhasil diubah ke ${res.data.clinicName}. Nomor antrean baru: ${res.data.queueNumber}.`);
      openTicketModal(res.data, { isConfirmation: true });
    } catch (err) {
      closeRescheduleModal();
      setBanner(false, err.message);
    }
  };
  document.getElementById("reschedNewSched")?.focus();
}

function closeRescheduleModal() {
  const modal = document.getElementById("rescheduleModal");
  if (modal) modal.hidden = true;
}

async function openQrisModal(invoiceId, preferredMethod = "QRIS") {
  const modal = document.getElementById("qrisModal");
  const body = document.getElementById("qrisModalBody");
  if (!modal || !body) return;
  const inv = state.cache.invoices.find((i) => i.invoiceId === invoiceId);
  if (!inv) return;

  try {
    const sessionRes = await api(`/api/billing/invoices/${invoiceId}/qris-session`, { method: "POST" });
    const sess = sessionRes.data;
    const isEn = state.lang === "en";
    let remainSec = Number(sess.ttlSec || 900);
    const fmtTimer = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

    body.innerHTML = `
      <div class="modal-head">
        <div>
          <p class="hero-eyebrow" style="margin-bottom:4px">${esc(sess.merchantName)}</p>
          <h2 id="qrisModalTitle" class="section-title">${isEn ? "Dynamic QRIS Payment" : "Pembayaran QRIS Dinamis"}</h2>
        </div>
        <button type="button" id="closeQrisModalBtn" class="btn-icon-round" aria-label="Tutup dialog pembayaran QRIS">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="qris-sheet-box">
        <span class="qris-countdown" id="qrisCountdown">${isEn ? "Expires in" : "Berlaku"} ${fmtTimer(remainSec)}</span>
        <div class="qris-qr-frame" aria-label="QRIS ${esc(sess.qrisCode)}">
          ${brandedQrSvg(sess.qrisCode, { idPrefix: "qrispay", ariaLabel: `QRIS Pembayaran ${sess.invoiceId}` })}
        </div>
        <div style="text-align:center">
          <strong class="num" style="font-size:1.35rem;color:#6B0F22">${fmtRp(sess.amountIdr)}</strong>
          <div class="field-hint mono">${esc(sess.invoiceId)} · ${esc(inv.drugName || "Konsultasi & Farmasi")}</div>
        </div>
        <div class="qris-va-row">
          <span><strong>VA Alternatif (Mandiri/BCA):</strong> <span class="mono">${esc(sess.vaNumber)}</span></span>
          <button type="button" id="copyVaBtn" class="btn-utility" style="min-height:36px;padding:4px 10px">Salin</button>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:8px">
        <button type="button" id="confirmQrisPayBtn" class="btn-primary">${isEn ? `Confirm ${preferredMethod} Payment` : `Konfirmasi Pembayaran ${preferredMethod}`}</button>
        <button type="button" id="cancelQrisPayBtn" class="btn-secondary">${esc(t("cancel_btn"))}</button>
      </div>
    `;

    modal.hidden = false;
    if (state.qrisTimer) clearInterval(state.qrisTimer);
    state.qrisTimer = setInterval(() => {
      remainSec = Math.max(0, remainSec - 1);
      const el = document.getElementById("qrisCountdown");
      if (el) el.textContent = `${isEn ? "Expires in" : "Berlaku"} ${fmtTimer(remainSec)}`;
      if (remainSec <= 0) clearInterval(state.qrisTimer);
    }, 1000);

    document.getElementById("closeQrisModalBtn").onclick = closeQrisModal;
    document.getElementById("cancelQrisPayBtn").onclick = closeQrisModal;
    document.getElementById("copyVaBtn").onclick = () => {
      navigator.clipboard?.writeText(sess.vaNumber).catch(() => {});
      showToast("Virtual Account Disalin", sess.vaNumber);
    };
    document.getElementById("confirmQrisPayBtn").onclick = async () => {
      try {
        const res = await api(`/api/billing/invoices/${invoiceId}/pay`, {
          method: "POST",
          body: { paymentMethod: preferredMethod, tenderedAmountIdr: sess.amountIdr },
        });
        if (state.qrisTimer) { clearInterval(state.qrisTimer); state.qrisTimer = null; }
        await refreshRoleData();
        renderRoleTabs();
        renderCurrentPanel();
        const paid = res.data;
        body.innerHTML = `
          <div class="modal-head">
            <div>
              <p class="hero-eyebrow" style="color:#14532D;margin-bottom:4px">Pembayaran Lunas</p>
              <h2 id="qrisModalTitle" class="section-title">Kuitansi Digital Resmi</h2>
            </div>
            <button type="button" id="closeQrisDoneBtn" class="btn-icon-round" aria-label="Tutup kuitansi">
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="qris-sheet-box">
            <div class="qris-qr-frame" style="width:154px;height:154px">
              ${brandedQrSvg(paid.receiptNumber || paid.invoiceId, { idPrefix: "receiptqr", ariaLabel: `QR Kuitansi ${paid.receiptNumber}` })}
            </div>
            <strong class="num" style="font-size:1.25rem;color:#14532D">${fmtRp(paid.patientPayableIdr)} · LUNAS</strong>
            <div class="field-hint mono">No. Kuitansi: ${esc(paid.receiptNumber)} · ${esc(paid.paymentMethod)}</div>
          </div>
          <div style="display:flex;gap:10px;justify-content:flex-end">
            <button type="button" id="printQrisReceiptBtn" class="btn-utility">${ICONS.printer}<span>Cetak</span></button>
            <button type="button" id="doneQrisReceiptBtn" class="btn-primary">Selesai</button>
          </div>
        `;
        document.getElementById("closeQrisDoneBtn").onclick = closeQrisModal;
        document.getElementById("doneQrisReceiptBtn").onclick = closeQrisModal;
        document.getElementById("printQrisReceiptBtn").onclick = () => {
          printDocumentHtml(`Fons Vitae Foundation · Kuitansi ${paid.receiptNumber}`, `
            <p><strong>No. Kuitansi:</strong> ${esc(paid.receiptNumber)}</p>
            <p><strong>Tagihan:</strong> ${esc(paid.invoiceId)} · <strong>Pasien:</strong> ${esc(paid.patientId)}</p>
            <p><strong>Total Lunas:</strong> ${fmtRp(paid.patientPayableIdr)} (${esc(paid.paymentMethod)})</p>
          `);
        };
        setBanner(true, `Pembayaran berhasil via ${paid.paymentMethod}. Kuitansi digital: ${paid.receiptNumber}.`);
      } catch (err) {
        closeQrisModal();
        setBanner(false, err.message);
      }
    };
    document.getElementById("confirmQrisPayBtn")?.focus();
  } catch (err) {
    setBanner(false, err.message);
  }
}

function closeQrisModal() {
  const modal = document.getElementById("qrisModal");
  if (state.qrisTimer) {
    clearInterval(state.qrisTimer);
    state.qrisTimer = null;
  }
  if (modal) modal.hidden = true;
}

function openSecurityModal() {
  if (!state.user) return;
  const modal = document.getElementById("securityModal");
  const fb = document.getElementById("securityFeedback");
  const form = document.getElementById("changePasswordForm");
  const pinField = document.getElementById("secNewPinField");
  if (form) form.reset();
  if (fb) fb.hidden = true;
  if (pinField) pinField.hidden = !["dokter", "apoteker", "perawat"].includes(state.user.role);
  if (modal) modal.hidden = false;
  document.getElementById("secCurrentPw")?.focus();
}

function closeSecurityModal() {
  const modal = document.getElementById("securityModal");
  if (modal) modal.hidden = true;
}

function doLogout() {
  const tokenToRevoke = state.token;
  if (tokenToRevoke) {
    fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${tokenToRevoke}` },
      keepalive: true,
    }).catch(() => {});
  }
  closeSecurityModal();
  closeTicketModal();
  closeRescheduleModal();
  closeQrisModal();
  if (state.sse) state.sse.close();
  if (state.queueTimer) clearInterval(state.queueTimer);
  try { sessionStorage.removeItem("fv_token"); } catch {}
  state.token = null;
  state.user = null;
  state.activeFamilyId = null;
  state.showOdontogram = false;
  state.draftOdontogram = {};
  state.queueTimer = null;
  state.lastFeedback = null;
  state.confirmKey = null;
  state.deskStatusFilter = "ALL";
  state.deskFormMode = "queue";
  state.deskNewPatientId = null;
  state.dbPatientQuery = "";
  state.aptClarifyRxId = null;
  state.aptConfirmReturnId = null;
  state.aptPinAttention = false;
  state.auditBreakGlassOnly = false;
  state.editingScheduleId = null;
  state.admitBedId = null;
  state.showIgdForm = false;
  state.showDiagForm = false;
  state.cdssBlockReport = null;
  state.doctorAllUnits = false;
  state.patientSelectedEncId = null;
  setScreenMode("auth");
}

function init() {
  document.getElementById("unifiedLoginForm").onsubmit = async (e) => {
    e.preventDefault();
    const identifier = document.getElementById("loginIdentifier").value.trim();
    const password = document.getElementById("loginPassword").value;
    try {
      const data = await api("/api/auth/login", { method: "POST", body: { identifier, password } });
      state.token = data.accessToken;
      state.user = data.user;
      state.activeFamilyId = data.user.patientId || null;
      try { sessionStorage.setItem("fv_token", data.accessToken); } catch {}
      state.lastFeedback = null;
      document.getElementById("authFeedback").hidden = true;
      await refreshRoleData();
      connectSse();
      enterAuthenticatedView();
    } catch (err) {
      showAuthFeedback(false, err.message);
    }
  };

  document.getElementById("toggleRegisterBtn").onclick = () => {
    document.getElementById("unifiedLoginForm").hidden = true;
    document.getElementById("patientRegisterForm").hidden = false;
    document.getElementById("authFormTitle").textContent = "Registrasi Pasien Baru";
    document.getElementById("authFormSub").textContent = "Nomor Rekam Medis diterbitkan otomatis setelah pendaftaran.";
  };

  document.getElementById("backToLoginBtn").onclick = () => {
    document.getElementById("patientRegisterForm").hidden = true;
    document.getElementById("unifiedLoginForm").hidden = false;
    document.getElementById("authFormTitle").textContent = "Selamat Datang";
    document.getElementById("authFormSub").textContent = "Masuk dengan Email Institusi, NIP Staf, atau No. Rekam Medis Anda.";
  };

  document.getElementById("patientRegisterForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api("/api/auth/register-patient", {
        method: "POST",
        body: {
          fullName: document.getElementById("regName").value,
          identityType: document.getElementById("regIdType")?.value || "NIK",
          nik: document.getElementById("regNik").value,
          email: document.getElementById("regEmail").value,
          password: document.getElementById("regPassword").value,
          payerType: document.getElementById("regPayer").value,
          bpjsNumber: document.getElementById("regBpjs").value || null,
        },
      });
      document.getElementById("backToLoginBtn").click();
      document.getElementById("loginIdentifier").value = res.data.user.email;
      showAuthFeedback(true, `Akun pasien berhasil dibuat. No. RM: ${res.data.patient.patientId}. Silakan masuk.`);
    } catch (err) {
      showAuthFeedback(false, err.message);
    }
  };

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.onclick = () => setLanguage(btn.dataset.lang);
  });

  document.getElementById("authEmergencyBtn")?.addEventListener("click", openEmergencyModal);
  document.getElementById("publicEmergencyBtn")?.addEventListener("click", openEmergencyModal);
  document.getElementById("closeEmergencyModalBtn")?.addEventListener("click", closeEmergencyModal);
  document.getElementById("emergencyModal")?.addEventListener("click", (e) => {
    if (e.target.id === "emergencyModal") closeEmergencyModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeEmergencyModal();
      closeSecurityModal();
      closeTicketModal();
      closeRescheduleModal();
      closeQrisModal();
    }
  });

  // Single delegated toggle for all password and clinical PIN inputs
  document.addEventListener("click", (e) => {
    const btn = e.target.closest?.("[data-toggle-pw]");
    if (!btn) return;
    const input = document.getElementById(btn.dataset.togglePw);
    if (!input) return;
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.textContent = showing ? "Lihat" : "Tutup";
    btn.setAttribute("aria-label", showing ? "Tampilkan nilai" : "Sembunyikan nilai");
  });

  // Preload live public clinic catalog, apply saved language & restore active tab session
  api("/api/public/clinics")
    .then((res) => { if (Array.isArray(res.data)) state.cache.publicClinics = res.data; })
    .catch(() => {});
  applyLanguageUi();
  try {
    const savedToken = sessionStorage.getItem("fv_token");
    if (savedToken) {
      state.token = savedToken;
      api("/api/auth/me")
        .then(async (res) => {
          state.user = res.data;
          state.activeFamilyId = res.data.patientId || null;
          await refreshRoleData();
          connectSse();
          enterAuthenticatedView();
        })
        .catch(() => {
          state.token = null;
          try { sessionStorage.removeItem("fv_token"); } catch {}
        });
    }
  } catch {}

  document.getElementById("sidebarLogoutBtn").onclick = doLogout;
  document.getElementById("mobileLogoutBtn").onclick = doLogout;
  document.getElementById("sidebarSecurityBtn").onclick = openSecurityModal;
  document.getElementById("mobileSecurityBtn").onclick = openSecurityModal;
  document.getElementById("closeSecurityModalBtn").onclick = closeSecurityModal;
  document.getElementById("cancelSecurityModalBtn").onclick = closeSecurityModal;
  document.getElementById("securityModal").addEventListener("click", (e) => {
    if (e.target.id === "securityModal") closeSecurityModal();
  });
  document.getElementById("ticketModal")?.addEventListener("click", (e) => {
    if (e.target.id === "ticketModal") closeTicketModal();
  });
  document.getElementById("rescheduleModal")?.addEventListener("click", (e) => {
    if (e.target.id === "rescheduleModal") closeRescheduleModal();
  });
  document.getElementById("qrisModal")?.addEventListener("click", (e) => {
    if (e.target.id === "qrisModal") closeQrisModal();
  });
  document.getElementById("changePasswordForm").onsubmit = async (e) => {
    e.preventDefault();
    const fb = document.getElementById("securityFeedback");
    const msgEl = document.getElementById("securityFeedbackMsg");
    const showSecFb = (ok, msg) => {
      fb.hidden = false;
      fb.className = `feedback-banner ${ok ? "is-ok" : "is-err"}`;
      msgEl.textContent = msg;
    };
    const currentPassword = document.getElementById("secCurrentPw").value;
    const newPassword = document.getElementById("secNewPw").value;
    const newPin = document.getElementById("secNewPin").value.trim();
    try {
      await api("/api/auth/change-password", {
        method: "POST",
        body: { currentPassword, newPassword: newPassword || undefined, newPin: newPin || undefined },
      });
      e.target.reset();
      showSecFb(true, state.lang === "en" ? "Credentials updated successfully." : "Kata sandi / PIN berhasil diperbarui.");
      showToast(t("security_btn"), state.lang === "en" ? "Account credentials updated." : "Kredensial akun berhasil diperbarui.");
    } catch (err) {
      showSecFb(false, err.message);
    }
  };
  document.getElementById("queueBoardBtn").onclick = openQueueBoard;
  document.getElementById("authQueueDesktopBtn").onclick = openQueueBoard;
  document.getElementById("sidebarQueueBtn").onclick = openQueueBoard;
  document.getElementById("mobileQueueBtn").onclick = openQueueBoard;
  document.getElementById("guestDirBtn").onclick = openGuestDirectory;
  document.getElementById("authExploreServicesBtn").onclick = openGuestDirectory;
  document.getElementById("guestBackLoginBtn").onclick = () => setScreenMode("auth");

  document.getElementById("closeQueueBoardBtn").onclick = () => {
    if (state.user) {
      setScreenMode("workspace");
      renderRoleTabs();
    } else {
      setScreenMode("auth");
    }
  };
}

init();
