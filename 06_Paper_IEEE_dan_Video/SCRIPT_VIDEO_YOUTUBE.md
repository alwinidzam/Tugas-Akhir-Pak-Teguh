# Panduan Produksi, Storyboard Detail & Naskah Single VO YouTube (Thalia Alfi Wahab)

**Proyek Akhir PjBL ADPL (`24TIF301`) · Program Studi Teknik Informatika · UNISNU Jepara · Kelompok 4**  
**Dosen Pengampu:** Bapak Teguh Tamrin, S.Kom., M.Kom.  
**Studi Kasus:** Opsi B, Skema 2 (Redesain Arsitektur SIMRS Multi-Platform & Modul E-Prescription Obat, **Fons Vitae Foundation · *In Vita, Spes.***)  
**Narator Tunggal (Single Voice-Over):** **Thalia Alfi Wahab (`NIM 251240001658`)**  
**Target Durasi Video:** **`13:30`** (`810` detik, tepat di tengah syarat wajib `10 - 15 menit`)

> **Tips Buka Panduan Ini:** Jika dibuka di VS Code, tekan `Ctrl + Shift + V` agar seluruh tautan file, tabel storyboard, dan kutipan naskah tampil rapi dan bisa langsung diklik.  
> **Video Bisu Siap Dubbing (`1920x1080`, sudah jadi):** [FULL_VIDEO_SINGLE_VO_SILENT_13m30s.webm](video_footage_single_vo/FULL_VIDEO_SINGLE_VO_SILENT_13m30s.webm) (`13:29.84`, `104,21 MB`) atau gunakan **12 klip terpisah** yang tertaut di setiap scene di bawah.  
> **Pendamping Lain:** [Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf](Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf) (versi PDF cetak 21 halaman A4 + 24 thumbnail layar) · [VIDEO_MOODBOARD_STORYBOARD.html](VIDEO_MOODBOARD_STORYBOARD.html) (teleprompter interaktif di browser).

---

## 1. Ketentuan Wajib Upload, Rubrik Penilaian & Kredit Tim

### 1.1 Aturan Pengumpulan (Sesuai [projec akhir ansi.docx](../projec%20akhir%20ansi.docx) Hal. 3)
- **Judul Wajib YouTube:** `[PjBL ADPL UNISNU] Kelompok 4 - Redesain Arsitektur SIMRS Fons Vitae Foundation`
- **Durasi Wajib:** `10 - 15 menit` (target panduan ini **`13:30`**).
- **Visibilitas YouTube:** **Public** atau **Unlisted** (jangan *Private*, agar dosen bisa membuka tautannya).
- **Channel Upload:** Channel YouTube pribadi salah satu anggota kelompok.
- **Berkas Pengumpulan LMS / Classroom (Pertemuan 16 / UAS):**
  1. Link URL video YouTube.
  2. [Paper_IEEE_Fons_Vitae_Foundation.pdf](Paper_IEEE_Fons_Vitae_Foundation.pdf) (6 halaman final).
  3. [Paper_IEEE_Fons_Vitae_Foundation.docx](Paper_IEEE_Fons_Vitae_Foundation.docx) (berkas Word final).

### 1.2 Peta Bobot Rubrik Penilaian (Total 100%)
| Komponen Evaluasi | Bobot | Dijelaskan di Scene |
| :--- | :---: | :---: |
| Spesifikasi Kebutuhan (SRS, FR vs NFR, RTM) | **20%** | Scene 02 & Scene 03 |
| Arsitektur ISO/IEC/IEEE 42010 & 3 Pilar David Parnas | **25%** | Scene 04 & Scene 05 |
| Prototipe UI/UX Figma & Design Patterns pada Kode PoC | **20%** | Scene 06, Scene 07, Scene 08 & Scene 09 |
| Stress Test & Audit Kinerja (`latency <= 1,5 dtk`, anti over-dispensing) | **15%** | Scene 10 & Scene 11 |
| Video Presentasi YouTube & Laporan Paper IEEE | **20%** | Seluruh Video (`01-12`) & Scene 12 |

### 1.3 Kredit Anggota Kelompok 4 (Tetap Dibacakan & Tampil di Title/End Card)
| Nama Anggota | NIM | Peran & Kontribusi Proyek |
| :--- | :---: | :--- |
| **Thalia Alfi Wahab** *(Narator VO)* | `251240001658` | Analisis Kebutuhan (`SRS IEEE 29148 v1.1`), Use Case, RTM, Paper IEEE & Pengisi Suara |
| **Muhammad Alwi Nidzam** | `251240001589` | Arsitektur `ISO/IEC/IEEE 42010`, 3 Pilar David Parnas & Topologi `5.000 Users` |
| **Muhammad Azidun Naim** | `251240001639` | Prototipe 88 Layar Figma (3 Halaman), Design System V03 & Pengujian UI Web App 7 Peran |
| **Ahmad Alina Jagad** | `251240001610` | Backend PoC Node.js Stdlib, Uji Integrasi (`14/14 PASS`) & Stress Test JMeter `5.6.3` |

---

## 2. Daftar Lengkap Semua File & Tautan yang Perlu Dibuka

Ada **dua cara kerja** untuk Thalia. Pilih salah satu sesuai kebutuhan:

### Opsi A · Cara Cepat (Direkomendasikan): Dubbing VO di Atas Video Bisu yang Sudah Jadi
Kamu **tidak perlu** membuka Word, VS Code, atau klik Web App satu per satu karena seluruh layar sudah direkam bersih `1920x1080` di folder `video_footage_single_vo/`:
1. Buka **Microsoft Clipchamp** (bawaan Windows) atau editor video pilihanmu.
2. Impor **12 klip terpisah** (`scene_01` s.d. `scene_12`, jauh lebih mudah digeser jika tempo bicara meleset 2-3 detik per scene) atau impor 1 file utuh [FULL_VIDEO_SINGLE_VO_SILENT_13m30s.webm](video_footage_single_vo/FULL_VIDEO_SINGLE_VO_SILENT_13m30s.webm).
3. Putar tiap klip sambil merekam suara Thalia membaca blok **Naskah VO** pada Bagian 5 di bawah.
4. *(Opsional)* Jika dosen ingin melihat kanvas Figma yang digeser manual atau PowerShell JMeter berjalan langsung, cukup ganti hanya **Scene 06** atau **Scene 10**.

### Opsi B · Jika Ingin Rekam Layar Manual dari Nol (OBS / Win + G)
Siapkan tepat **4 kelompok jendela** ini sebelum menekan *Start Recording*:

1. **Browser Chrome (Zoom `100%`, 6 Tab Berurutan):**
   - Tab 1 (Paper IEEE PDF, zoom `115%`): [Paper_IEEE_Fons_Vitae_Foundation.pdf](Paper_IEEE_Fons_Vitae_Foundation.pdf)
   - Tab 2 (Figma 88 Layar UI + DS V03): https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G
   - Tab 3 (Web App Live Lokal): http://127.0.0.1:3000 *(jalankan `npm run dev` dulu, lihat Bagian 6.1)*
   - Tab 4 (JMeter Smoke Report, opsional): [results_smoke/report/index.html](../05_Stress_Test/results_smoke/report/index.html)
   - Tab 5 (JMeter Stress Report): [results_stress/report/index.html](../05_Stress_Test/results_stress/report/index.html)
   - Tab 6 (JMeter Concurrency Report): [results_concurrency/report/index.html](../05_Stress_Test/results_concurrency/report/index.html)
2. **Microsoft Word (Zoom `130%`, 3 Dokumen):**
   - [projec akhir ansi.docx](../projec%20akhir%20ansi.docx) (buka Halaman 2, Tabel Opsi B)
   - [SRS_SIMRS_Fons_Vitae_Foundation.docx](../01_SRS/SRS_SIMRS_Fons_Vitae_Foundation.docx) (`v1.1`, 6 halaman)
   - [Dokumen_Arsitektur_Fons_Vitae_Foundation.docx](../02_Arsitektur/Dokumen_Arsitektur_Fons_Vitae_Foundation.docx) (6 halaman)
3. **Gambar Diagram HD (Buka di Photos / Preview atau Tab Chrome):**
   - [use_case.png](../02_Arsitektur/diagrams/use_case.png)
   - [component_parnas.png](../02_Arsitektur/diagrams/component_parnas.png)
   - [deployment_ieee42010.png](../02_Arsitektur/diagrams/deployment_ieee42010.png)
   - [jmeter_results_chart.png](../02_Arsitektur/diagrams/jmeter_results_chart.png)
   - [DS_design_system.png](../03_UI_UX/screenshots/DS_design_system.png)
   - Aset Title/End Card: [fons-vitae-pavilion.jpg](../03_UI_UX/web_demo/assets/fons-vitae-pavilion.jpg) & [fons-vitae-logo.png](../03_UI_UX/web_demo/assets/fons-vitae-logo.png)
4. **VS Code (Font `16 - 18 px`, Minimap disembunyikan) + PowerShell:**
   - [README.md](../README.md) & [Arsitektur_IEEE42010_Parnas.md](../02_Arsitektur/Arsitektur_IEEE42010_Parnas.md)
   - [InventoryRepository.js](../04_PoC_Backend/src/repositories/InventoryRepository.js)
   - [EPrescriptionFacade.js](../04_PoC_Backend/src/facades/EPrescriptionFacade.js)
   - [BillingObserver.js](../04_PoC_Backend/src/observers/BillingObserver.js)
   - [AuditTrailObserver.js](../04_PoC_Backend/src/observers/AuditTrailObserver.js)
   - [authJwt.js](../04_PoC_Backend/src/middleware/authJwt.js)
   - [package.json](../04_PoC_Backend/package.json) & [eprescription.test.js](../04_PoC_Backend/test/eprescription.test.js)
   - [simrs_stress_test.jmx](../05_Stress_Test/simrs_stress_test.jmx), [simrs_concurrency_test.jmx](../05_Stress_Test/simrs_concurrency_test.jmx), [run_jmeter_tests.ps1](../05_Stress_Test/run_jmeter_tests.ps1), [results_summary.json](../05_Stress_Test/results_summary.json), [AUDIT_KINERJA_DAN_KODE.md](../05_Stress_Test/AUDIT_KINERJA_DAN_KODE.md)

---

## 3. Mood Board Visual, Arahan Suara Khusus Thalia & Tata Letak OBS

### 3.1 Mood Board Visual (*Calm Luxury Clinical Editorial*)
- **Palet Warna:** Warm Alabaster `#F5F2F1` (latar), Pure White `#FFFFFF` (kartu), Burgundy `#6B0F22` (primer), Champagne Gold `#D4A553` (aksen; teks kecil `#7D5D22`), Mineral Sage `#6B9B94` (klinis/sukses), Teks Utama `#181516`, Teks Sekunder `#574D4F`.
- **Tipografi:** `Cinzel` (judul institusi), `EB Garamond Italic` (moto *In Vita, Spes.*), `Plus Jakarta Sans` (isi klinis & label), `JetBrains Mono` (kode, perintah terminal & timestamp).
- **Busana (jika menyalakan kamera PiP pojok kanan bawah):** Pakaian polos putih, krem, abu tua, hitam, atau maroon dengan latar ruangan rapi agar selaras dengan palet video.
- **Transisi:** *Cross Dissolve* tenang `250 - 300 ms` antar-scene (hindari efek *spin*, *glitch*, atau suara *whoosh* keras).

