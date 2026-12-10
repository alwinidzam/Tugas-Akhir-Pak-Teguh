# Audit Estetika, Layout, Struktur & Multi-Platform Parity UI/UX
**Fons Vitae Foundation · SIMRS Multi-Platform (Web & Mobile · 7 Peran + Akses Publik)**  
*Standar Rujukan: Apple Human Interface Guidelines (HIG) · Pinterest Luxury Healthcare Benchmarks · Epic MyChart & Mayo Clinic PHR · WCAG 2.2 AA · Antislop UI & LayoutMobile · Ponytail Simplicity*

---

## 1. Ringkasan Eksekutif & Skor Audit

Audit menyeluruh ini dilakukan pada **dua permukaan UI utama** proyek kita:
1. **Surface A (Live Web Portal)**: [`03_UI_UX/web_demo/`](web_demo/index.html) -> **Sudah diaudit, didesain ulang total ke estetika Pinterest Luxury Bento, dilengkapi fitur Riwayat Medis Pasien & 12 Poliklinik Live, dan diverifikasi visual di Desktop (1440px), Tablet (820px), serta Mobile (390px).**
2. **Surface B (Figma 48-Screen UI Suite + Design System V03 · LIVE & TERVERIFIKASI)**: `fileKey: BNoBUkchM5PPx2Num1Hj2G` (hasil tangkapan layar terbaru di [`03_UI_UX/screenshots/v3_figma_final/`](screenshots/v3_figma_final/)) -> **Seluruh upgrade Pinterest Luxury Bento, Inset Pavilion Login (`W1`), Mobile Login 184px (`M1`), Apple Health Medical History (`M9` & `W24`), Portal Web Pasien (`W23`), strip alur 5 tahap, PIN Apoteker 6-digit (`W3`), modal Keamanan Akun & JWT revocation (`M14` & `W26`), CDSS `422` + `ACTIVE_THERAPY` DDI + `+ Order Penunjang` (`M8`, `W15`, `W22`), High-Contrast Donut `W9`, Warm Alabaster `#F5F2F1` Design System V03, dan layar Tablet `T1` (`820px`) sudah dibangun ulang dan diverifikasi visual (`0` overflow).**

| Dimensi Evaluasi | Kondisi Sebelum Audit (Web Portal) | Kondisi Sesudah Upgrade (Terverifikasi) | Status |
| :--- | :--- | :--- | :--- |
| **Estetika & Kedalaman Permukaan** | Kanvas putih polos `#FFFFFF` datar dengan garis batas kaku, terasa seperti form admin standar | **Warm Alabaster `#F5F2F1` + Floating White Bento Cards (`20px`)** + bayangan halus + aksen Burgundy `#6B0F22` & Gold `#B89352` setara referensi Pinterest (*ProHealth*, *HomeCare*, *Nurvin*, *ClinicFlow*) | **Lulus (Terverifikasi)** |
| **Navigasi Mobile (`<= 680px`)** | **CACAT KRITIS**: `.nav-row` disembunyikan di mobile tanpa `.mobile-tabbar` -> pengguna kehilangan seluruh tab peran | **Apple HIG Frosted-Glass Floating Bottom Tab Bar** dinamis (2/3/4 tab per peran, tinggi sentuh `52px`), 0 overflow horizontal di `390px` | **Lulus (Terverifikasi)** |
| **Multi-Platform Parity (Pasien di Web)** | Portal Web Pasien sangat minimal (hanya kartu QR kecil & form dropdown dasar) | **Setara Mobile + Web Penuh**: Kartu Pasien QR Burgundy, Pelacak 5-Tahap, **Layanan Tersemat ("Pin Layanan Kesehatan")**, **12 Poliklinik & Cek Dokter Live** (termasuk **Guest-First tanpa login**), serta **Riwayat Medis Pribadi** | **Lulus (Terverifikasi)** |
| **Riwayat Medis Pribadi Pasien (Apple Health Pattern)** | Hanya teks mentah diagnosis + daftar resep singkat | **Rekonstruksi Total Gaya Apple Health**: Grafik tren SVG interaktif dengan **shaded Normal Zone & sumbu Y kanan**, kartu **Obat Hari Ini** berikon pil 2-warna + cincin kepatuhan melingkar, baris **Hasil Lab** dengan *neutral capsule range track* klik-untuk-grafik, **Jadwal Cek Kesehatan** dengan *Apple Calendar date tiles* (`DES 07`, `DES 18`, `JAN 15`), serta arsip *progressive disclosure* + **Ekspor PDF** | **Lulus (Terverifikasi)** |
| **Identitas Brand, Login Inset Pavilion & Logo Primer** | Logo ganda di Login, pemisah merah-putih terlalu kaku, ada pill status server & akun uji cepat | **Pinterest Luxury Inset Architectural Split**: Sisi kiri putih lapang (*minimal form column* tanpa brosur padat) + sisi kanan *inset frame* `20px` berisi fotografi arsitektur paviliun travertine-zaitun dengan *frosted glass pill* & *velvet burgundy lockup*; **logo standalone 146px (Desktop) & 184px (Mobile)**, **0 akun uji coba**, **0 pill status server** | **Lulus (Terverifikasi)** |
| **Kebersihan Copywriting & Tipografi** | Bocor jargon teknis (`RBAC`, `ABAC`, `CDSS`, `DDI`, `Permenkes 24/2022`), banyak em dash (`U+2014`), font Cinzel dipakai di heading form, inisial `dr.` menjadi `DR` | **0 em dash (`U+2014`)**, **0 jargon developer** di UI pasien/klinis, **Plus Jakarta Sans** untuk operasional + **Cinzel** khusus brand/dokumen resmi, inisial gelar dibersihkan (`HW`, `HK`, `AF`) | **Lulus (Terverifikasi)** |
| **Kebersihan Kode & Uji Otomatis** | ~200+ baris CSS mati sisa v1 (`.vanta-canvas`, `.lottie-*`, `.hero-band`) | Seluruh CSS mati dihapus; `npm test` backend tetap **7/7 PASS**, `0` console error pada 10 skenario render Chrome | **Lulus (Terverifikasi)** |

