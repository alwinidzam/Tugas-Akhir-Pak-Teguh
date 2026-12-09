# Panduan Figma Multi-Platform High-End (45 Layar + Design System + Prototype)
## Fons Vitae Foundation · International-Standard Hospital Portal (SIMRS & E-Prescription)

- **Link Figma Live:** https://www.figma.com/design/7GIwcDh7zBJHCS7UEJWD77
- **Kelompok 4 (UNISNU Jepara):** Thalia Alfi Wahab (`251240001658`), Muhammad Alwi Nidzam (`251240001589`), Ahmad Alina Jagad (`251240001610`), Muhammad Azidun Naim (`251240001639`)
- **Identitas Visual:** Fons Vitae Foundation · *In Vita, Spes.* · Kanvas Warm Alabaster (`#F5F2F1`) + floating white Bento cards (`20px`) + Burgundy (`#6B0F22`) + Champagne Gold (`#D4A553`), logo primer standalone (`146px` Login Desktop, `184px` Login Mobile, `58px` Sidebar) dengan mode `MULTIPLY` tanpa bingkai.
- **Hasil Audit Otomatis & Visual:** **45 layar operasional penuh** (`21 Mobile + 24 Web + Page 3 Design System`), bilingual `ID | EN`, pintasan darurat `IGD 24 Jam · 119`, `Profil Pasien Aktif` (keluarga), **Apple Health Medical History** (`M9` & `W24`), **Luxury Inset Pavilion Login** (`W1`), donut 3-luminansi (`W9`), **0 overflow**, **0 em dash**, **0 akun uji coba**, dan tangkapan layar verifikasi akhir tersimpan di [`03_UI_UX/screenshots/v3_figma_final/`](screenshots/v3_figma_final/).

---

## Halaman 1 · Mobile App High-End (21 Layar · iPhone 390×844 · 60 Koneksi Prototype)

Seluruh layar Mobile mematuhi standar Apple HIG (safe area 44 px atas / 34 px bawah, target sentuh >= 44 px, navigasi bawah 4 tab satu kata `Beranda · Layanan · Obat · Tagihan`, alur transaksi fokus dengan tombol kembali `←` dan CTA melekat di bawah), fitur **Pin Layanan Kesehatan ("Layanan Tersemat")**, serta **Cek Jadwal Tanpa Login (*Guest-First Discovery*)**.