### 3.2 Panduan Teknis Rekaman Suara Thalia (Single VO)
- **Karakter suara:** Tenang, jelas, percaya diri, dan ramah, seperti sedang mempresentasikan hasil riset di depan dosen secara langsung (bukan terburu-buru dan bukan datar seperti membaca daftar belanja).
- **Tempo ideal:** **`140 - 155` kata per menit** (total naskah **`2.101` kata** = **`13:30 - 14:45`**, tetap aman di bawah batas `15:00`). Jika membaca lebih santai pada Scene 01, 06, 07, atau 08, cukup tahan *freeze-frame* klip `.webm` 5-10 detik di editor.
- **Jarak & posisi mic:** `12 - 15 cm` dari mulut, agak miring sekitar `30 derajat` supaya huruf `P`, `B`, dan `T` tidak meletup.
- **Trik anti salah ucap:** Rekam **per scene** (12 file audio terpisah atau 12 klik rekam di Clipchamp). Kalau keseleo lidah di Scene 08, cukup ulang Scene 08 (`75 detik`) tanpa mengulang dari awal.
- **Pengaturan audio (OBS / editor):** `Noise Suppression (RNNoise)` -> `Compressor (rasio 3:1)` -> `Limiter (-1.5 dB)`. Target volume akhir sekitar **`-14 LUFS`**.
- **Jeda napas:** Ikuti penanda **`[jeda 1 dtk]`** di naskah agar pendengar sempat melihat layar yang berubah.
- **Musik latar (opsional):** Piano/ambient instrumental pelan di volume **`-28 dB` sampai `-32 dB`** hanya di **Scene 01 (`00:00 - 00:40`)** dan penutup **Scene 12 (`13:05 - 13:30`)**. Matikan BGM selama penjelasan SRS, arsitektur, demo, kode, dan JMeter agar suara Thalia 100% dominan.

### 3.3 Tata Letak Kamera (`1920 x 1080`, 25-30 fps)
- **Layout A (`00:00 - 00:40` & `13:05 - 13:30`):** Title Card / End Card layar penuh berlatar paviliun Fons Vitae, logo, judul, dan kredit 4 anggota Kelompok 4.
- **Layout B (`00:40 - 13:05`):** Layar penuh (`Full Screen VO`). Jika Thalia ingin memasang **webcam PiP**, letakkan di **pojok kanan bawah** ukuran `300 x 170 px`, sudut membulat `14 px`, jarak `24 px` dari tepi. Area kanan bawah pada slide editorial dan Web App sudah disisakan aman agar tidak menutupi judul, sidebar kiri, label langkah pojok kiri bawah, maupun tombol kanan atas (`IGD 24 Jam · 119`, `ID | EN`, `Muat Ulang`).

---

## 4. Master Storyboard Ringkas (12 Scene · Total `13:30`)

| Scene | Babak | Timestamp | Durasi | File Video Bisu Siap Dubbing | Ringkasan Visual Utama | Rubrik |
| :---: | :--- | :---: | :---: | :--- | :--- | :---: |
| **01** | 1 · Pembuka & SRS | `00:00 - 00:40` | `00:40` | [scene_01_pembukaan_00m40s.webm](video_footage_single_vo/scene_01_pembukaan_00m40s.webm) | Title Card (kredit 4 anggota) -> Struktur 6 folder & 5 babak | Identitas |
| **02** | 1 · Pembuka & SRS | `00:40 - 01:40` | `01:00` | [scene_02_masalah_opsi_b_01m00s.webm](video_footage_single_vo/scene_02_masalah_opsi_b_01m00s.webm) | Soal Opsi B + bedah `PROB-01`, `PROB-02`, `PROB-03` | **SRS 20%** |
| **03** | 1 · Pembuka & SRS | `01:40 - 03:30` | `01:50` | [scene_03_srs_usecase_rtm_01m50s.webm](video_footage_single_vo/scene_03_srs_usecase_rtm_01m50s.webm) | `SRS v1.1`, 7 peran RBAC+ABAC, Use Case, `UC-04`, NFR, RTM | **SRS 20%** |
| **04** | 2 · Arsitektur | `03:30 - 04:55` | `01:25` | [scene_04_arsitektur_parnas_01m25s.webm](video_footage_single_vo/scene_04_arsitektur_parnas_01m25s.webm) | Stakeholders IEEE 42010 & Component Diagram 3 Pilar Parnas | **Ars 25%** |
| **05** | 2 · Arsitektur | `04:55 - 06:05` | `01:10` | [scene_05_interfaces_deployment_01m10s.webm](video_footage_single_vo/scene_05_interfaces_deployment_01m10s.webm) | Tabel Lollipop/Socket & Deployment View `5.000 Users` | **Ars 25%** |
| **06** | 3 · Figma & Demo | `06:05 - 06:55` | `00:50` | [scene_06_figma_baseline_00m50s.webm](video_footage_single_vo/scene_06_figma_baseline_00m50s.webm) | Figma 88 layar UI (3 halaman): Page 1 DS V03, Page 2 Mobile (40), Page 3 Desktop (48 + Tablet) | **UI 20%** |
| **07** | 3 · Figma & Demo | `06:55 - 08:15` | `01:20` | [scene_07_live_demo_part1_01m20s.webm](video_footage_single_vo/scene_07_live_demo_part1_01m20s.webm) | **Live Web App (1):** Login, TV, 12 Poli, Pasien, Resepsionis, Perawat | **UI 20%** |
| **08** | 3 · Figma & Demo | `08:15 - 09:30` | `01:15` | [scene_08_live_demo_part2_01m15s.webm](video_footage_single_vo/scene_08_live_demo_part2_01m15s.webm) | **Live Web App (2):** Dokter, Apoteker, Kasir, Direktur, Admin | **UI 20%** |
| **09** | 4 · Kode & JMeter | `09:30 - 11:05` | `01:35` | [scene_09_kode_backend_npm_test_01m35s.webm](video_footage_single_vo/scene_09_kode_backend_npm_test_01m35s.webm) | Backend Node.js stdlib modular (`src/routes/`) + output `npm test` `14/14 PASS` | **PoC 20%** |
| **10** | 4 · Kode & JMeter | `11:05 - 12:00` | `00:55` | [scene_10_stress_test_jmeter_00m55s.webm](video_footage_single_vo/scene_10_stress_test_jmeter_00m55s.webm) | `run_jmeter_tests.ps1`, Smoke `950,87 RPS`, Stress `897,29 RPS` | **Test 15%** |
| **11** | 4 · Kode & JMeter | `12:00 - 12:30` | `00:30` | [scene_11_dashboard_jmeter_00m30s.webm](video_footage_single_vo/scene_11_dashboard_jmeter_00m30s.webm) | **Live Dashboard HTML** Stress & Concurrency (`10 OK / 40 409`) | **Test 15%** |
| **12** | 5 · Closing | `12:30 - 13:30` | `01:00` | [scene_12_paper_ieee_closing_01m00s.webm](video_footage_single_vo/scene_12_paper_ieee_closing_01m00s.webm) | Paper IEEE 6 halaman (`TABEL I-VIII`) & End Card kredit tim | **Paper 20%** |

---

## 5. Storyboard Detail, File Dibuka, Naskah VO Thalia & Penjelasan Materi

> **Cara Membaca Naskah:**  
> - `[00:25]` = patokan waktu pergantian layar/shot (jangan dibaca keras).  
> - `[jeda 1 dtk]` = berhenti sebentar untuk ambil napas (jangan dibaca keras).  
> - Kata **tebal** = beri sedikit penekanan intonasi agar jelas terdengar.  
> - Bagian **Bekal Pemahaman Thalia** = penjelasan bahasa sehari-hari supaya kamu benar-benar paham materinya (bukan dibaca di video).

---