---

## 2. Landasan Riset UI/UX yang Diterapkan

### A. Pola Estetika Pinterest Luxury Healthcare (Hasil Observasi Langsung)
Berdasarkan inspeksi langsung referensi healthcare Web & Mobile di Pinterest (*ProHealth*, *HomeCare*, *Nurvin*, *Heal.me*, *ClinicFlow*, dan aplikasi medis bernuansa hangat), 5 pola utama yang membuat antarmuka terasa modern, tenang, dan berkelas rumah sakit high-end telah diadaptasi ke identitas **Fons Vitae Foundation**:
1. **Kanvas Tonal Hangat (`#F5F2F1`) + Kartu Putih Mengambang (`#FFFFFF`, radius `20px`)**: Menggantikan halaman putih rata sehingga hierarki blok konten terlihat jelas tanpa garis tebal yang melelahkan mata.
2. **App Shell Sidebar Mengambang (`260px`) + Sapaan Personal**: Sidebar putih membulat (`26px`) dengan logo standalone, ikon garis bersih, pill aktif Burgundy solid (`#6B0F22`), dipadukan header sapaan personal (*"Selamat Siang, Ahmad Fauzan"* / *"Selamat Siang, dr. Hendra Kusuma, Sp.PD"*).
3. **Kartu Bento KPI dengan Squircle Icon Well**: Setiap metrik utama memiliki wadah ikon berwarna lembut, angka tabular (`tabular-nums`), dan pil status semantik.
4. **Visualisasi Data Halus & Terukur**: Kurva area spline halus dengan gradien lembut pada Dashboard Direktur, grafik donut proporsi penjamin, serta indikator bar stok farmasi FEFO.
5. **Kesetaraan Lintas Perangkat (Desktop 1440px, Tablet 820px, Mobile 390px)**: Pasien dan 6 peran staf sama-sama nyaman bekerja dari laptop, tablet ruang rawat, maupun ponsel.

### B. Riset Riwayat Medis Pribadi Pasien (Epic MyChart, Mayo Clinic & Apple Health Records)
Untuk memenuhi kebutuhan pasien melihat *hasil pemeriksaan, obat yang diperlukan, dan jadwal cek kesehatan* sendiri secara mandiri tanpa bingung atau cemas:
1. **Hasil Pemeriksaan dengan Visual Normal-Range Spectrum Bar & Bahasa Awam**: Menampilkan angka lab mentah (misal `Kolesterol Total 208 mg/dL`) tanpa konteks memicu kecemasan. Setiap hasil kini dipasangkan penjelasan awam, rentang normal, status teks aksesibel (`Normal` / `Perlu Pantau`), dan **spektrum visual 3 zona (`Rendah | Rentang Normal | Tinggi`)** dengan titik posisi hasil pasien.
2. **Jadwal Minum Obat Harian & Manfaat Obat**: Obat dari resep dokter ditampilkan berdasarkan waktu minum (`Pagi`, `Siang`, `Malam`), lengkap dengan fungsi obat, aturan pakai, tanggal kedaluwarsa, serta **checklist interaktif + progress bar kepatuhan harian** yang tersimpan di perangkat.
3. **Jadwal Cek Kesehatan & Kontrol Preventif**: Menggabungkan tanggal kontrol ulang langsung dari catatan dokter (`followUpDate`) dan jadwal skrining preventif berkala (cek gigi 6 bulanan, Medical Check-Up tahunan) dengan tombol **1-klik `Jadwalkan`** langsung ke halaman reservasi.
4. **Portabilitas Dokumen (Cetak / Simpan PDF)**: Dilengkapi stylesheet `@media print` khusus yang otomatis menyembunyikan sidebar, tombol navigasi, dan tab bar sehingga pasien bisa langsung mencetak atau menyimpan ringkasan hasil lab, obat, dan resume medis ke PDF.