| Seksi | Kode | Node ID | Nama Layar | Fitur Kunci |
| :--- | :---: | :---: | :--- | :--- |
| **Sec 1** | `M1` | `58:3` | Masuk Akun Pasien & Staf | Logo 96 px, tombol `Cek Jadwal Dokter Tanpa Masuk`, pintasan IGD 24 Jam |
| **Sec 1** | `M11` | `58:39` | Daftar Akun Pasien Baru | NIK, data diri, pilihan BPJS/Mandiri/Asuransi, alergi, buat PIN |
| **Sec 1** | `M2` | `58:97` | Beranda Pasien (Kontekstual) | Search cerdas, tombol IGD, kartu antrean koheren, **Layanan Tersemat (Pin)**, cek vital bahasa awam |
| **Sec 1** | `M12` | `58:242` | Kartu Antrean QR & Batal Kunjungan | QR besar siap pindai, info antrean berjalan, batal kunjungan kembalikan kuota |
| **Sec 1** | `M14` | `58:283` | Notifikasi, Profil & Anggota Keluarga | Kartu RM & alergi, **Anggota Keluarga**, kelola **Layanan Tersemat**, log notifikasi |
| **Sec 2** | `M17` | `59:3` | Pusat Layanan RS & 12 Poliklinik | Filter `Tersemat (3)`, Panduan Keluhan, 12 Poliklinik + ikon Pin tiap poli, pintasan MCU & Kamar |
| **Sec 2** | `M18` | `59:145` | Cek Jadwal Live Dokter (Poli Gigi) | Tombol Pin header, status `Sedang praktik`, antrean `C-006`, sisa slot Pagi/Sore, **Dokter Pengganti** |
| **Sec 2** | `M3` | `59:228` | Konfirmasi Reservasi 1 Layar | Pilih `Diri sendiri` / `Anggota Keluarga`, pilih jam kedatangan, jaminan BPJS/Mandiri/Asuransi |
| **Sec 2** | `M21` | `59:290` | Info Kamar Rawat Inap & Fasilitas | Ketersediaan kamar real-time (VVIP Suite, VIP, Kelas 1–2, ICU/NICU/Isolasi) & tarif transparan |
| **Sec 2** | `M20` | `59:349` | MCU Eksekutif, Telemedisin & Homecare | Paket MCU Platinum/Silver, Telekonsultasi Video Dokter, Vaksinasi & Homecare |
| **Sec 3** | `M19` | `60:3` | Darurat IGD 24 Jam & Panggil Ambulans | Panggil cepat IGD, titik jemput GPS, kirim otomatis golongan darah & alergi ke Dokter IGD |
| **Sec 3** | `M6` | `60:61` | Jadwal Obat, E-Etiket & Antar Obat | Progres minum obat konsisten, jadwal pagi/siang/malam, **Layanan Antar Obat ke Rumah**, info alergi |
| **Sec 3** | `M9` | `60:139` | Hasil Lab, Radiologi & Surat Medis | Hasil Darah Rutin, ekspertise Rontgen/MRI, unduh PDF Surat Sakit & jadwal kontrol |
| **Sec 3** | `M7` | `60:202` | Tagihan & Rincian Biaya Terpadu | Rincian transparan konsultasi, lab, obat, potongan Asuransi/BPJS, tombol bayar QRIS |
| **Sec 3** | `M13` | `60:272` | Pembayaran QRIS & Kuitansi Lunas | Konfirmasi lunas instan, kuitansi resmi ber-QR (`KWT-20261204-018`) |
| **Sec 4** | `M15` | `61:9` | Antrean Triase Poli & IGD (Perawat) | Filter antrean Poli/IGD, prioritas warna, ketuk langsung masuk form triase |
| **Sec 4** | `M10` | `61:83` | Input Triase & Tanda Vital (Perawat) | Skor NEWS2 otomatis, grid 6 vital, skrining alergi, kirim ke dokter |
| **Sec 4** | `M4` | `61:152` | Antrean Pasien Dokter (Mobile) | Peringatan permintaan klarifikasi Apoteker, daftar pasien siap periksa & rujukan internal |
| **Sec 4** | `M16` | `61:238` | Jadwal Praktik & Ajukan Cuti Dokter | Jadwal mingguan dokter, kuota harian, form cuti + usulan dokter pengganti |
| **Sec 4** | `M8` | `61:307` | Pemeriksaan, Rujuk Internal & E-Resep | Peringatan alergi, SOAP/ICD-10, order Lab, Rujuk Poli Lain, E-Resep aman |
| **Sec 4** | `M5` | `61:356` | Ketersediaan Obat Formularium (Dokter) | Status ketersediaan obat publik (Tersedia / Menipis / Kosong) tanpa bocorkan rak internal |

---

## Halaman 2 · Web Portal SIMRS High-End (24 Layar · Desktop 1440×900)

Setiap peran menggunakan **komposisi layar khusus** (bukan cetakan dashboard seragam), bahasa RS Indonesia & Inggris (`ID | EN`), akses darurat `IGD 24 Jam · 119`, dan metrik teknis JMeter dipisahkan khusus di `W7` Admin IT.

