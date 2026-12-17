export const ROLE_LABELS = {
  direktur: "Direktur RS",
  admin: "Admin SIMRS / IT",
  resepsionis: "Resepsionis & Kasir",
  perawat: "Perawat Poliklinik",
  dokter: "Dokter Pemeriksa",
  apoteker: "Apoteker Farmasi",
  pasien: "Pasien Terdaftar",
};

export const ROLE_LABELS_EN = {
  direktur: "Hospital Director",
  admin: "SIMRS / IT Admin",
  resepsionis: "Reception & Cashier",
  perawat: "Clinic Nurse",
  dokter: "Attending Physician",
  apoteker: "Clinical Pharmacist",
  pasien: "Registered Patient",
};

export const TAB_LABELS_EN = {
  exec: ["Executive Dashboard", "Executive"],
  ops: ["Inpatient, ER & IBS", "Inpatient"],
  users: ["Accounts & RBAC", "Accounts"],
  schedules: ["Clinic Schedules", "Schedules"],
  audit: ["SHA-256 Audit Trail", "Audit"],
  frontdesk: ["Front Desk & Queue", "Desk"],
  cashier: ["Cashier & Billing", "Cashier"],
  beds: ["Inpatient Bed Board", "Beds"],
  triage: ["Nurse Triage Station", "Triage"],
  acute: ["24/7 ER, Beds & IBS", "ER & IBS"],
  consult: ["Queue & SOAP", "SOAP"],
  erx: ["Multi-Drug E-Rx", "E-Rx"],
  diagnostics: ["Lab & Radiology", "Lab/Rad"],
  clarify: ["Clarification Inbox", "Clarify"],
  rxqueue: ["Review & Dispense", "Dispense"],
  inventory: ["Batch Inventory", "Inventory"],
  home: ["Home", "Home"],
  services: ["12 Live Clinics", "Clinics"],
  history: ["Medical History", "History"],
  booking: ["Booking & Billing", "Booking"],
};

export const I18N = {
  id: {
    nav_clinics: "12 Poliklinik & Dokter",
    nav_queue: "Layar Antrean",
    nav_er: "IGD 24 Jam · 119",
    er_short: "IGD 24 Jam · 119",
    welcome: "Selamat Datang",
    welcome_sub: "Masuk dengan Email Institusi, NIP Staf, atau No. Rekam Medis Anda.",
    login_id_label: "Email / NIP / No. Rekam Medis",
    login_pw_label: "Kata Sandi",
    login_btn: "Masuk",
    register_link: "Daftar Akun Pasien Baru",
    public_services: "Layanan Publik Tanpa Login",
    clinics_short: "12 Poliklinik",
    er_modal_eyebrow: "Layanan Gawat Darurat 24/7",
    er_modal_title: "IGD 24 Jam & Ambulans Fons Vitae",
    er_hotline_label: "Panggilan Darurat & Evakuasi Medis",
    er_call_now: "Hubungi 119",
    er_resp: "Rerata Respon",
    er_amb: "3 Ambulans ICU",
    er_desk: "International Desk",
    er_note: "Tim dokter jaga IGD, resusitasi jantung, dan penerjemah pasien internasional siaga 24 jam penuh di Sayap Timur Lantai 1.",
    refresh: "Muat Ulang",
    patient_sub: "Pantau jadwal dokter, profil keluarga, antrean aktif, dan riwayat kesehatan Anda di satu tempat.",
    staff_id: "ID Staf",
    security_btn: "Keamanan Akun",
    queue_short: "Antrean",
    logout_btn: "Keluar",
    sec_eyebrow: "Perlindungan Sesi & Kredensial",
    sec_title: "Ubah Kata Sandi & PIN",
    sec_current_pw: "Kata Sandi Saat Ini",
    sec_new_pw: "Kata Sandi Baru (minimal 8 karakter)",
    sec_new_pin: "PIN Klinis 6 Digit Baru (opsional)",
    cancel_btn: "Batal",
    save_btn: "Simpan Perubahan",
    wf_title: "Alur Layanan Rawat Jalan (5 Tahap)",
    next_step: "Langkah Berikutnya",
    synced_title: "Data Disinkronkan",
    synced_msg: "Seluruh data layanan telah diperbarui.",
  },
  en: {
    nav_clinics: "12 Specialist Clinics",
    nav_queue: "Queue Display",
    nav_er: "24/7 ER · 119",
    er_short: "24/7 ER · 119",
    welcome: "Welcome Back",
    welcome_sub: "Sign in with your Institutional Email, Staff ID, or Medical Record Number.",
    login_id_label: "Email / Staff ID / Medical Record No.",
    login_pw_label: "Password",
    login_btn: "Sign In",
    register_link: "Register New Patient Account",
    public_services: "Public Services Without Sign-In",
    clinics_short: "12 Clinics",
    er_modal_eyebrow: "24/7 Emergency & Trauma Care",
    er_modal_title: "Fons Vitae 24-Hour ER & Ambulance",
    er_hotline_label: "Emergency Dispatch & Medical Evacuation",
    er_call_now: "Call 119",
    er_resp: "Avg Response",
    er_amb: "3 ICU Ambulances",
    er_desk: "International Desk",
    er_note: "Emergency physicians, cardiac resuscitation team, and multilingual international patient coordinators are on duty 24/7 at East Wing Floor 1.",
    refresh: "Refresh",
    patient_sub: "Manage live doctor schedules, family profiles, active queues, and personal medical records in one place.",
    staff_id: "Staff ID",
    security_btn: "Account Security",
    queue_short: "Queue TV",
    logout_btn: "Sign Out",
    sec_eyebrow: "Session & Credential Protection",
    sec_title: "Change Password & PIN",
    sec_current_pw: "Current Password",
    sec_new_pw: "New Password (at least 8 characters)",
    sec_new_pin: "New 6-Digit Clinical PIN (optional)",
    cancel_btn: "Cancel",
    save_btn: "Save Changes",
    wf_title: "Outpatient Clinical Workflow (5 Stages)",
    next_step: "Next Step",
    synced_title: "Data Synchronized",
    synced_msg: "All hospital service records have been refreshed.",
  },
};

export function translate(lang, key) {
  return (I18N[lang] && I18N[lang][key]) || I18N.id[key] || key;
}

export function roleLabel(lang, role) {
  return (lang === "en" ? ROLE_LABELS_EN[role] : ROLE_LABELS[role]) || role;
}

export function tabLabel(lang, tab, short = false) {
  if (lang === "en" && TAB_LABELS_EN[tab.id]) {
    return short ? TAB_LABELS_EN[tab.id][1] : TAB_LABELS_EN[tab.id][0];
  }
  return short ? tab.shortLabel || tab.label : tab.label;
}