---

## 3. Surface A: Live Web Portal · Rincian Perubahan & Bukti Visual

File yang diperbarui (tetap 100% kompatibel dengan `04_PoC_Backend/src/server.js` tanpa menambah dependensi eksternal):
- [`03_UI_UX/web_demo/index.html`](web_demo/index.html)
- [`03_UI_UX/web_demo/brand-tokens.css`](web_demo/brand-tokens.css)
- [`03_UI_UX/web_demo/app.js`](web_demo/app.js)

### Bukti Screenshot Terverifikasi (Chrome Headless · 0 Error Konsol · 0 Overflow Horizontal)
Seluruh 10 tangkapan layar berada di [`03_UI_UX/screenshots/web_audit/`](screenshots/web_audit/):
- **Login Editorial Split (Desktop 1440px)**: [01_login_desktop_1440.png](screenshots/web_audit/01_login_desktop_1440.png) (Logo standalone 152px, tombol Guest-First 12 Poliklinik, frame Burgundy kanan)
- **Login Mobile Above-the-Fold (390px)**: [08_login_mobile_390.png](screenshots/web_audit/08_login_mobile_390.png) (Form masuk langsung tampil tanpa perlu menggulir blok promo panjang)
- **Guest-First 12 Poliklinik & Layanan Tersemat (1440px)**: [02_guest_12poli_desktop_1440.png](screenshots/web_audit/02_guest_12poli_desktop_1440.png) (Cek dokter live & sematkan poliklinik sebelum login)
- **Portal Web Pasien: Beranda & Layanan Tersemat (1440px)**: [03_pasien_home_desktop_1440.png](screenshots/web_audit/03_pasien_home_desktop_1440.png)
- **Portal Web Pasien: Riwayat Medis, Lab Spectrum, Obat & Jadwal Cek (1440px)**: [04_pasien_medical_history_1440.png](screenshots/web_audit/04_pasien_medical_history_1440.png)
- **Portal Pasien Mobile + Apple HIG Glass Tab Bar (390px)**: [09_pasien_home_mobile_390.png](screenshots/web_audit/09_pasien_home_mobile_390.png) & [10_pasien_history_mobile_390.png](screenshots/web_audit/10_pasien_history_mobile_390.png)
- **Direktur RS Executive Bento (1440px)**: [05_direktur_bento_1440.png](screenshots/web_audit/05_direktur_bento_1440.png)
- **Dokter SOAP Bento (Desktop 1440px & Tablet 820px)**: [06_dokter_soap_desktop_1440.png](screenshots/web_audit/06_dokter_soap_desktop_1440.png) & [07_dokter_tablet_820.png](screenshots/web_audit/07_dokter_tablet_820.png)

---

## 4. Surface B: Realisasi Lengkap di Figma (48 Layar UI + Design System V03 Live · Terverifikasi)

Seluruh temuan audit, rekonstruksi v3, dan desain terbaru sudah **dibangun ulang bersih di file Figma baru** (`https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G`) dengan verifikasi visual tanpa overflow (`0` error) dan tersimpan di [`03_UI_UX/screenshots/v3_figma_final/`](screenshots/v3_figma_final/):

