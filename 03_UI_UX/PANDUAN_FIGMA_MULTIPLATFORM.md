# Panduan Figma Multi-Platform High-End (48 Layar UI + Design System V03 + Prototype)
## Fons Vitae Foundation · International-Standard Hospital Portal (SIMRS & E-Prescription)

- **Link Figma Live:** https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G
- **Kelompok 4 (UNISNU Jepara):** Thalia Alfi Wahab (`251240001658`), Muhammad Alwi Nidzam (`251240001589`), Ahmad Alina Jagad (`251240001610`), Muhammad Azidun Naim (`251240001639`)
- **Identitas Visual:** Fons Vitae Foundation · *In Vita, Spes.* · Kanvas Warm Alabaster (`#F5F2F1`) + floating white Bento cards (`20px`) + Burgundy (`#6B0F22`) + Champagne Gold (`#D4A553`), logo primer standalone (`146px` Login Desktop, `184px` Login Mobile, `58px` Sidebar) dengan mode `MULTIPLY` tanpa bingkai.
- **Hasil Audit Otomatis & Visual:** **48 layar UI operasional penuh** (`21 Mobile 390x844 + 26 Desktop Web 1440x900 + 1 Tablet 820x1024 + Page 1 Design System V03`), sinkron penuh dengan Web App v3 (strip alur 5 tahap, PIN Apoteker 6 digit, modal Keamanan Akun & cabut sesi JWT, CDSS `422` + `ACTIVE_THERAPY` DDI + `+ Order Penunjang`, donut 3-luminansi `W9`), bilingual `ID | EN`, pintasan darurat `IGD 24 Jam · 119`, **0 overflow**, **0 em dash**, **0 akun uji coba**, dan tangkapan layar verifikasi akhir tersimpan di [`03_UI_UX/screenshots/v3_figma_final/`](screenshots/v3_figma_final/).

---

## Halaman 1 · Design System V03, Token, Ikon & Komponen (`0:1` · Board `4:73`)
- **35 Variabel Lokal (`Fons Vitae Tokens`, mode `Clinical Light`)**: `24` Token Warna (*Burgundy*, *Champagne Gold*, *Warm Alabaster `#F5F2F1`*, semantik klinis & permukaan) + `11` Token Spacing/Radius dengan `scopes` & `codeSyntax WEB`.
- **10 Gaya Tipografi Lokal** (`Cinzel` Bold/Regular, `EB Garamond` Italic/Medium, `Plus Jakarta Sans` Regular..ExtraBold, `JetBrains Mono` Medium) + **3 Effect Styles** (`Elevation/Soft Bento`, `Elevation/Glass`, `Elevation/FocusRing`).
- **18 Komponen Ikon Vektor (`Icon/*`, `2:53`..`2:123`)** serta **9 Komponen & Variant Sets Figma Asli**: `Button` (`4:10`, 4 varian), `StatusBadge` (`4:21`, 5 tone), `Chrome/iPhoneStatusBar` (`4:22`), `Chrome/iPhoneHomeIndicator` (`4:26`), `Pattern/Workflow5Stage` (`4:28`), `Artifact/E-Etiket RS` (`4:63`), `Artifact/Kuitansi Resmi RS` (`4:68`), `Artifact/InpatientBed` (`5:54`), dan `Artifact/OdontogramRow` (`5:58`).

---

## Halaman 2 · Mobile App High-End (`2:2` · 21 Layar · iPhone 390×844 · 11 Alur Prototype)

Seluruh layar Mobile mematuhi standar Apple HIG (safe area 44 px atas / 34 px bawah, target sentuh >= 44 px, navigasi bawah 4 tab satu kata `Beranda · Layanan · Obat · Tagihan`, alur transaksi fokus dengan tombol kembali `←` dan CTA melekat di bawah), fitur **Pin Layanan Kesehatan ("Layanan Tersemat")**, **Keamanan Akun**, serta **Cek Jadwal Tanpa Login (*Guest-First Discovery*)**.