### Scene 01 · Pembukaan, Perkenalan Kelompok 4 & Struktur Proyek
- **Babak:** 1 · Pembuka & SRS
- **Timestamp / Durasi:** `00:00 - 00:40` (`40 detik`)
- **Video Bisu Siap Dubbing:** [scene_01_pembukaan_00m40s.webm](video_footage_single_vo/scene_01_pembukaan_00m40s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Title Card: [fons-vitae-pavilion.jpg](../03_UI_UX/web_demo/assets/fons-vitae-pavilion.jpg) + [fons-vitae-logo.png](../03_UI_UX/web_demo/assets/fons-vitae-logo.png)
  - Struktur folder & ringkasan: [README.md](../README.md) (root `c:\TUGAS AKHIR PAK GUH\`)

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `1A` | `00:00 - 00:25` | `25 dtk` | **Title Card** layar penuh berlatar paviliun Fons Vitae, logo institusi, judul proyek, nama dosen pengampu, dan 4 kartu anggota Kelompok 4 beserta NIM. | Diam tenang agar mata dosen sempat membaca judul & daftar NIM. | BGM piano pelan (`-28 dB`). Nada salam hangat dan tegas. |
| `1B` | `00:25 - 00:40` | `15 dtk` | Layar kiri: pohon direktori `01_SRS/` sampai `06_Paper_IEEE_dan_Video/`. Layar kanan: 4 kartu peta pemaparan (`Babak 1` sampai `Babak 5`). | Jika manual, sorot perlahan folder `01` ke `06` di Explorer VS Code / `README.md`. | BGM mulai *fade out* di detik `00:38`. |

#### Naskah VO Siap Baca (Thalia · 121 kata · ~182 wpm)
> `[00:00]` Assalamualaikum warahmatullahi wabarakatuh. Yang terhormat Bapak Teguh Tamrin, S.Kom., M.Kom., dosen pengampu mata kuliah Analisis dan Desain Perangkat Lunak di **UNISNU Jepara**. `[jeda 0,5 dtk]` Perkenalkan, saya **Thalia Alfi Wahab**, NIM `251240001658`, mewakili **Kelompok 4** Teknik Informatika bersama rekan saya: **Muhammad Alwi Nidzam** NIM `251240001589`, **Muhammad Azidun Naim** NIM `251240001639`, dan **Ahmad Alina Jagad** NIM `251240001610`.
>
> Dalam video ini, saya akan memaparkan proyek akhir **Opsi B**, yaitu Redesain Arsitektur **SIMRS Multi-Platform** dan Modul **E-Prescription Obat** pada **Fons Vitae Foundation**, menggunakan **Skema 2**: *Model-Centric* dengan *Proof-of-Concept* backend dan uji beban **Apache JMeter**. `[jeda 1 dtk]`
>
> `[00:25]` Seluruh artefak tersusun rapi dalam **enam folder**, mulai dari dokumen SRS, desain arsitektur, prototipe UI/UX, kode backend Node.js, hasil stress test JMeter, hingga Paper IEEE 6 halaman. Mari kita mulai dari bedah masalah.

#### Bekal Pemahaman Thalia
- **Kenapa pakai Opsi B?** Di soal Pak Teguh ada dua kasus: Opsi A (SIAKAD KRS kampus) dan Opsi B (SIMRS rumah sakit & resep obat). Kelompok kita memilih **Opsi B** dengan nama institusi fiktif **Fons Vitae Foundation** (moto *In Vita, Spes.* artinya "Di dalam kehidupan, ada harapan").
- **Apa bedanya Skema 1 dan Skema 2?** Skema 1 hanya gambar diagram + kerangka kode kosong. Kelompok kita mengambil **Skema 2**, artinya selain diagram, kita benar-benar membuat backend + Web App yang bisa dijalankan dan diuji beban sungguhan.

---

### Scene 02 · Bedah 3 Akar Masalah Sistem Lama (Opsi B)
- **Babak:** 1 · Pembuka & SRS (**Bobot SRS 20%**)
- **Timestamp / Durasi:** `00:40 - 01:40` (`1 menit`)
- **Video Bisu Siap Dubbing:** [scene_02_masalah_opsi_b_01m00s.webm](video_footage_single_vo/scene_02_masalah_opsi_b_01m00s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Soal resmi: [projec akhir ansi.docx](../projec%20akhir%20ansi.docx) (Halaman 2, Bagian 3: *Pilihan Studi Kasus Real-World*, baris **OPSI B**, zoom `130%`)
  - Tabel masalah: [SRS_SIMRS_Fons_Vitae_Foundation.docx](../01_SRS/SRS_SIMRS_Fons_Vitae_Foundation.docx) (Halaman 2, baris `PROB-01`, `PROB-02`, `PROB-03`, zoom `130%`)

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `2A` | `00:40 - 00:54` | `14 dtk` | Kiri: Halaman 2 [projec akhir ansi.docx](../projec%20akhir%20ansi.docx) (baris Opsi B). Kanan: ringkasan 3 kartu `PROB-01`, `PROB-02`, `PROB-03`. | Arahkan kursor ke baris **OPSI B** pada tabel soal. | BGM mati total; suara jernih. |
| `2B` | `00:54 - 01:10` | `16 dtk` | Kiri: Tabel Masalah SRS (`srs_p2`). Kanan: kartu **`PROB-01`** tersorot penuh (`5.000 users`, target `>= 300 RPS`, `<= 1,5 dtk`); kartu lain diredupkan. | Sorot baris `PROB-01` (gejala, akar masalah, dampak). | Tekankan angka **5.000 pengguna**. |
| `2C` | `01:10 - 01:25` | `15 dtk` | Kiri: diagram **ilustrasi Race Condition tanpa lock** (Apoteker A & B sama-sama membaca stok `10`, memotong `8`, total `16` unit terjual). Kanan: kartu **`PROB-02`** tersorot. | Telusuri panah dari Apoteker A dan B ke `DB_Stok_Obat`. | Jelaskan pelan bagian "baca angka yang sama". |
| `2D` | `01:25 - 01:40` | `15 dtk` | Kiri: diagram perbandingan **Tight Coupling** (`Billing -> SELECT * FROM stok_obat`) vs **Low Coupling** (`Event Bus PRESCRIPTION_DISPENSED`). Kanan: kartu **`PROB-03`** tersorot. | Bandingkan alur merah di atas dan alur hijau di bawah. | Tutup dengan transisi ke SRS. |

#### Naskah VO Siap Baca (Thalia · 151 kata · ~151 wpm)
> `[00:40]` Sebelum masuk ke rancangan baru, mari kita lihat **tiga akar masalah** pada SIMRS lama sesuai brief kasus **Opsi B**. `[jeda 0,5 dtk]` Ketiga masalah inilah yang menjadi dasar seluruh keputusan arsitektur kelompok kami.
>
> `[00:54]` **Pertama, PROB-01**, yaitu masalah **skalabilitas**. Pada jam sibuk, ketika akses di loket pendaftaran dan apotek mencapai **5.000 pengguna**, aplikasi lama mudah melambat, *timeout*, hingga *crash* karena seluruh fitur masih berjalan di **satu server monolitik** tanpa pembagi beban dan tanpa *caching*.
>
> `[01:10]` **Kedua, PROB-02**, yaitu **over-dispensing** atau pemotongan stok ganda. Bayangkan sisa obat tinggal **10 unit**, lalu dua apoteker menekan tombol serahkan obat pada waktu yang hampir bersamaan. Tanpa penguncian transaksi, keduanya membaca angka 10 yang sama dan sama-sama lolos, sehingga stok fisik menjadi defisit atau minus.
>
> `[01:25]` **Ketiga, PROB-03**, yaitu **tight coupling**. Pada sistem lama, modul **Billing** atau kasir membaca langsung kolom tabel stok obat. Akibatnya, begitu tim gudang mengubah satu nama kolom atau kode rak penyimpanan, fitur penagihan kasir langsung ikut **error**.

#### Bekal Pemahaman Thalia
- **Monolitik** = semua fitur (login, antrean, resep, gudang, kasir) digabung di satu rumah/satu mesin. Kalau apotek membludak, kasir dan pendaftaran ikut lumpuh.
- **Race condition / Over-dispensing** = ibarat dua orang menarik saldo ATM Rp100 ribu di milidetik yang sama persis; kalau bank tidak mengunci rekening selama proses tarik, uang bisa keluar Rp200 ribu padahal saldo cuma Rp100 ribu.
- **Tight coupling** = dua komponen saling tempel terlalu erat. Karena kasir "mengintip" langsung isi tabel gudang, gudang tidak bebas berbenah tanpa merusak kasir.

---

### Scene 03 · SRS IEEE 29148 (`v1.1`), 7 Peran RBAC+ABAC, Use Case & RTM
- **Babak:** 1 · Pembuka & SRS (**Bobot SRS 20%**)
- **Timestamp / Durasi:** `01:40 - 03:30` (`1 menit 50 detik`)
- **Video Bisu Siap Dubbing:** [scene_03_srs_usecase_rtm_01m50s.webm](video_footage_single_vo/scene_03_srs_usecase_rtm_01m50s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Dokumen SRS: [SRS_SIMRS_Fons_Vitae_Foundation.docx](../01_SRS/SRS_SIMRS_Fons_Vitae_Foundation.docx) (`Hal. 1 -> 6`, zoom `130%`)
  - Diagram Use Case HD: [use_case.png](../02_Arsitektur/diagrams/use_case.png) (sumber edit: [use_case_diagram.drawio](../01_SRS/use_case_diagram.drawio))

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `3A` | `01:40 - 01:56` | `16 dtk` | Cover SRS `v1.1 · Desember 2026` (Hal. 1) + 3 kartu sorotan: IEEE 29148 & Permenkes 24/2022, **Unified Single Login**, *Least Privilege*. | Sorot baris `Versi & Tanggal: v1.1 · Desember 2026`. | Mulai babak solusi dengan nada mantap. |
| `3B` | `01:56 - 02:24` | `28 dtk` | Tampilan berdampingan **SRS Hal. 2 & Hal. 3**: Tabel **7 Aktor (`RBAC + ABAC`)** lengkap + kebutuhan `FR-01` dan `FR-02`. | Gulir pelan dari baris Direktur RS hingga Pasien. | Beri jeda mikro antar nama peran agar mudah diikuti. |
| `3C` | `02:24 - 02:48` | `24 dtk` | Diagram HD [use_case.png](../02_Arsitektur/diagrams/use_case.png) ukuran besar + 3 kartu penjelasan **`FR-01`**, **`FR-02`**, **`FR-03`** (prefix unik 12 poli & 12 event SSE). | Arahkan kursor mengelilingi *system boundary* (`UC-01` s.d. `UC-06`). | Tekankan relasi `<<include>>` dan `<<trigger event>>`. |
| `3D` | `02:48 - 03:10` | `22 dtk` | **SRS Hal. 5**: Spesifikasi **`UC-04`** (Main Flow `#usableQty` FEFO + Alternative Flow `A1`, `A2`, `A3` retur obat) dan Tabel **`NFR-01` s.d. `NFR-05`**. | Sorot `A3 (Retur Obat)` lalu turun ke tabel `NFR-01..05`. | Sebutkan angka target setiap NFR dengan jelas. |
| `3E` | `03:10 - 03:30` | `20 dtk` | **SRS Hal. 6**: Tabel **Requirements Traceability Matrix (RTM)** lengkap 8 baris (`FR-01..03` & `NFR-01..05`). | Tahan tenang, tunjukkan keterhubungan kolom ID -> Komponen -> Kode -> Uji. | Tekankan **100% terlacak**. |

#### Naskah VO Siap Baca (Thalia · 301 kata · ~164 wpm)
> `[01:40]` Untuk menjawab ketiga masalah tadi, tahap pertama adalah menyusun dokumen **SRS versi 1.1** mengacu pada standar **IEEE 29148** dan **Permenkes Nomor 24 Tahun 2022** tentang Rekam Medis Elektronik. Seluruh pengguna masuk melalui satu pintu **Unified Single Login** tanpa pemilih peran di layar. Server sendiri yang menetapkan peran **RBAC** dan batasan unit poliklinik **ABAC** ke dalam token **JWT**. `[jeda 1 dtk]`
>
> `[01:56]` Hak akses kami pisah tegas ke dalam **tujuh peran** berdasarkan prinsip *least privilege*. Pertama, **Direktur RS** yang hanya membaca analitik agregat. Kedua, **Admin IT** non-klinis yang mengelola akun dengan syarat wajib **PIN 6 digit** untuk staf medis serta jadwal poli. Ketiga, **Resepsionis dan Kasir** untuk pendaftaran hingga pembayaran, tanpa pernah bisa melihat catatan medis SOAP. Keempat, **Perawat Poli** untuk triase **NEWS2**, intake IGD, dan admisi kamar. Kelima, **Dokter** untuk pemeriksaan CPPT SOAP, E-Resep ber-CDSS, serta akses darurat **Break-Glass**. Keenam, **Apoteker** untuk telaah 7 Benar, *dispense* **FEFO**, dan retur obat. Ketujuh, **Pasien** dengan proteksi **anti-IDOR** sehingga hanya dapat membuka datanya sendiri. `[jeda 1 dtk]`
>
> `[02:24]` Pada **Use Case Diagram** ini, alur fungsional **FR-01 sampai FR-03** terhubung utuh, mulai dari pembuatan resep dokter, nomor antrean ber-prefix unik di **12 poliklinik**, *dispense* dengan penguncian stok, hingga penerbitan tagihan otomatis dan **12 event notifikasi real-time SSE**. `[jeda 1 dtk]`
>
> `[02:48]` Pada skenario utama **UC-04**, stok layak edar dihitung lewat *method* **usableQty** dengan urutan **FEFO**, dilengkapi alur alternatif **A1** penolakan stok kosong `HTTP 409`, **A2** *retry* aman dengan *Idempotency-Key*, dan **A3** retur obat yang mengembalikan stok serta mengubah status kunjungan menjadi *cancelled*. Kebutuhan non-fungsional juga kami kunci terukur: **NFR-01** minimal `300 RPS`, **NFR-02** latensi maksimal `1,5 detik`, **NFR-03** keamanan JWT dan RBAC, **NFR-04** nol persen *over-dispensing*, dan **NFR-05** isolasi database stok obat. `[jeda 1 dtk]`
>
> `[03:10]` Terakhir pada halaman 6, **Requirements Traceability Matrix** memetakan seluruh delapan kebutuhan tadi satu per satu dari dokumen SRS, komponen arsitektur, pola desain, berkas kode, hingga metode pengujiannya sehingga tidak ada satu pun kebutuhan yang terlewat.

#### Bekal Pemahaman Thalia
- **RBAC vs ABAC:** **RBAC** (*Role-Based*) membatasi berdasarkan **jabatan** (misal Resepsionis tidak boleh tulis resep). **ABAC** (*Attribute-Based*) lebih ketat lagi, membatasi berdasarkan **atribut unit/poliklinik** (misal Dokter Poli Penyakit Dalam tidak boleh sembarangan membuka pasien Poli Gigi, kecuali mengaktifkan mode darurat **Break-Glass** dengan alasan tercatat).
- **Anti-IDOR:** Pasien A tidak bisa mengintip rekam medis Pasien B meskipun mencoba mengganti nomor ID di URL API.
- **FR vs NFR:** **FR** (*Functional Requirement*) = *apa yang bisa dilakukan sistem* (buat resep, potong stok, bikin tagihan). **NFR** (*Non-Functional Requirement*) = *seberapa cepat, aman, dan kuat sistem melakukannya* (`>= 300 RPS`, `<= 1,5 dtk`, `0% over-dispensing`).
- **RTM:** Tabel "daftar bukti" bahwa semua janji di dokumen SRS benar-benar dibuat kodenya dan sudah diuji.

---

### Scene 04 · Arsitektur ISO/IEC/IEEE 42010 & 3 Pilar David Parnas
- **Babak:** 2 · Arsitektur (**Bobot Arsitektur 25%, bobot terbesar!**)
- **Timestamp / Durasi:** `03:30 - 04:55` (`1 menit 25 detik`)
- **Video Bisu Siap Dubbing:** [scene_04_arsitektur_parnas_01m25s.webm](video_footage_single_vo/scene_04_arsitektur_parnas_01m25s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Dokumen Arsitektur: [Dokumen_Arsitektur_Fons_Vitae_Foundation.docx](../02_Arsitektur/Dokumen_Arsitektur_Fons_Vitae_Foundation.docx) (Hal. 1-2, zoom `130%`)
  - Component Diagram HD: [component_parnas.png](../02_Arsitektur/diagrams/component_parnas.png) (sumber edit: [component_diagram_parnas.drawio](../02_Arsitektur/component_diagram_parnas.drawio))

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `4A` | `03:30 - 03:52` | `22 dtk` | Dokumen Arsitektur Hal. 1 (Cover) & Hal. 2 (**Tabel 1.1: 7 Stakeholders & Concerns** + **Tabel 1.2: 4 Architecture Viewpoints**). | Sorot hubungan kolom *Stakeholder* ke *Concerns* lalu ke *Viewpoints*. | Bagian berbobot **25%**, bicara tenang dan terstruktur. |
| `4B` | `03:52 - 04:15` | `23 dtk` | Diagram HD [component_parnas.png](../02_Arsitektur/diagrams/component_parnas.png) layar penuh (`Auth Service`, `Prescription Service`, `Inventory Service`, `Billing Service`, `Event Bus`, 3 DB terisolasi). | Tunjuk 4 kotak komponen dari kiri ke kanan, lalu 3 tabung DB di bawah. | Biarkan audiens menyerap peta besarnya. |
| `4C` | `04:15 - 04:55` | `40 dtk` | [component_parnas.png](../02_Arsitektur/diagrams/component_parnas.png) berdampingan dengan 3 kartu **3 Pilar David Parnas**: `1. Information Hiding`, `2. High Cohesion`, `3. Low Coupling`. | Tunjuk tabung `DB_Stok_Obat`, lalu tunjuk **garis putus-putus merah** `X DILARANG` dari Billing ke `DB_Stok_Obat`. | Tekankan ketiga nama pilar Parnas. |

#### Naskah VO Siap Baca (Thalia · 192 kata · ~136 wpm)
> `[03:30]` Masuk ke tahap kedua yang memiliki bobot penilaian terbesar, yaitu desain arsitektur berstandar **ISO/IEC/IEEE 42010**. Standar ini mewajibkan perancangan berangkat dari pemetaan **pemangku kepentingan** beserta kekhawatiran teknis masing-masing. Mulai dari dokter yang butuh input resep cepat, apoteker yang takut salah potong stok, kasir yang butuh tagihan stabil, hingga pasien yang mengutamakan privasi. Kekhawatiran itu lalu dijawab lewat **empat sudut pandang arsitektur**: *Use Case*, *Component*, *Deployment*, dan *Concurrency View*. `[jeda 1 dtk]`
>
> `[03:52]` Pada **Component Diagram** ini, sistem monolitik lama kami pecah menjadi **empat layanan independen**: **Auth Service**, **Prescription Service**, **Inventory Service**, dan **Billing Service**. Masing-masing memegang basis data terisolasi: `DB_Resep`, `DB_Stok_Obat`, dan `DB_Billing`. `[jeda 1 dtk]`
>
> `[04:15]` Dekomposisi ini mengikuti **tiga pilar modularitas David Parnas**. **Pertama, Information Hiding:** struktur internal stok seperti nomor batch, lokasi rak gudang, dan field privat `stockStore` disembunyikan rapat di dalam **Inventory Service**. Modul lain hanya menerima ringkasan data publik atau DTO. **Kedua, High Cohesion:** setiap layanan hanya fokus pada satu tanggung jawab domain yang jelas, tidak campur aduk. **Ketiga, Low Coupling:** perhatikan **garis putus-putus merah** pada diagram. **Billing Service dilarang mengakses database stok obat secara langsung**. Tagihan dibuat secara reaktif ketika event `PRESCRIPTION_DISPENSED` dikirim lewat *event bus*, sehingga perubahan struktur gudang tidak lagi mematahkan kasir.

#### Bekal Pemahaman Thalia
- **Kenapa David Parnas terkenal?** Beliau mengajarkan agar software dipecah berdasarkan **bagian yang paling sering berubah** (seperti struktur tabel gudang obat), disembunyikan di balik pagar, sehingga kalau satu bagian diubah, bagian lain tidak ikut rusak.
- **Analogi 3 Pilar Parnas (seperti restoran):**
  - *Information Hiding:* Pembeli tidak boleh masuk dapur untuk melihat merek kompor atau tata letak kulkas; pembeli cukup baca buku menu (DTO).
  - *High Cohesion:* Koki hanya memasak, kasir hanya menerima bayaran, pelayan hanya mengantar makanan.
  - *Low Coupling:* Kalau koki memindahkan letak kulkas di dapur, kasir tetap bisa menghitung nota tanpa bingung.

---

### Scene 05 · Kontrak Interfaces (Lollipop/Socket) & Deployment View 5.000 Users
- **Babak:** 2 · Arsitektur (**Bobot Arsitektur 25%**)
- **Timestamp / Durasi:** `04:55 - 06:05` (`1 menit 10 detik`)
- **Video Bisu Siap Dubbing:** [scene_05_interfaces_deployment_01m10s.webm](video_footage_single_vo/scene_05_interfaces_deployment_01m10s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Tabel interfaces: [Arsitektur_IEEE42010_Parnas.md](../02_Arsitektur/Arsitektur_IEEE42010_Parnas.md) (Bagian 3: *Provided & Required Interfaces*)
  - Deployment Diagram HD: [deployment_ieee42010.png](../02_Arsitektur/diagrams/deployment_ieee42010.png) (sumber edit: [deployment_diagram.drawio](../02_Arsitektur/deployment_diagram.drawio))

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `5A` | `04:55 - 05:21` | `26 dtk` | Legenda simbol SVG **Lollipop (Provided)** & **Socket (Required)** + tabel lengkap 4 komponen dan seluruh kontrak interface-nya. | Sorot `IInventoryLock.reserveAndDeduct()` dan `IEventSubscriber`. | Jeda 0,5 detik setelah menjelaskan lollipop vs socket. |
| `5B` | `05:21 - 05:43` | `22 dtk` | Diagram HD [deployment_ieee42010.png](../02_Arsitektur/diagrams/deployment_ieee42010.png) layar penuh (`Topologi Fisik Target 5.000 Concurrent Users`). | Geser kursor perlahan dari sisi kiri (`Mobile/Web`) ke kanan (`DB`). | Tunjukkan langsung jawaban atas `PROB-01`. |
| `5C` | `05:43 - 06:05` | `22 dtk` | [deployment_ieee42010.png](../02_Arsitektur/diagrams/deployment_ieee42010.png) + strip alur 6 langkah bernomor (`1. Web/Mobile -> 2. Load Balancer -> 3. API Gateway -> 4. App Cluster -> 5. Redis & Lock -> 6. Isolated DB`). | Ikuti kotak langkah 1 sampai 6 sesuai urutan ucapan. | Akhiri Babak 2 dengan nada mantap. |

#### Naskah VO Siap Baca (Thalia · 148 kata · ~127 wpm)
> `[04:55]` Setiap komunikasi antarkomponen diikat oleh kontrak antarmuka formal: **Provided Interface** bersimbol **lollipop** untuk layanan yang disediakan, dan **Required Interface** bersimbol **socket** untuk layanan yang dibutuhkan. Contohnya, **Inventory Service** menyediakan `IInventoryLock.reserveAndDeduct` untuk memotong stok secara aman, dan **Prescription Service** memakainya lewat simbol socket. Sementara **Auth Service** menyediakan penerbitan serta verifikasi token JWT, dan **Billing Service** cukup berlangganan `IEventSubscriber` untuk mendengar event penebusan obat. `[jeda 1 dtk]`
>
> `[05:21]` Selanjutnya, bagaimana arsitektur ini menjawab **PROB-01** pada target puncak **5.000 pengguna serentak**? Jawabannya ada pada **Deployment View** ini. `[jeda 0,5 dtk]`
>
> `[05:43]` Trafik dari aplikasi **Web dan Mobile** terlebih dahulu diterima **Load Balancer** dengan fitur **HTTP Keep-Alive** agar koneksi dapat dipakai ulang dan tidak cepat kehabisan soket. Di belakangnya, **API Gateway** memverifikasi token **JWT secara stateless**, tanpa bolak-balik bertanya ke database. Permintaan lalu disebar ke beberapa **App Server secara horizontal**, dibantu **Redis Cache** untuk pembacaan stok cepat serta *distributed lock* pada lingkungan klaster, sebelum menyentuh **database yang terisolasi per domain**.

#### Bekal Pemahaman Thalia
- **Lollipop & Socket:** Bayangkan colokan listrik. **Lollipop** (bulat) adalah penyedia jasa ("saya punya layanan potong stok"). **Socket** (setengah lingkaran) adalah pengguna jasa ("saya butuh layanan potong stok"). Selama bentuk colokannya sama, isi mesin di dalamnya boleh diganti kapan saja.
- **HTTP Keep-Alive:** Daripada mengetuk pintu, salam, dan menutup pintu setiap kali mengantar 1 surat, pintu dibiarkan terbuka sebentar agar puluhan surat lewat sekaligus lebih cepat.
- **JWT Stateless:** Token JWT seperti **gelang tiket konser bertanda tangan digital**. Satpam (API Gateway) cukup memeriksa keaslian tanda tangan gelang tanpa perlu menelepon kantor pusat setiap kali penonton masuk ruangan.

---

### Scene 06 · Cetak Biru UI/UX Figma 88 Layar UI & Design System V03
- **Babak:** 3 · Figma & Live Demo (**Bobot UI/UX & PoC 20%**)
- **Timestamp / Durasi:** `06:05 - 06:55` (`50 detik`)
- **Video Bisu Siap Dubbing:** [scene_06_figma_baseline_00m50s.webm](video_footage_single_vo/scene_06_figma_baseline_00m50s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Kanvas Figma live: https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G
  - Panduan daftar 88 layar UI: [PANDUAN_FIGMA_MULTIPLATFORM.md](../03_UI_UX/PANDUAN_FIGMA_MULTIPLATFORM.md)
  - Tangkapan layar HD lokal: [DS_design_system.png](../03_UI_UX/screenshots/DS_design_system.png) & folder `03_UI_UX/screenshots/v3_figma_final/`

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `6A` | `06:05 - 06:20` | `15 dtk` | **Page 1 · Design System V03** ([DS_design_system.png](../03_UI_UX/screenshots/DS_design_system.png)) + 35 variabel (`Fons Vitae Tokens`), 74 komponen & variant set `Button`, `StatusBadge`, `Brand/EmblemOriginal`, `Artifact/CustomBrandedQR`. | Sorot kartu palet warna dan komponen RS. | Sebutkan gaya visual *Calm Luxury Clinical Editorial*. |
| `6B` | `06:20 - 06:37` | `17 dtk` | **Page 2 · Mobile Mode (`390x844`, 40 Layar & State):** bingkai ponsel (`M1` Login, `M12` Tiket QR borderless, `M9` Apple Health, `M18` 12 Poliklinik, `M8` CDSS + TTE PIN). | Sapu pandangan dari kiri (`M1`) ke kanan (`M8`). | Sorot tampilan bersih tanpa pilih peran & alur klinis Mobile. |
| `6C` | `06:37 - 06:55` | `18 dtk` | **Page 3 · Desktop Mode (`1440x900`, 48 Layar + Tablet `820px`):** grid (`W1` Inset Pavilion, `W1-Register`, `W9` Donut 3-Luminansi, `W15-Clarify`, `W21` IBS WHO, `W23-Booking` QRIS, `W26` Keamanan Akun). | Tunjukkan sinkronisasi fitur v4, lalu transisi ke Web App live. | Jelaskan Figma 88 layar UI (3 halaman) & Design System V03 sudah sinkron 100% dengan Web App live. |

#### Naskah VO Siap Baca (Thalia · 141 kata · ~169 wpm)
> `[06:05]` Masuk ke tahap ketiga, kami menyusun cetak biru UI/UX multi-platform di **Figma** sebanyak **88 layar antarmuka** dalam tiga halaman rapi, dimulai dari papan **Design System V03** di Page 1 yang memuat 35 token variabel, 74 komponen, serta logo dan QR kustom tanpa border. Gaya visualnya mengusung palet **Warm Alabaster**, putih bersih, aksen **Burgundy**, **Champagne Gold**, dan **Mineral Sage**. `[jeda 0,5 dtk]`
>
> `[06:20]` Di **Page 2 Mobile** berukuran `390 x 844`, terdapat **40 layar**, mulai dari `M1` *Unified Single Login* tanpa pemilih peran, tiket digital QR tanpa bingkai, direktori **12 poliklinik**, `M9` riwayat medis bergaya *Apple Health*, hingga resep dokter. `[jeda 0,5 dtk]`
>
> `[06:37]` Di **Page 3 Desktop**, terdapat **48 layar desktop** `1440 x 900` plus layar adaptif **Tablet `820 px`**, mencakup `W1` *Inset Pavilion Login*, `W1-Register`, *dashboard* **Direktur**, `W15-Clarify`, Checklist IBS WHO, hingga reservasi `W23-Booking` QRIS. Seluruh 88 layar Figma ini sudah sinkron penuh dengan Web App yang kita uji langsung sekarang.

#### Bekal Pemahaman Thalia
- **Apa keunggulan Figma versi terbaru (v4) ini?** Seluruh temuan audit Web App v4 (strip alur 5 tahap, PIN Apoteker 6 digit, modal Keamanan Akun, klarifikasi resep `v1->v2`, Odontogram 32 gigi FDI, Checklist IBS WHO, tagihan QRIS 15 menit, serta aset emblem & QR tanpa border) sudah dibangun langsung ke dalam **88 layar UI Figma (3 halaman)** + **Design System V03**. Jadi saat dosen membandingkan Figma dan Web App live, keduanya 100% konsisten.

---

### Scene 07 · Live Demo Web Portal (Bagian 1): Publik, Pasien, Resepsionis & Perawat
- **Babak:** 3 · Figma & Live Demo (**Bobot UI/UX & PoC 20%**)
- **Timestamp / Durasi:** `06:55 - 08:15` (`1 menit 20 detik`)
- **Video Bisu Siap Dubbing:** [scene_07_live_demo_part1_01m20s.webm](video_footage_single_vo/scene_07_live_demo_part1_01m20s.webm) *(sudah direkam klik asli + penanda langkah di pojok kiri bawah!)*
- **Tautan yang Dibuka (jika rekam manual):** http://127.0.0.1:3000 (zoom `100%`, sandi semua akun: `FonsVitae#2026`)
  - Akun yang dipakai: `pasien@fonsvitae.org` -> `resepsionis@fonsvitae.org` -> `perawat@fonsvitae.org`

> **Catatan Sinkronisasi Penting (Cek Layar Pasien):** Pada rekaman video bisu `scene_07` hasil seed bersih, kartu kunjungan terbaru **Ahmad Fauzan** yang tampil paling atas adalah **`G-009 · Poli Gigi & Mulut`** dengan status **`Obat Diserahkan` (Tahap `5. Kasir`)**. Naskah di bawah **sudah disesuaikan** agar 100% cocok dengan tampilan layar.

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar (Label Kiri Bawah di Video) | Aksi Klik / Input | Inti yang Disampaikan |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `7A` | `06:55 - 07:15` | `20 dtk` | **Halaman Publik & Unified Single Login** | Klik tombol `Lihat` sandi -> klik `EN` lalu `ID` -> buka `IGD 24 Jam · 119` (tutup `Esc`) -> buka `Layar Antrean` (`10 dtk`) -> buka `12 Poliklinik` -> kembali. | Login bersih tanpa pemilih peran + layanan publik tanpa login. |
| `7B` | `07:15 - 07:38` | `23 dtk` | **Portal Pasien (`pasien@fonsvitae.org` · Ahmad Fauzan)** | Masuk -> tekan **`F5` (refresh)** -> tunjukkan kartu `G-009` tahap **`5. Kasir`** -> buka `Riwayat Medis` -> klik filter `1T` lalu `Semua` -> klik chip keluarga `Rania Fauzan` -> keluar. | Sesi aman saat `F5` (`sessionStorage` + `/api/auth/me`), grafik lab live berubah, alergi dinamis ikut profil keluarga. |
| `7C` | `07:38 - 07:57` | `19 dtk` | **Resepsionis (`resepsionis@fonsvitae.org`)** | Masuk -> lihat **Strip Alur 5 Tahap** -> ketik `Elena` di `Cari Pasien` -> ubah penjamin ke `BPJS` -> klik tab `2. Registrasi Pasien Baru` -> buka `Bed Board` -> buka form `Admisi Pasien` -> keluar. | Alur jelas, kolom `No. SEP Wajib` otomatis muncul untuk BPJS, SOAP dokter tersembunyi (RBAC). |
| `7D` | `07:57 - 08:15` | `18 dtk` | **Perawat Poli (`perawat@fonsvitae.org` · Ns. Dewi Kartika)** | Masuk -> ubah `SpO2` dari `98` ke **`90`** -> kembalikan ke `98` -> buka tab `IGD 24 Jam & Rawat Inap` -> klik `+ Catat Kasus IGD`. | Skor **NEWS2 Live** langsung berubah **Merah Kritis** saat oksigen turun + pencatatan IGD akut. |

#### Naskah VO Siap Baca (Thalia · 224 kata · ~168 wpm)
> `[06:55]` Sekarang kita masuk ke **demo langsung Web App** yang terhubung penuh ke backend Node.js lokal. Di halaman login **tidak ada pemilih peran**, sudah tersedia tombol **Lihat kata sandi**, pengalih bahasa **Indonesia dan Inggris**, modal darurat **IGD 24 Jam 119**, layar **TV antrean ruang tunggu** yang memperbarui otomatis setiap `10 detik`, serta direktori **12 poliklinik** yang dapat diakses publik tanpa login. `[jeda 0,5 dtk]`
>
> `[07:15]` Pertama, kita masuk sebagai **Pasien, Ahmad Fauzan**. Saat halaman di-*refresh* dengan **F5**, sesi tetap login karena dipulihkan lewat *sessionStorage* dan endpoint `/api/auth/me`. Pada kartu kunjungan terbaru **G-009 Poli Gigi dan Mulut**, stepper lima tahap langsung sinkron menyorot tahap **lima, Kasir**, karena obat sudah diserahkan. Di menu **Riwayat Medis**, filter **6B, 1T, dan Semua** benar-benar mengubah titik grafik laboratorium. Saat profil keluarga diganti ke **Rania**, label alergi ikut berubah dinamis. `[jeda 0,5 dtk]`
>
> `[07:38]` Lanjut ke **Resepsionis**. Di bagian atas tampil **strip alur rawat jalan lima tahap**. Petugas bisa memfilter antrean dan mencari pasien seperti **Elena**. Ketika penjamin diganti ke **BPJS**, kolom **No. SEP wajib** otomatis muncul. Formulir registrasi pasien baru dipisah rapi dalam tab kedua, dan di menu **Bed Board**, petugas dapat langsung membuka form admisi kamar rawat inap, sementara catatan SOAP dokter tetap tersembunyi. `[jeda 0,5 dtk]`
>
> `[07:57]` Di akun **Perawat Poli**, begitu saturasi oksigen **SpO2** diturunkan dari 98 ke **90**, skor **NEWS2 Live** langsung berubah menjadi **Kritis merah** secara instan, lengkap dengan tab **IGD 24 Jam** untuk mencatat kasus akut.

#### Bekal Pemahaman Thalia
- **Kenapa cek `F5` (refresh) itu penting?** Banyak aplikasi demo amatir langsung ke-logout begitu halaman di-refresh. Di aplikasi kita, token disimpan di `sessionStorage` dan diverifikasi ulang ke server lewat `/api/auth/me`.
- **Apa itu NEWS2?** *National Early Warning Score 2*, standar medis internasional untuk menilai apakah kondisi pasien stabil (hijau), waspada (kuning), atau kritis (merah) dari tanda vital seperti tekanan darah, suhu, dan oksigen (`SpO2`).

---

### Scene 08 · Live Demo Web Portal (Bagian 2): Dokter, Apoteker, Kasir, Direktur & Admin
- **Babak:** 3 · Figma & Live Demo (**Bobot UI/UX & PoC 20%**)
- **Timestamp / Durasi:** `08:15 - 09:30` (`1 menit 15 detik`)
- **Video Bisu Siap Dubbing:** [scene_08_live_demo_part2_01m15s.webm](video_footage_single_vo/scene_08_live_demo_part2_01m15s.webm) *(sudah direkam klik asli 5 peran tersisa!)*
- **Tautan yang Dibuka (jika rekam manual):** http://127.0.0.1:3000 (sandi: `FonsVitae#2026`, PIN klinis: `123456`)
  - Akun: `dokter@fonsvitae.org` -> `apoteker@fonsvitae.org` -> `resepsionis@fonsvitae.org` (Kasir) -> `direktur@fonsvitae.org` -> `admin@fonsvitae.org`

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar (Label Kiri Bawah di Video) | Aksi Klik / Input | Inti yang Disampaikan |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `8A` | `08:15 - 08:38` | `23 dtk` | **Dokter (`dokter@fonsvitae.org` · dr. Hendra Kusuma, Sp.PD)** | Klik toggle `Mode Darurat Lintas Poli (Break-Glass)` -> kembali -> buka tab `E-Resep` -> pilih `Amoxicillin 500mg` + PIN `123456` -> klik kirim (blokir **CDSS `422`**) -> ganti `Paracetamol 500mg` -> intip tab `Lab & Radiologi` dan `Inbox Klarifikasi` -> keluar. | Keamanan pasien: CDSS memblokir obat alergi Penisilin (`HTTP 422`) sebelum resep terkirim. |
| `8B` | `08:38 - 08:56` | `18 dtk` | **Apoteker (`apoteker@fonsvitae.org` · apt. Rina Suryani, S.Farm.)** | Klik `Serahkan (FEFO)` saat PIN kosong (kotak PIN tersorot) -> isi PIN `123456` -> klik `Serahkan (FEFO)` (`RX-2026-803` sukses, 2 **Stiker E-Etiket Resmi** + `Cetak E-Etiket`) -> buka tab `Inventori Batch` -> keluar. | Validasi PIN ramah pengguna, potongan FEFO otomatis, E-Etiket terbit + inventori bersih dari data uji beban. |
| `8C` | `08:56 - 09:07` | `11 dtk` | **Kasir (`resepsionis@fonsvitae.org` -> Tahap 5)** | Klik langsung **Tahap 5 (Kasir)** pada strip alur atas -> klik bayar `QRIS` -> muncul konfirmasi 2 langkah -> konfirmasi (**Lunas Rp152.000** + `Kuitansi`) -> keluar. | Tagihan muncul otomatis dari event farmasi, pembayaran terlindungi konfirmasi 2 langkah. |
| `8D` | `09:07 - 09:17` | `10 dtk` | **Direktur RS (`direktur@fonsvitae.org`)** | Masuk -> gulir halus memperlihatkan KPI agregat, badge `Kurva Ilustrasi · Batang Live`, dan **Donut 3-Luminansi** -> keluar. | Eksekutif hanya melihat angka agregat (*Read-Only*), tanpa membuka SOAP mentah. |
| `8E` | `09:17 - 09:30` | `13 dtk` | **Admin IT (`admin@fonsvitae.org` · Budi Santoso, S.Kom.)** | Ubah peran form baru ke `Dokter` (dropdown unit + wajib `PIN 6 digit` muncul) -> buka `Master Jadwal Poli` -> buka `Audit Trail SHA-256` (`Rantai Hash Valid`, `13 entri`) -> klik filter `Hanya Break-Glass`. | Admin non-klinis anti-typo ABAC + jejak audit berantai SHA-256 yang langsung mencatat transaksi demo tadi! |

#### Naskah VO Siap Baca (Thalia · 230 kata · ~184 wpm)
> `[08:15]` Berpindah ke akun **Dokter**. Antrean dipisah rapi antara pasien menunggu dan yang sudah diteruskan ke farmasi, dilengkapi tombol mode darurat **Break-Glass** lintas poli. Saat dokter mencoba meresepkan **Amoxicillin** dengan PIN `123456` untuk Ahmad Fauzan yang alergi **Penisilin**, sistem **CDSS** langsung memblokir dengan status **HTTP 422**. Dokter lalu beralih ke **Paracetamol** yang aman, dan dapat memantau tab **Lab Radiologi** serta **Inbox Klarifikasi** dari apotek. `[jeda 0,5 dtk]`
>
> `[08:38]` Di akun **Apoteker**, kotak **PIN Verifikasi** diletakkan tepat di atas daftar resep. Jika tombol *Serahkan* diklik saat PIN kosong, sistem menyorot kotak PIN alih-alih menampilkan error mentah. Begitu PIN `123456` diisi, resep **RX-2026-803** diserahkan via **FEFO**, dua stiker **E-Etiket resmi** siap cetak langsung terbit, dan tagihan otomatis terbentuk. Tab **Inventori Batch** juga bersih tanpa data *fixture* uji beban. `[jeda 0,5 dtk]`
>
> `[08:56]` Kembali ke **Resepsionis**, cukup klik **Tahap 5 Kasir** di strip atas untuk menyelesaikan pembayaran **QRIS** dengan **konfirmasi dua langkah** hingga berstatus lunas dan siap cetak kuitansi satu dokumen. `[jeda 0,5 dtk]`
>
> `[09:07]` Pada akun **Direktur RS**, tersedia *dashboard* eksekutif **Read-Only** berisi KPI agregat, batang distribusi poli live, kurva tren ilustrasi yang dilabeli jujur, dan **donut tiga luminansi** tanpa catatan medis pasien. `[jeda 0,5 dtk]`
>
> `[09:17]` Terakhir, di akun **Admin IT**, saat menambah peran **Dokter**, dropdown poliklinik dan input wajib **PIN 6 digit** otomatis muncul. Jadwal poli dapat diedit atau dinonaktifkan, dan **Audit Trail berantai SHA-256** langsung merekam seluruh aksi demo barusan dengan status **rantai hash valid**, lengkap dengan filter **Break-Glass**, ekspor CSV, dan tombol *Reset Data Demo*.

#### Bekal Pemahaman Thalia
- **CDSS `HTTP 422`:** *Clinical Decision Support System* = asisten pengaman otomatis dokter. Karena Amoxicillin termasuk keluarga antibiotik Penisilin dan pasien alergi Penisilin, server menolak dengan kode `422 Unprocessable Entity` (format data benar, tetapi melanggar aturan keselamatan klinis).
- **FEFO:** *First Expired, First Out* = obat yang tanggal kedaluwarsanya paling dekat wajib dikeluarkan lebih dulu agar tidak ada obat basi yang terbuang atau terminum pasien.
- **Audit Trail SHA-256:** Setiap kejadian penting (login, dispense, bayar, akses darurat) diberi sidik jari digital yang terikat ke baris sebelumnya. Jika ada oknum menghapus atau mengubah 1 baris lama, rantai sidik jari langsung terputus dan ketahuan.

---

### Scene 09 · Bedah Kode PoC Backend & Hasil `npm test` (`14/14 PASS`)
- **Babak:** 4 · Kode & JMeter (**Bobot UI/UX & PoC 20%**)
- **Timestamp / Durasi:** `09:30 - 11:05` (`1 menit 35 detik`)
- **Video Bisu Siap Dubbing:** [scene_09_kode_backend_npm_test_01m35s.webm](video_footage_single_vo/scene_09_kode_backend_npm_test_01m35s.webm)
- **File / Tautan yang Dibuka (jika rekam manual di VS Code, font `16-18 px`, minimap off):**
  1. [package.json](../04_PoC_Backend/package.json) & [authJwt.js](../04_PoC_Backend/src/middleware/authJwt.js) (Explorer `04_PoC_Backend/src/`)
  2. [InventoryRepository.js](../04_PoC_Backend/src/repositories/InventoryRepository.js) (**baris `24-34` & `250-282`**)
  3. [EPrescriptionFacade.js](../04_PoC_Backend/src/facades/EPrescriptionFacade.js) (**baris `205-209`, `236-286`, `342-357`**)
  4. [BillingObserver.js](../04_PoC_Backend/src/observers/BillingObserver.js) (**baris `1-36`**)
  5. Terminal VS Code: jalankan `npm test` (menguji [eprescription.test.js](../04_PoC_Backend/test/eprescription.test.js))

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `9A` | `09:30 - 09:42` | `12 dtk` | Tampilan Explorer gelap `04_PoC_Backend/` + 4 kartu modul inti (`authJwt.js`, `InventoryRepository.js`, `EPrescriptionFacade.js`, `BillingObserver.js` & `AuditTrailObserver.js`) + badge `dependencies: {}`. | Tunjuk daftar direktori yang terpisah rapi per tanggung jawab. | Tekankan **0 dependensi pihak ketiga**. |
| `9B` | `09:42 - 10:10` | `28 dtk` | Kode asli [InventoryRepository.js](../04_PoC_Backend/src/repositories/InventoryRepository.js) dengan sorotan emas pada `class AsyncMutex`, `#stockStore`, `this.#usableQty(record, nowMs)`, `OutOfStockError`, `expiryDate.localeCompare`, dan `isExpired`. | Ikuti baris `24-34` lalu turun ke `250-282`. | Ini bukti kode **Information Hiding + Anti Over-Dispensing + FEFO**. |
| `9C` | `10:10 - 10:32` | `22 dtk` | Kode asli [EPrescriptionFacade.js](../04_PoC_Backend/src/facades/EPrescriptionFacade.js) dengan sorotan pada `getIdempotentResult`, `reserveAndDeduct`, `etiketId`, `eventBus.emit(PRESCRIPTION_DISPENSED_EVENT)`, dan `returnPrescription` (`CANCELLED`). | Tunjuk alur atas (`dispense`) lalu bawah (`return`). | Ini bukti **Facade Pattern + Kompensasi Retur**. |
| `9D` | `10:32 - 10:45` | `13 dtk` | Kode asli [BillingObserver.js](../04_PoC_Backend/src/observers/BillingObserver.js) baris `1-36`, sorotan pada baris `1` (`import crypto` saja!) dan `this.eventBus.on(...)`. | Arahkan kursor ke baris paling atas file. | Bukti keras **0 import `InventoryRepository`**. |
| `9E` | `10:45 - 11:05` | `20 dtk` | Output terminal asli `npm test`: seluruh 14 centang hijau `✔`, `tests 14`, `pass 14`, `fail 0`. | Jika manual, ketik `npm test` dan tunggu hasil hijau muncul. | Baca ringkasan ke-14 suite pengujian dengan tenang. |

#### Naskah VO Siap Baca (Thalia · 235 kata · ~148 wpm)
> `[09:30]` Sekarang kita buktikan rancangan tadi langsung di sisi **kode backend**. Seluruh *Proof-of-Concept* dibangun murni dengan **Node.js 24 standard library**, tanpa satu pun paket npm pihak ketiga, sehingga ringan dan bebas risiko celah dependensi luar. `[jeda 0,5 dtk]`
>
> `[09:42]` Pertama, pada **`InventoryRepository.js`**. Data stok disimpan dalam *private field* **`#stockStore`** untuk menegakkan *Information Hiding*, sehingga modul luar mustahil mengubah batch atau lokasi rak secara langsung. Saat penebusan terjadi, setiap kode obat dikunci antrean **`AsyncMutex`** agar diproses satu per satu secara atomik. Sistem menghitung stok layak edar lewat *method* **`#usableQty`**, mengurutkan batch berdasarkan tanggal kedaluwarsa terdekat secara **FEFO**, otomatis melewati batch yang sudah kedaluwarsa, dan melempar **`OutOfStockError`** jika stok kurang. `[jeda 1 dtk]`
>
> `[10:10]` Kedua, pada **`EPrescriptionFacade.js`**. Satu pintu *Facade* mengorkestrasi pengecekan **`Idempotency-Key`**, pemotongan stok FEFO, penerbitan **E-Etiket resmi**, serta pemancaran event **`PRESCRIPTION_DISPENSED`**. Di bagian bawahnya, fungsi **`returnPrescription`** menangani kompensasi retur dengan mengembalikan batch stok, membatalkan tagihan belum lunas, dan mengubah status kunjungan menjadi **`CANCELLED`**. `[jeda 1 dtk]`
>
> `[10:32]` Ketiga, pada **`BillingObserver.js`**. Perhatikan baris paling atas file: hanya ada `import crypto`, **tidak ada impor `InventoryRepository` sama sekali**. Tagihan dibuat murni dari pendengar event bus. `[jeda 1 dtk]`
>
> `[10:45]` Ketika kita jalankan **`npm test`**, seluruh **14 suite uji integrasi otomatis lulus 100 persen**: mulai dari RBAC tujuh peran, alur rumah sakit *end-to-end*, ABAC Break-Glass dan rantai SHA-256, klarifikasi serta retur kompensasi, *idempotency* dan balapan 50 *thread*, hingga pemisahan `src/routes/`, tiket SSE 30 detik, lockout PIN 5x, profil keluarga, QRIS, Odontogram FDI, Checklist IBS WHO, dan CDSS dosis pediatrik.

#### Bekal Pemahaman Thalia
- **Tanda pagar `#` di JavaScript (`#stockStore`, `#usableQty`):** Fitur resmi JavaScript modern agar variabel benar-benar **terkunci privat** di dalam kelas. Kode di file lain bahkan akan ditolak jika memaksa membacanya.
- **`AsyncMutex`:** Seperti **kunci pintu kamar mandi** untuk setiap jenis obat. Kalau 50 apoteker menyerbu obat yang sama bersamaan, mereka otomatis antre bergiliran dalam hitungan milidetik; 1 masuk, 49 menunggu.
- **`Idempotency-Key`:** Nomor resi unik per tombol klik. Jika Wi-Fi apotek putus-nyambung dan tombol *Serahkan* terkirim 2 kali, server mengenali nomor unik yang sama dan langsung mengembalikan struk pertama tanpa memotong stok dua kali.

---

### Scene 10 · Praktek Stress Test Apache JMeter 5.6.3
- **Babak:** 4 · Kode & JMeter (**Bobot Stress Test 15%**)
- **Timestamp / Durasi:** `11:05 - 12:00` (`55 detik`)
- **Video Bisu Siap Dubbing:** [scene_10_stress_test_jmeter_00m55s.webm](video_footage_single_vo/scene_10_stress_test_jmeter_00m55s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Skrip otomatis: [run_jmeter_tests.ps1](../05_Stress_Test/run_jmeter_tests.ps1) (baris `1-6`, `54-80`)
  - Rencana uji JMeter: [simrs_stress_test.jmx](../05_Stress_Test/simrs_stress_test.jmx)
  - Ringkasan angka JSON: [results_summary.json](../05_Stress_Test/results_summary.json)
  - Grafik hasil: [jmeter_results_chart.png](../02_Arsitektur/diagrams/jmeter_results_chart.png)

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `10A` | `11:05 - 11:21` | `16 dtk` | Cuplikan terminal [run_jmeter_tests.ps1](../05_Stress_Test/run_jmeter_tests.ps1): perintah CLI non-GUI `-n -t -l -j -e -o` + login dinamis `POST /api/auth/login` untuk suntik token JWT saat runtime. | Sorot flag `-n -t` (mode CLI non-GUI) dan `Invoke-RestMethod` login. | Jelaskan **nol token hardcoded**. |
| `10B` | `11:21 - 11:39` | `18 dtk` | 4 kartu hasil **Fase 1 Smoke Test (`3 VU / 5s`)**: `4.645` sampel, `950,87 RPS`, `p95 4,00 ms`, `0,00%` error + diagram alur 5 tahap rantai transaksi **Fase 2 Stress Test**. | Tunjuk kartu smoke lalu ikuti panah `Dokter -> JSON Extractor -> Apoteker -> FEFO -> Billing`. | Tekankan ini transaksi nyata, bukan ping kosong. |
| `10C` | `11:39 - 12:00` | `21 dtk` | Kiri: grafik HD [jmeter_results_chart.png](../02_Arsitektur/diagrams/jmeter_results_chart.png). Kanan: 3 KPI **Fase 2 Stress Test (`50 VU / 20s`)**: `17.822` permintaan, **`897,29 RPS`**, **`p95 74,00 ms`** (`p99: 83 ms`, `0,00%` error). | Sorot perbandingan `897,29 RPS` terhadap batas wajib `300 RPS`. | Beri penekanan kuat di angka **hampir 3 kali lipat (`2,99x`)**. |

#### Naskah VO Siap Baca (Thalia · 144 kata · ~157 wpm)
> `[11:05]` Untuk membuktikan performa endpoint kritis secara empiris, kami menjalankan **Apache JMeter 5.6.3** dalam mode **CLI non-GUI** melalui skrip `run_jmeter_tests.ps1`. Skrip ini menyalakan server uji sendiri di port `3000` dan menyuntikkan dua token **JWT dinamis** untuk Dokter dan Apoteker saat runtime, jadi **tidak ada token *hardcoded*** di dalam file JMX. `[jeda 0,5 dtk]`
>
> `[11:21]` **Fase pertama** adalah *smoke test* 3 pengguna selama 5 detik untuk memastikan sistem sehat, menghasilkan `4.645` sampel pada `950,87 RPS`, latensi `p95` `4 milidetik`, dan **nol persen error**. Di bawahnya terlihat rantai uji **fase kedua**: setiap *thread* benar-benar membuat resep sebagai Dokter, mengekstrak `prescriptionId` dari JSON, lalu menebusnya sebagai Apoteker dengan `Idempotency-Key` unik. `[jeda 0,5 dtk]`
>
> `[11:39]` Dengan **50 thread serentak tanpa jeda selama 20 detik**, sistem menyelesaikan **17.822 permintaan** dengan throughput **897,29 RPS**, hampir **tiga kali lipat** di atas target minimal `300 RPS`. Latensi **p95 hanya 74 milidetik**, jauh di bawah batas `1.500 milidetik`, dengan **nol persen error**.

#### Bekal Pemahaman Thalia
- **Kenapa mode CLI non-GUI?** Dokumentasi resmi Apache JMeter melarang stress test dijalankan lewat tampilan GUI karena GUI menghabiskan banyak RAM dan membuat hasil pengukuran tidak akurat.
- **Apa arti `p95 = 74 ms`?** Dari 100 permintaan yang masuk ke server, **95 permintaan** selesai dalam waktu kurang dari atau sama dengan **74 milidetik** (kurang dari sepersepuluh detik!).
- **Apa arti `RPS`?** *Requests Per Second* = jumlah transaksi yang sanggup dituntaskan server dalam 1 detik.

---

### Scene 11 · Bukti HTML Dashboard JMeter & Uji Rebutan 50 Thread
- **Babak:** 4 · Kode & JMeter (**Bobot Stress Test 15%**)
- **Timestamp / Durasi:** `12:00 - 12:30` (`30 detik`)
- **Video Bisu Siap Dubbing:** [scene_11_dashboard_jmeter_00m30s.webm](video_footage_single_vo/scene_11_dashboard_jmeter_00m30s.webm) *(live scroll 2 HTML Dashboard asli + kartu ringkasan!)*
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Dashboard Stress HTML: [results_stress/report/index.html](../05_Stress_Test/results_stress/report/index.html)
  - Dashboard Concurrency HTML: [results_concurrency/report/index.html](../05_Stress_Test/results_concurrency/report/index.html)
  - Skenario concurrency: [simrs_concurrency_test.jmx](../05_Stress_Test/simrs_concurrency_test.jmx)
  - Laporan audit: [AUDIT_KINERJA_DAN_KODE.md](../05_Stress_Test/AUDIT_KINERJA_DAN_KODE.md)

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `11A` | `12:00 - 12:12` | `12 dtk` | **Live browser:** `results_stress/report/index.html` (`APDEX 1.000`, pie hijau `100% PASS`, tabel `Statistics`: `17822`, `FAIL 0`, `0.00%`, `74.00`, `83.00`, `897.29`). | Scroll halus dari kartu atas ke tabel `Statistics`. | Cocokkan angka tabel dengan ucapan Scene 10. |
| `11B` | `12:12 - 12:24` | `12 dtk` | **Live browser:** `results_concurrency/report/index.html` (hasil 50 thread dilepas serentak dengan `SynchronizingTimer` + jeda I/O `5 ms`). | Scroll halus memperlihatkan rasio `10` sukses vs `40` ditolak `409`. | Ingatkan audiens bahwa `40` error `409` di sini **justru tanda sukses**! |
| `11C` | `12:24 - 12:30` | `6 dtk` | Kartu ringkasan `overDispensingOccurred: false`: **`10` HTTP 200 OK**, **`40` HTTP 409 Conflict**, **Stok Akhir `0`**, **`10` Invoice Terbit**. | Diam tenang 6 detik agar angka kunci menempel. | Tutup Babak 4 dengan tegas. |

#### Naskah VO Siap Baca (Thalia · 81 kata · ~162 wpm)
> `[12:00]` Ini adalah bukti langsung **HTML Dashboard resmi Apache JMeter**. Pada laporan *stress test*, terlihat skor **APDEX 1,000**, lingkaran hijau **100 persen lulus**, total `17.822` sampel, dan `897,29` transaksi per detik. `[jeda 0,5 dtk]`
>
> `[12:12]` Selanjutnya pada **uji concurrency**, 50 *thread* Apoteker ditahan oleh **`SynchronizingTimer`** dan dilepas di milidetik yang sama persis untuk berebut **10 unit stok** dengan simulasi jeda I/O `5 milidetik`. `[jeda 0,5 dtk]`
>
> `[12:24]` Hasilnya presisi: tepat **10 sukses `HTTP 200`**, **40 ditolak rapi `HTTP 409 Conflict`**, stok akhir berhenti di **nol**, dan terbit tepat **10 invoice**.

#### Bekal Pemahaman Thalia
- **Kalau dosen tanya, "Kok di Concurrency ada 40 gagal (80% error)?"** Jawab dengan percaya diri: *"Betul Pak, itu justru perilaku yang diharapkan. Stok obat uji sengaja cuma 10 unit dan diperebutkan 50 apoteker serentak. Jadi hanya 10 yang boleh berhasil (`HTTP 200 OK`), sedangkan 40 sisanya wajib ditolak dengan status `HTTP 409 Conflict` (`OUT_OF_STOCK`) agar stok tidak minus."*

---

### Scene 12 · Ringkasan Paper IEEE 6 Halaman & Penutup
- **Babak:** 5 · Closing (**Bobot Video & Paper IEEE 20%**)
- **Timestamp / Durasi:** `12:30 - 13:30` (`1 menit`)
- **Video Bisu Siap Dubbing:** [scene_12_paper_ieee_closing_01m00s.webm](video_footage_single_vo/scene_12_paper_ieee_closing_01m00s.webm)
- **File / Tautan yang Dibuka (jika rekam manual):**
  - Paper IEEE PDF: [Paper_IEEE_Fons_Vitae_Foundation.pdf](Paper_IEEE_Fons_Vitae_Foundation.pdf) (6 halaman, zoom `115%`)
  - Versi Word (cadangan): [Paper_IEEE_Fons_Vitae_Foundation.docx](Paper_IEEE_Fons_Vitae_Foundation.docx)

#### Storyboard Shot-by-Shot
| Shot | Timestamp | Durasi | Visual di Layar | Aksi Layar / Kursor | Overlay / Audio Cue |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `12A` | `12:30 - 12:41` | `11 dtk` | Spread **Paper IEEE Halaman 1 & 2** (Abstrak, Pendahuluan, SRS `v1.1`, 7 peran RBAC+ABAC). | Jika manual, gulir halus halaman 1 ke 2. | Mulai merangkum seluruh perjalanan proyek. |
| `12B` | `12:41 - 12:52` | `11 dtk` | Spread **Paper IEEE Halaman 3 & 4** (IEEE 42010, 3 Pilar Parnas, Gambar 1-4, Figma 88 layar & Web Portal). | Gulir halus halaman 3 ke 4. | Tempo tenang, tidak buru-buru. |
| `12C` | `12:52 - 13:05` | `13 dtk` | Spread **Paper IEEE Halaman 5 & 6** (tersorot: kode `#usableQty`, `14/14 pass`, **Tabel VI-VIII** termasuk **Tabel VII JMeter `897,29 RPS`**, Kesimpulan & Daftar Pustaka). | Berhenti sejenak pada **Tabel VII** dan **Daftar Pustaka**. | Sampaikan **catatan transparansi PoC**. |
| `12D` | `13:05 - 13:30` | `25 dtk` | **End Card** layar penuh berlatar paviliun Fons Vitae: 3 kotak capaian (`897,29 RPS`, `0% Over-Dispensing`, `Isolasi Penuh`), salam penutup, dan 4 kartu anggota Kelompok 4 beserta NIM. | Diam tenang hingga video berakhir di `13:30`. | BGM piano pelan *fade in* (`-28 dB`) mulai `13:05`, tahan 2-3 detik setelah salam selesai. |

#### Naskah VO Siap Baca (Thalia · 132 kata · ~132 wpm)
> `[12:30]` Seluruh tahapan penelitian mulai dari analisis **SRS versi 1.1**, pemisahan tujuh peran, `[12:41]` arsitektur **ISO/IEC/IEEE 42010**, tiga pilar **David Parnas**, prototipe **88 layar Figma**, hingga demo Web Portal `[12:52]` kami dokumentasikan dalam **Paper IEEE dua kolom sepanjang 6 halaman** ini, lengkap dengan **delapan tabel bernomor urut** termasuk **Tabel VII** hasil uji beban JMeter. Sebagai catatan transparan, angka `897,29 RPS` berasal dari PoC satu *node* dengan penyimpanan *in-memory*, sedangkan skala produksi `5.000 pengguna` dijawab oleh topologi klaster dan **Redis** pada *Deployment View*. `[jeda 1 dtk]`
>
> `[13:05]` Singkatnya, tiga masalah utama Opsi B telah terjawab: performa **897,29 RPS** dengan `p95` `74 milidetik`, **nol persen over-dispensing** pada uji 50 *thread*, dan **isolasi penuh** antara stok obat serta *billing*. Mewakili seluruh anggota **Kelompok 4**, saya **Thalia Alfi Wahab** mengucapkan terima kasih atas perhatian Bapak. Mohon maaf bila ada kekurangan. Wassalamualaikum warahmatullahi wabarakatuh.

#### Bekal Pemahaman Thalia
- **Kenapa menyebut catatan transparan *in-memory* & satu *node*?** Secara ilmiah (standar paper IEEE), penulis yang baik selalu jujur menyebut batasan pengujian. Di laptop kita menguji 1 *node* Node.js *in-memory* (`897,29 RPS`), lalu untuk rumah sakit nyata berskala `5.000 pengguna` solusinya adalah klaster beberapa server + Redis (Redlock) + database relasional terisolasi sesuai *Deployment Diagram*, **tanpa perlu mengubah kontrak `IInventoryLock`**.

---

## 6. Pegangan Cepat: Terminal, 7 Akun Demo & Pelafalan Istilah

### 6.1 Perintah Terminal (Hanya Jika Rekam Manual)
```powershell
# 1. Jalankan server demo Web App (Scene 07 & 08) -> http://127.0.0.1:3000
cd "c:\TUGAS AKHIR PAK GUH\04_PoC_Backend"
npm run dev

# 2. Jalankan uji integrasi di VS Code (Scene 09) -> 14/14 PASS
npm test

# 3. Matikan server demo dulu (Ctrl+C), lalu jalankan Stress Test JMeter (Scene 10 & 11)
powershell -ExecutionPolicy Bypass -File "c:\TUGAS AKHIR PAK GUH\05_Stress_Test\run_jmeter_tests.ps1"
```

### 6.2 Tabel 7 Akun Demo (Sandi Semua Akun: `FonsVitae#2026` · PIN Klinis: `123456`)
| Urutan | Peran | Email Masuk | Aksi Utama Saat Demo |
| :---: | :--- | :--- | :--- |
| 1 | **Pasien** | `pasien@fonsvitae.org` | Refresh `F5`, kartu `G-009` tahap `5. Kasir`, `Riwayat Medis` (`6B/1T/Semua`), ganti profil `Rania`. |
| 2 | **Resepsionis** | `resepsionis@fonsvitae.org` | Strip 5 tahap, cari `Elena`, penjamin `BPJS` (`No. SEP Wajib`), tab `2. Registrasi Pasien Baru`, `Bed Board`. |
| 3 | **Perawat Poli** | `perawat@fonsvitae.org` | Ubah `SpO2` `98 -> 90` (`NEWS2 Live` merah Kritis), balik ke `98`, tab `IGD 24 Jam & Rawat Inap`. |
| 4 | **Dokter** | `dokter@fonsvitae.org` | Toggle `Break-Glass`, tab `E-Resep`: `Amoxicillin 500mg` + PIN `123456` (blokir CDSS `422`), ganti `Paracetamol 500mg`. |
| 5 | **Apoteker** | `apoteker@fonsvitae.org` | Klik `Serahkan (FEFO)` saat PIN kosong (tersorot), isi `123456` -> `RX-2026-803` + 2 **E-Etiket**, cek `Inventori Batch`. |
| 6 | **Kasir** | `resepsionis@fonsvitae.org` | Klik langsung **Tahap 5 (Kasir)** di strip atas -> bayar `QRIS` konfirmasi 2 langkah -> `Kuitansi`. |
| 7 | **Direktur RS** | `direktur@fonsvitae.org` | KPI agregat *Read-Only*, badge `Kurva Ilustrasi · Batang Live`, Donut 3-luminansi. |
| 8 | **Admin IT** | `admin@fonsvitae.org` | Pilih peran `Dokter` (dropdown unit + wajib `PIN 6 digit`), `Master Jadwal Poli`, `Audit Trail SHA-256` (`Hanya Break-Glass`). |

### 6.3 Glosarium Pelafalan Istilah Teknis untuk Thalia
| Istilah di Naskah | Cara Baca Santai & Jelas | Arti 1 Baris |
| :--- | :--- | :--- |
| *E-Prescription* | *i-pres-krip-syen* | Resep obat elektronik |
| *Over-Dispensing* | *o-ver dis-pen-sing* | Obat terpotong/keluar ganda melebihi stok |
| *Tight Coupling* | *tait kap-ling* | Modul saling terikat erat (satu ubah, lain ikut error) |
| *Low Coupling* | *lo kap-ling* | Modul saling longgar / terpisah aman |
| *High Cohesion* | *hai ko-hi-syen* | Satu modul fokus satu tugas jelas |
| *Information Hiding* | *in-for-mei-syen hai-ding* | Menyembunyikan detail internal database |
| *Least Privilege* | *list pri-vi-lij* | Hak akses seminimal mungkin sesuai jabatan |
| *Anti-IDOR* | *an-ti ai-dor* | Blokir agar pasien tidak bisa mengintip ID pasien lain |
| *Stateless JWT* | *steit-les je-we-te* | Token masuk bertanda tangan tanpa cek sesi ke DB |
| *Idempotency-Key* | *ai-dem-po-ten-si ki* | Kunci unik pencegah transaksi dobel saat jaringan putus |
| *AsyncMutex* | *e-sing myu-teks* | Kunci antrean otomatis agar akses stok bergiliran |
| *usableQty* | *yu-ze-bel kwan-ti-ti* | Fungsi penghitung stok layak edar (non-kedaluwarsa) |
| *FEFO* | *fe-fo* | Kedaluwarsa paling dekat keluar lebih dulu |
| *Throughput* | *tru-put* | Jumlah transaksi sukses per detik (`RPS`) |
| *SynchronizingTimer* | *sing-kro-nai-zing tai-mer* | Penahan *thread* JMeter agar dilepas di milidetik sama |
| *Break-Glass* | *breik-glas* | Mode akses darurat lintas poliklinik yang tercatat audit |
| *In-memory* | *in-me-mo-ri* | Data sementara disimpan di RAM (untuk simulasi PoC) |
| *Hardcoded* | *hard-ko-ded* | Sandi/token ditulis mati langsung di dalam kode |

### 6.4 Checklist Cepat Sebelum Thalia Rekam Suara
- [ ] Ruangan tenang, kipas angin/AC tidak langsung mengarah ke mikrofon.
- [ ] HP dalam mode *Do Not Disturb* (tidak ada bunyi getar/notifikasi).
- [ ] Rekam tes suara **10 detik** dan dengarkan lewat headset (cek tidak pecah, tidak menggema parah).
- [ ] Masukkan **12 klip `.webm`** dari `video_footage_single_vo/` ke Clipchamp/editor sesuai urutan `scene_01` s.d. `scene_12`.
- [ ] Rekam VO **per scene** sambil melirik penanda `[mm:ss]` di naskah dan label hitam pojok kiri bawah video live.
- [ ] Tambahkan BGM piano pelan (`-28 dB`) hanya di `00:00 - 00:40` dan `13:05 - 13:30`.
- [ ] Pastikan durasi ekspor akhir tetap di rentang **`10:00 - 15:00`** (target **`13:30`**) dan visibilitas YouTube **`Public`** atau **`Unlisted`**.

---

## 7. Template Deskripsi YouTube & Chapters (Siap Salin)

```text
Judul:
[PjBL ADPL UNISNU] Kelompok 4 - Redesain Arsitektur SIMRS Fons Vitae Foundation

Deskripsi:
Video presentasi dan walkthrough proyek akhir mata kuliah Analisis dan Desain Perangkat Lunak (ADPL / 24TIF301), Program Studi Teknik Informatika, Universitas Islam Nahdlatul Ulama (UNISNU) Jepara.

Dosen Pengampu: Bapak Teguh Tamrin, S.Kom., M.Kom.
Studi Kasus: Opsi B, Skema 2 - Redesain Arsitektur SIMRS Multi-Platform & Modul E-Prescription Obat (Fons Vitae Foundation - In Vita, Spes.)
Repositori GitHub: https://github.com/alwinidzam/Tugas-Akhir-Pak-Teguh
Prototipe Figma (88 Layar UI + DS V03): https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G

Anggota Kelompok 4:
1. Thalia Alfi Wahab (251240001658) - SRS IEEE 29148 v1.1, Use Case, RTM, Paper IEEE & Voice-Over
2. Muhammad Alwi Nidzam (251240001589) - Arsitektur ISO/IEC/IEEE 42010, 3 Pilar David Parnas & Deployment 5.000 Users
3. Muhammad Azidun Naim (251240001639) - Prototipe 88 Layar Figma, Design System V03 & QA UI 7 Peran
4. Ahmad Alina Jagad (251240001610) - Backend PoC Node.js Stdlib (14/14 PASS) & Stress Test Apache JMeter 5.6.3

Daftar Chapter:
00:00 Pembukaan, Perkenalan Kelompok 4 & Struktur Proyek
00:40 Bedah 3 Akar Masalah Sistem Lama (PROB-01, PROB-02, PROB-03)
01:40 SRS IEEE 29148 v1.1, 7 Peran RBAC+ABAC, Use Case & RTM
03:30 Arsitektur ISO/IEC/IEEE 42010 & 3 Pilar David Parnas
04:55 Kontrak Interfaces (Lollipop/Socket) & Deployment 5.000 Users
06:05 Cetak Biru UI/UX Figma 88 Layar & Design System V03
06:55 Live Demo Web App (1): Publik, Pasien, Resepsionis & Perawat
08:15 Live Demo Web App (2): Dokter, Apoteker, Kasir, Direktur & Admin
09:30 Bedah Kode PoC Backend Node.js Stdlib & Uji Integrasi (14/14 PASS)
11:05 Stress Test Apache JMeter 5.6.3 (897,29 RPS, p95 74 ms)
12:00 Bukti HTML Dashboard JMeter & Uji Concurrency 50 Thread (10 OK / 40 409)
12:30 Ringkasan Paper IEEE 6 Halaman & Penutup
```