| Seksi | Kode | Node ID | Nama Layar | Peran / Unit |
| :--- | :---: | :---: | :--- | :--- |
| **Sec 1** | `W1` | `64:3` | Masuk Portal SIMRS (Luxury Inset Pavilion + `IGD 24 Jam · 119` + `ID/EN`) | Publik / Semua Peran |
| **Sec 1** | `W9` | `64:42` | Ringkasan Eksekutif RS (Spline Chart, BOR & Donut 3-Luminansi) | Direktur RS |
| **Sec 1** | `W2` | `64:259` | Loket Pendaftaran Multi-Poli & Check-In (Hairline Table) | Resepsionis |
| **Sec 1** | `W14` | `64:514` | Master Pasien (MPI WNI/Paspor) & Registrasi Baru | Resepsionis |
| **Sec 1** | `W13` | `64:726` | Layar TV Antrean Publik Multi-Poli & Farmasi (Full-Screen) | Ruang Tunggu Publik |
| **Sec 2** | `W19` | `65:3` | Instalasi Gawat Darurat (IGD 24 Jam · Zona Acuity) | Tim IGD 24 Jam |
| **Sec 2** | `W20` | `65:180` | Manajemen Rawat Inap & Bed Board (VVIP Suite s.d. ICU) | Rawat Inap & Admisi |
| **Sec 2** | `W21` | `65:361` | Kamar Operasi (IBS) & WHO Surgical Safety Checklist | Tim Bedah & OK |
| **Sec 3** | `W10` | `66:3` | Meja Triase & Tanda Vital Perawat (Clinical Workbench) | Perawat Poli |
| **Sec 3** | `W11` | `66:169` | Rekam Medis & Konsultasi Dokter (3-Pane EHR) | Dokter |
| **Sec 3** | `W18` | `66:315` | Modul Spesialistik (Odontogram 32 Gigi) & Rujukan Internal | Dokter Spesialis |
| **Sec 3** | `W15` | `66:542` | Revisi Resep Klarifikasi v1->v2, Blokir Alergi & Break-Glass | Dokter |
| **Sec 3** | `W22` | `66:659` | Laboratorium (LIS Nilai Kritis) & Radiologi (MRI 3T / PACS) | Penunjang Medis |
| **Sec 4** | `W3` | `68:3` | Antrean Telaah Resep (Rawat Jalan, IGD & Ranap UDD) | Apoteker |
| **Sec 4** | `W4` | `68:133` | Penyerahan Obat FEFO, Stiker E-Etiket & Antar Obat | Apoteker |
| **Sec 4** | `W5` | `68:241` | Inventori Multi-Batch FEFO & Penerimaan Gudang | Apoteker |
| **Sec 4** | `W16` | `68:451` | Retur Obat & Penyesuaian Tagihan Otomatis | Apoteker |
| **Sec 5** | `W6` | `69:3` | Daftar Tagihan Terpadu & Verifikasi Penjamin | Kasir / Resepsionis |
| **Sec 5** | `W8` | `69:232` | Kasir POS Pembayaran & Kuitansi Kertas Resmi | Kasir / Resepsionis |
| **Sec 5** | `W12` | `69:368` | Manajemen Pengguna & Hak Akses 7 Peran | Admin SIMRS |
| **Sec 5** | `W17` | `69:575` | Penjadwalan Dokter Mingguan 12 Poli, Kuota & Pengganti | Admin SIMRS |
| **Sec 5** | `W7` | `69:797` | Monitoring Sistem, Audit SHA-256 & Hasil Uji JMeter | Admin SIMRS / TI |
| **Sec 6** | `W23` | `83:208` | Portal Web Pasien (Profil Keluarga, Kartu QR, Pelacak & Layanan Tersemat) | Pasien |
| **Sec 6** | `W24` | `83:370` | Riwayat Medis Pasien Web (Apple Health PHR & Ekspor PDF) | Pasien |

---

## Halaman 3 · Design System, Komponen & UI States (`57:21`)
- **19 Token Warna Lokal** (*Fons Vitae Clinical Heritage*, WCAG AA) dengan `scopes` & `codeSyntax` Web CSS.
- **9 Gaya Tipografi Lokal** (*Cinzel*, *EB Garamond Italic*, *Lato*) + **2 Effect Styles**.
- **11 Komponen Figma Asli:** `Button/Primary`, `Button/Secondary`, `Button/Emergency IGD`, `Chip/PinnedService`, `Artifact/Stiker E-Etiket RS`, `Artifact/Odontogram Poli Gigi`, `Artifact/Kartu Kamar Rawat Inap`, `Artifact/Kuitansi Resmi RS`, `State/Empty State`, `State/Error State`, dan `State/Confirm Dialog`.