- **Page 1 Design System V03 (`0:1`, Board `4:73`)**: `35` Token Variabel lokal (`Fons Vitae Tokens`, **Warm Alabaster `#F5F2F1`** + 24 Color tokens + 11 Spacing/Radius), `10` Text Styles, `3` Effect Styles termasuk **`Elevation/Soft Bento`**, `18` komponen ikon vektor SVG (`Icon/*`), dan `9` Komponen/Variant Sets asli RS ([DS_design_system.png](screenshots/DS_design_system.png)).
- **Page 2 Mobile (`2:2`, 21 Layar · `11` Alur Prototype)**:
  - **`M1 (6:79)`**: Gaya Apple HIG bersih dengan **logo primer 184px standalone tanpa kotak**, `0` akun uji coba, `0` pill status server ([M1_login_mobile_figma.png](screenshots/v3_figma_final/M1_login_mobile_figma.png)).
  - **`M9 (9:308)`**: **Ringkasan Kesehatan & Riwayat Medis (Apple Health)** lengkap dengan grafik tren SVG + pita `Rentang Normal`, kartu `Obat Hari Ini` berikon pil 2-warna, Apple Calendar Date Tile `DES 07`, dan tombol `Jadwalkan` ([M9_apple_health_mobile_figma.png](screenshots/v3_figma_final/M9_apple_health_mobile_figma.png)).
  - **`M18 (7:223)`, `M3 (7:289)`, `M19 (9:214)`**: Ruang bawah terisi kartu pendukung fungsional (*Jadwal 7 Hari & Lokasi Ruang*, *Ringkasan Biaya & Kebijakan Batal*, *Pertolongan Pertama IGD*) ([M18_poli_gigi_fixed_figma.png](screenshots/v3_figma_final/M18_poli_gigi_fixed_figma.png)).
  - **`M14 (6:310)` & `M8 (10:412)`**: Dilengkapi panel **`Keamanan Akun`** (ubah sandi/PIN & cabut sesi JWT) serta blok **CDSS `422` + Override + `+ Order Penunjang` + PIN 6 digit TTE**.
  - Seluruh kanvas layar kerja mobile diselaraskan ke **Warm Alabaster `#F5F2F1`**.
- **Page 3 Web (`2:3`, 26 Layar Desktop `1440x900` + 1 Tablet `820x1024` · `14` Alur Prototype)**:
  - **`W1 (11:79)`**: **Luxury Inset Architectural Pavilion Login** (kanvas putih kiri lapang + logo standalone `146px` + foto arsitektur paviliun travertine-zaitun asli `imageHash: 04882c14c30b97f7bc6b3dedb61040eeef169772` di kanan dengan *frosted glass pill* & *velvet burgundy lockup*) ([W1_login_pavilion_figma.png](screenshots/v3_figma_final/W1_login_pavilion_figma.png)).
  - **Sinkronisasi Fitur v3 Penuh**: Strip alur 5-tahap di loket/klinis (`W2`, `W10`, `W11`), Katalog *Guest-First* 12 Poli (`W25`), layar adaptif Tablet `T1 (11:557)`, CDSS `422` + `ACTIVE_THERAPY` DDI + Override (`W15`), `+ Order Penunjang` (`W22`), PIN Apoteker 6-digit (`W3`), modal **`Keamanan Akun`** + JWT revocation (`W26`), JMeter `865,19 RPS` (`W7`), dan Donut 3-luminansi kontras tinggi + `Kurva Ilustrasi · Batang Live` (`W9`) ([W9_direktur_luminous_donut.png](screenshots/v3_figma_final/W9_direktur_luminous_donut.png), [W15_cdss_override_figma.png](screenshots/v3_figma_final/W15_cdss_override_figma.png), [W26_keamanan_akun_modal_figma.png](screenshots/v3_figma_final/W26_keamanan_akun_modal_figma.png)).
  - **Section 6 (`16:630`) · Portal Web Pasien & Riwayat Medis Apple Health**:
    - **`W23 (16:633)`**: *Portal Web Pasien (Beranda, Kartu QR, Pelacak 5-Tahap & Layanan Tersemat)* ([W23_portal_web_pasien_figma.png](screenshots/v3_figma_final/W23_portal_web_pasien_figma.png)).
    - **`W24 (16:837)`**: *Riwayat Medis Pasien Web (Apple Health)* ([W24_apple_health_web_figma.png](screenshots/v3_figma_final/W24_apple_health_web_figma.png)).
    - Terhubung interaksi Prototype langsung (`W1 -> W23 <-> W24`).
  - **Perbaikan Audit Lintas Layar Web**: Kanvas kerja Warm Alabaster `#F5F2F1`, logo sidebar `58px`, pembatasan warna pada `W13` TV Publik & `W7` Admin IT.

---

## 5. Instrumen Kalibrasi UI Interaktif (`/anatomy`)

Sebagai pelengkap visual audit antarmuka lintas perangkat, dibuat instrumen isometrik interaktif bergaya teknis presisi:
- **File Interaktif**: [`03_UI_UX/anatomy_ui_rig.html`](anatomy_ui_rig.html)
- **Verifikasi Geometri & Render**:
  - Audit ujung garis (`lines.mjs`): **`0` dari `371` ujung garis mengambang** (100% tertutup presisi).
  - Bukti render Desktop (`900px`): [anatomy_desktop_900.png](screenshots/web_audit/anatomy_desktop_900.png)
  - Bukti render Mobile (`390px`): [anatomy_mobile_390.png](screenshots/web_audit/anatomy_mobile_390.png)
  - Interaksi: Geser kursor atau gunakan tombol panah keyboard (`←`/`→`) untuk menggerakkan kereta pengukur melewati 4 blok kalibrasi (`1440px`, `820px`, `390px`, dan `WCAG AA & Copy Gate`).
