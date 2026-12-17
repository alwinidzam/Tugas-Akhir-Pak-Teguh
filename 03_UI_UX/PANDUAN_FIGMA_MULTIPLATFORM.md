# Panduan Figma Multi-Platform · Fons Vitae Foundation (v4 · 3 Halaman · 88 Layar)
## International-Standard Hospital Portal (SIMRS & E-Prescription)

- **Link Figma Live:** https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G
- **Checkpoint Versi Terakhir:** `file_version_id: 2433663457743402933`
- **Kelompok 4 (UNISNU Jepara):** Thalia Alfi Wahab (`251240001658`), Muhammad Alwi Nidzam (`251240001589`), Ahmad Alina Jagad (`251240001610`), Muhammad Azidun Naim (`251240001639`)
- **Identitas Visual & Brand Parity:** Fons Vitae Foundation · *In Vita, Spes.* · Kanvas Warm Alabaster (`#F5F2F1`) + floating white Bento cards (`20px`) + Burgundy (`#6B0F22`) + Gold Dark WCAG AA (`#7D5611`, `6.54:1` pada putih) + Ink Muted (`#665E61`, `6.29:1` pada putih). Menggunakan aset logo resmi transparan (`Brand/EmblemOriginal` `118:629` dan `Brand/LogoFullOriginal` `118:630`), **Tiket Kunjungan Digital tanpa border/lingkaran** (`Pass/TiketKunjunganDigital` `38:340`), dan **Custom Branded QR tanpa cincin emas melingkar** (`Artifact/CustomBrandedQR` `109:635`).
- **Struktur Final (Tepat 3 Halaman):**
  1. `01 · Design System & Komponen` (`0:1`)
  2. `02 · Mobile Mode` (`36:1064`, **40 layar & overlay iPhone `390×844`**)
  3. `03 · Desktop Mode` (`36:1947`, **48 layar & overlay Desktop `1440×900` + Tablet `820×1024`**)

---

## Halaman 1 · `01 · Design System & Komponen` (`0:1`)
- **35 Variabel Lokal (`Fons Vitae Tokens`, mode `Clinical Light`)**: `24` Token Warna (permukaan, brand, ink, border, status klinis) + `11` Token Spacing/Radius.
- **10 Text Styles** (`Cinzel`, `EB Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`) + **3 Effect Styles** (`Elevation/Soft Bento`, `Elevation/Burgundy Accent`, `Elevation/Floating Pill`).
- **74 Komponen & Variant Sets Figma Asli**, termasuk:
  - `Brand/EmblemOriginal` (`118:629`) & `Brand/LogoFullOriginal` (`118:630`)
  - `Artifact/CustomBrandedQR` (`109:635`, borderless quiet-zone + transparent emblem)
  - `Pass/TiketKunjunganDigital` (`38:340`, full-burgundy pass dengan borderless emblem)
  - `Control/LangToggle` (`95:390`), `Icon/chevronLeft` (`95:388`), `Pattern/Workflow5Stage` (`4:28`), `Button` (`4:10`), `Button/Interactive` (`38:303`), `StatusBadge` (`4:21`), `Artifact/E-Etiket RS` (`4:63`), `Artifact/Kuitansi Resmi RS` (`4:68`), `Artifact/InpatientBed` (`5:54`), dan `Artifact/OdontogramRow` (`5:58`).

---