| Seksi | Kode | Node ID | Nama Layar | Fitur Kunci |
| :--- | :---: | :---: | :--- | :--- |
| **Sec 1** | `M1` | `6:79` | Masuk Akun Pasien & Staf | Logo 184 px standalone, tombol `Cek Jadwal Dokter Tanpa Masuk`, pintasan IGD 24 Jam, `0` akun uji coba |
| **Sec 1** | `M11` | `6:110` | Daftar Akun Pasien Baru | NIK, data diri, pilihan BPJS/Mandiri/Asuransi, alergi, buat PIN |
| **Sec 1** | `M2` | `6:158` | Beranda Pasien (Kontekstual) | Search cerdas, tombol IGD, strip 5-tahap koheren, **Layanan Tersemat (Pin)**, cek vital bahasa awam |
| **Sec 1** | `M12` | `6:261` | Kartu Antrean QR & Batal Kunjungan | QR besar siap pindai, info antrean berjalan, batal kunjungan kembalikan kuota |
| **Sec 1** | `M14` | `6:310` | Notifikasi, Profil, Anggota Keluarga & Keamanan Akun | Kartu RM & alergi, **Anggota Keluarga**, kelola **Layanan Tersemat**, **Keamanan Akun** (ganti sandi/PIN & cabut sesi JWT), log notifikasi |
| **Sec 2** | `M17` | `7:130` | Pusat Layanan RS & 12 Poliklinik | Filter `Tersemat (3)`, Panduan Keluhan, 12 Poliklinik + ikon Pin tiap poli, pintasan MCU & Kamar |
| **Sec 2** | `M18` | `7:223` | Cek Jadwal Live Dokter (Poli Gigi) | Tombol Pin header, status `Sedang praktik`, antrean `C-006`, sisa slot Pagi/Sore, **Jadwal 7 Hari & Lokasi Ruang**, **Dokter Pengganti** |
| **Sec 2** | `M3` | `7:289` | Konfirmasi Reservasi 1 Layar | Pilih `Diri sendiri` / `Anggota Keluarga`, pilih jam kedatangan, jaminan BPJS/Mandiri/Asuransi, **Ringkasan Biaya & Kebijakan Batal** |
| **Sec 2** | `M21` | `7:333` | Info Kamar Rawat Inap & Fasilitas | Ketersediaan kamar real-time (VVIP Suite, VIP, Kelas 1-2, ICU/NICU/Isolasi) & tarif transparan |
| **Sec 2** | `M20` | `7:402` | MCU Eksekutif, Telemedisin & Homecare | Paket MCU Platinum/Silver, Telekonsultasi Video Dokter, Vaksinasi & Homecare |
| **Sec 3** | `M19` | `9:214` | Darurat IGD 24 Jam & Panggil Ambulans | Panggil cepat IGD, titik jemput GPS, kirim otomatis golongan darah & alergi ke Dokter IGD, **Panduan Pertolongan Pertama** |
| **Sec 3** | `M6` | `9:245` | Jadwal Obat, E-Etiket & Antar Obat | Progres minum obat konsisten, jadwal pagi/siang/malam, **Layanan Antar Obat ke Rumah**, info alergi |
| **Sec 3** | `M9` | `9:308` | Ringkasan Kesehatan & Riwayat Medis (Apple Health) | Grafik tren SVG + pita `Rentang Normal`, kartu **Obat Hari Ini**, Apple Calendar Date Tile `DES 07`, tombol `Jadwalkan`, ekspor PDF |
| **Sec 3** | `M7` | `9:388` | Tagihan & Rincian Biaya Terpadu | Rincian transparan konsultasi, lab, obat, potongan Asuransi/BPJS, tombol bayar QRIS |
| **Sec 3** | `M13` | `9:433` | Pembayaran QRIS & Kuitansi Lunas | Konfirmasi lunas instan, kuitansi resmi ber-QR (`KWT-20261204-018`) |
| **Sec 4** | `M15` | `10:272` | Antrean Triase Poli & IGD (Perawat) | Filter antrean Poli/IGD, prioritas warna, ketuk langsung masuk form triase |
| **Sec 4** | `M10` | `10:313` | Input Triase & Tanda Vital (Perawat) | Skor NEWS2 otomatis, grid 6 vital, skrining alergi, kirim ke dokter |
| **Sec 4** | `M4` | `10:356` | Antrean Pasien Dokter (Mobile) | Peringatan permintaan klarifikasi Apoteker, daftar pasien siap periksa & rujukan internal |
| **Sec 4** | `M16` | `10:387` | Jadwal Praktik & Ajukan Cuti Dokter | Jadwal mingguan dokter, kuota harian, form cuti + usulan dokter pengganti |
| **Sec 4** | `M8` | `10:412` | Pemeriksaan, CDSS 422, `+ Order Penunjang` & E-Resep | Peringatan alergi & CDSS `422`, alasan override klinis, `+ Order Penunjang`, Rujuk Poli Lain, TTE PIN 6 digit |
| **Sec 4** | `M5` | `10:443` | Ketersediaan Obat Formularium (Dokter) | Status ketersediaan obat publik (Tersedia / Menipis / Kosong) tanpa bocorkan rak internal |

---

## Halaman 3 · Web Portal SIMRS High-End (`2:3` · 26 Layar Desktop 1440×900 + 1 Tablet 820×1024 · 14 Alur Prototype)

Setiap peran menggunakan **komposisi layar khusus** (bukan cetakan dashboard seragam), bahasa RS Indonesia & Inggris (`ID | EN`), strip visual alur 5 tahap pasien, akses darurat `IGD 24 Jam · 119`, dan metrik teknis JMeter dipisahkan khusus di `W7` Admin IT.

| Seksi | Kode | Node ID | Nama Layar | Peran / Unit |
| :--- | :---: | :---: | :--- | :--- |
| **Sec 1** | `W1` | `11:79` | Masuk Portal SIMRS (Luxury Inset Pavilion + `IGD 24 Jam · 119` + `ID/EN`) | Publik / Semua Peran |
| **Sec 1** | `W25` | `11:120` | Katalog *Guest-First* 12 Poliklinik & Jadwal Dokter Tanpa Login | Publik / Pasien |
| **Sec 1** | `W13` | `11:204` | Layar TV Antrean Publik Multi-Poli & Farmasi (Full-Screen) | Ruang Tunggu Publik |
| **Sec 1** | `W2` | `11:263` | Loket Pendaftaran Multi-Poli, Check-In & Strip Alur 5-Tahap | Resepsionis |
| **Sec 1** | `W14` | `11:439` | Master Pasien (MPI WNI/Paspor) & Registrasi Baru | Resepsionis |
| **Sec 1** | `T1` | `11:557` | Layar Adaptif Tablet `820×1024`: Konsultasi SOAP & Triase Ruangan | Dokter / Perawat Ruangan |
| **Sec 2** | `W19` | `12:163` | Instalasi Gawat Darurat (IGD 24 Jam · Zona Acuity) | Tim IGD 24 Jam |
| **Sec 2** | `W20` | `12:294` | Manajemen Rawat Inap & Bed Board (VVIP Suite s.d. ICU) | Rawat Inap & Admisi |
| **Sec 2** | `W21` | `12:469` | Kamar Operasi (IBS) & WHO Surgical Safety Checklist | Tim Bedah & OK |
| **Sec 3** | `W10` | `13:252` | Meja Triase & Tanda Vital Perawat (Clinical Workbench + Strip 5-Tahap) | Perawat Poli |
| **Sec 3** | `W11` | `13:410` | Rekam Medis & Konsultasi Dokter (3-Pane EHR + Strip 5-Tahap) | Dokter |
| **Sec 3** | `W18` | `13:574` | Modul Spesialistik (Odontogram 32 Gigi) & Rujukan Internal | Dokter Spesialis |
| **Sec 3** | `W15` | `13:709` | CDSS HTTP `422` (`ACTIVE_THERAPY` DDI), Alasan Override & Klarifikasi v1->v2 | Dokter |
| **Sec 3** | `W22` | `13:871` | Laboratorium (LIS Nilai Kritis), Radiologi & Modal `+ Order Penunjang` | Dokter & Penunjang Medis |
| **Sec 4** | `W3` | `14:375` | Antrean Telaah Resep & Input PIN Apoteker 6-Digit | Apoteker |
| **Sec 4** | `W4` | `14:529` | Penyerahan Obat FEFO, Stiker E-Etiket & Antar Obat | Apoteker |
| **Sec 4** | `W5` | `14:645` | Inventori Multi-Batch FEFO & Penerimaan Gudang | Apoteker |
| **Sec 4** | `W16` | `14:764` | Retur Obat & Penyesuaian Tagihan Otomatis | Apoteker |
| **Sec 4** | `W26` | `14:844` | Modal `Keamanan Akun`: Ubah Kata Sandi, PIN 6-Digit & Cabut Sesi JWT | Semua Peran Staf |
| **Sec 5** | `W6` | `15:485` | Daftar Tagihan Terpadu & Verifikasi Penjamin | Kasir / Resepsionis |
| **Sec 5** | `W8` | `15:582` | Kasir POS Pembayaran & Kuitansi Kertas Resmi | Kasir / Resepsionis |
| **Sec 5** | `W12` | `15:713` | Manajemen Pengguna & Hak Akses 7 Peran | Admin SIMRS |
| **Sec 5** | `W17` | `15:863` | Penjadwalan Dokter Mingguan 12 Poli, Kuota & Pengganti | Admin SIMRS |
| **Sec 5** | `W7` | `15:961` | Monitoring Sistem, Audit SHA-256 & Hasil Uji JMeter (`865,19 RPS`) | Admin SIMRS / TI |
| **Sec 5** | `W9` | `15:1076` | Ringkasan Eksekutif RS (`Kurva Ilustrasi · Batang Live`, BOR & Donut 3-Luminansi) | Direktur RS |
| **Sec 6** | `W23` | `16:633` | Portal Web Pasien (Profil Keluarga, Kartu QR, Pelacak 5-Tahap & Layanan Tersemat) | Pasien |
| **Sec 6** | `W24` | `16:837` | Riwayat Medis Pasien Web (Apple Health PHR & Ekspor PDF) | Pasien |