## Halaman 2 · `02 · Mobile Mode` (`36:1064` · 40 Layar & State iPhone `390×844`)
Mencakup seluruh alur pasien, perawat, dan dokter dalam format mobile Apple HIG (safe area `44px` atas / `34px` bawah, Floating Capsule Dock, target sentuh minimal `44×44px`):
- **Sec 1 (Autentikasi, Profil Keluarga & Tiket):** `M1` Login, `M11` Daftar Pasien Baru, `M2` Beranda Pasien, `M12` Tiket Kunjungan Digital QR & Batal/Ubah Jadwal, `M14` Profil, Anggota Keluarga & Keamanan Akun (beserta state konfirmasi, validasi, dan empty/error).
- **Sec 2 (Direktori 12 Poli & Reservasi):** `M17` 12 Poliklinik & Layanan Tersemat, `M18` Jadwal Live Dokter, `M3` Konfirmasi Reservasi 1 Layar, `M21` Info Kamar Rawat Inap, `M20` MCU Eksekutif & Telemedisin.
- **Sec 3 (IGD, Obat, Riwayat & QRIS):** `M19` IGD 24 Jam & Ambulans, `M6` Jadwal Obat & E-Etiket, `M9` Riwayat Medis Apple Health PHR, `M7` Tagihan & Rincian Biaya, `M7-Wait` Menunggu QRIS Dinamis, `M13` Kuitansi Lunas ber-QR.
- **Sec 4 (Staf Klinis Mobile):** `M15` Antrean Triase Poli & IGD, `M10` Input Triase NEWS2, `M4` Antrean Pasien Dokter, `M16` Jadwal Praktik & Cuti Dokter, `M8` Pemeriksaan, CDSS `422` & E-Resep, `M5` Formularium Obat Publik.

---

## Halaman 3 · `03 · Desktop Mode` (`36:1947` · 48 Layar & Overlay `1440×900` + Tablet `820×1024`)
Disusun dalam 6 Seksi lengkap yang sinkron 1-ke-1 dengan Web App v4 (`03_UI_UX/web_demo/`):

| Seksi | Daftar Layar & State Utama | Penambahan v4 |
| :--- | :--- | :--- |
| **Sec 1 (`36:1948`)** | `W1` Login Luxury Pavilion, `W25` 12 Poliklinik Guest, `W25-Empty`, `W13` TV Antrean Publik, `W2` Loket Check-In QR, `W2-FIFO`, `W2-Done`, `W14` Master Pasien MPI, `T1` & `T1-Lab` Tablet, `Overlay/GuestIGDInfo` | **`W1-Register`** (`127:2255`) · Registrasi Pasien Baru (WNI NIK & International Passport) |
| **Sec 2 (`36:2400`)** | `W19` IGD 24 Jam (Zona Acuity), `W20` Bed Board Rawat Inap, `W21` Kamar Operasi IBS & WHO Surgical Safety Checklist | Sinkron penuh dengan modul IBS WHO live backend |
| **Sec 3 (`36:2722`)** | `W10` & `W10-Done` Triase Perawat, `W11` & `W11-Done` Konsultasi SOAP 3-Pane, `W18` Odontogram Digital 32 Gigi FDI, `W15`, `W15-Aman`, `W15-Done`, `Overlay/W15Override`, `W22` & `W22-Done` Lab LIS & Radiologi RIS | **`W15-Clarify`** (`127:2320`) · Inbox Klarifikasi Apoteker & Jejak Revisi No-Delete `v1 -> v2` |
| **Sec 4 (`36:3390`)** | `W3` Antrean Telaah & PIN Apoteker 6-Digit, `W4` Penyerahan FEFO & E-Etiket, `W5` Inventori Multi-Batch FEFO, `W16` Retur Obat & Kompensasi Tagihan, `W26` Modal Keamanan Akun (Ubah Sandi/PIN & Cabut JWT) + seluruh state sukses/error | Seluruh state verifikasi & retur sinkron dengan backend v4 |
| **Sec 5 (`36:3872`)** | `W6` Tagihan Terpadu, `W8` Kasir POS & Kuitansi, `W12` Manajemen 7 Peran RBAC, `W17` Penjadwalan 12 Poli, `W7` Monitoring Audit SHA-256 & JMeter (`897,29 RPS`), `W9` Dashboard Eksekutif Direktur RS | Sinkron dengan 14 test suite & SHA-256 chain |
| **Sec 6 (`36:4470`)** | `W23` Portal Web Pasien (Keluarga & Layanan Tersemat), `W24` Riwayat Medis Apple Health PHR, `Overlay/W23TiketPass` | **`W23-Booking`** (`127:2466`) · Reservasi 12 Poli, Atomic Reschedule & Tagihan QRIS Dinamis |
