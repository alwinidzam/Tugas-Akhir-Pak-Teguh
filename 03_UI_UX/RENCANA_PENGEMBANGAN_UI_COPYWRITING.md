# Rencana Pengembangan UI, Copywriting & Blueprint 48 Layar Figma
## Fons Vitae Foundation · Premier Integrated Hospital (SIMRS Multi-Platform)

> **Status Dokumen:** ✅ **TEREALISASI & DIPERBARUI DI FIGMA (48 Layar UI + Design System V03 + 25 Alur Prototype + Terverifikasi Visual)**  
> **Posisi Brand:** Rumah Sakit Modern *High-End* Terintegrasi (**Fons Vitae Foundation** · *In Vita, Spes.*)  
> **File Figma Target:** `Fons Vitae Foundation - SIMRS Multi-Platform` (`https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G`)  
> **Audit Otomatis & Visual:** 48/48 Layar UI (`21 Mobile + 26 Desktop Web + 1 Tablet 820px + Page 1 Design System V03`) · 0 Overflow · 0 Em Dash · 0 Emoji · 0 Jargon Developer di Layar Klinis/Pasien · Logo Primer Diperbesar (58–184 px)  
> **Kelompok 4 (UNISNU Jepara):** Thalia Alfi Wahab · Muhammad Alwi Nidzam · Ahmad Alina Jagad · Muhammad Azidun Naim

---

## 1. Peta Layanan Lengkap Rumah Sakit High-End (8 Pilar · Nol Layanan Terlewat)

Seluruh fasilitas dan layanan pengobatan modern Fons Vitae Foundation tercatat terintegrasi dari Mobile Pasien hingga Web Operasional RS dan Backend SIMRS:

| No | Pilar Layanan RS Modern | Cakupan Fasilitas & Modul di Sistem |
| :---: | :--- | :--- |
| **1** | **Rawat Jalan Multi-Spesialis (12 Poliklinik)** | Poli Umum, Poli Gigi & Bedah Mulut (*Odontogram*), Poli Penyakit Dalam, Poli Anak & Tumbuh Kembang (*kalkulator dosis mg/kgBB*), Poli Kandungan/OBGYN (*ANC & USG 4D*), Poli Jantung & Pembuluh Darah (*EKG/Echo*), Poli Saraf/Neurologi, Poli Ortopedi & Fisioterapi, Poli Mata (*Visus OD/OS*), Poli THT-KL, Poli Kulit & Estetika Medis, Poli Bedah & Onkologi. Dilengkapi **Rujukan Internal Antar-Poli**. |
| **2** | **Instalasi Gawat Darurat (IGD 24 Jam) & Ambulans** | Tombol panggilan darurat & pemesanan ambulans berbasis lokasi (Mobile), Papan Triase IGD 4 Zona Warna (Merah Resusitasi, Kuning Mendesak, Hijau Stabil, Hitam), *Break-Glass* akses rekam medis darurat, serta transfer langsung ke Rawat Inap atau Kamar Operasi. |
| **3** | **Rawat Inap (*Inpatient*) & Manajemen Tempat Tidur** | Peta kamar real-time (*Bed Board*): **VVIP Suite, VIP, Kelas 1, Kelas 2, Kelas 3, ICU/NICU/PICU, HCU, dan Ruang Isolasi**. Mencakup Admisi Surat Perintah Rawat (SPR), catatan visitasi dokter & asuhan perawat, hingga *Discharge Summary* (pemulangan & obat pulang). |
| **4** | **Kamar Operasi (IBS · Instalasi Bedah Sentral)** | Jadwal Kamar Operasi (OK 1–4), penugasan tim dokter bedah & anestesi, *WHO Surgical Safety Checklist* (*Sign-In, Time-Out, Sign-Out*), dan pencatatan tindakan langsung ke tagihan pasien. |
| **5** | **Penunjang Diagnostik Modern (Lab & Radiologi)** | **Laboratorium (LIS):** Hematologi, Kimia Klinik, PCR/Biomolekuler, Patologi Anatomi, Bank Darah dengan peringatan *Nilai Kritis*. **Radiologi (PACS):** MRI 3 Tesla, CT-Scan 128 Slice, X-Ray Digital, USG 4D, Mamografi, EKG/Echo lengkap dengan laporan ekspertise yang bisa dibaca Dokter & Pasien. |
| **6** | **Farmasi Klinis & E-Prescription Terpadu** | Melayani resep Rawat Jalan, IGD, dan Rawat Inap (*Unit Dose Dispensing / UDD*), telaah 7 Benar, deteksi alergi & interaksi obat otomatis, klarifikasi resep v1 ke v2, pengelolaan stok Multi-Batch FEFO, cetak stiker E-Etiket, retur obat terkompensasi, serta layanan **Antar Obat ke Rumah**. |
| **7** | **Layanan Modern: MCU Eksekutif, Telemedisin & Homecare** | Paket **Medical Check-Up (MCU)** (Silver, Gold, Platinum, Korporat), **Telekonsultasi Video Dokter**, pendaftaran **Vaksinasi**, serta layanan **Homecare** (perawat/fisioterapi datang ke rumah). |
| **8** | **Operasional, Penjaminan & Tata Kelola RS** | Penjadwalan dokter mingguan 12 poli (shift Pagi/Siang/Sore, kuota, cuti & dokter pengganti), Layar TV Antrean multi-poli (nama tersamarkan), Kasir terpadu (**Mandiri/QRIS/Kartu**, **BPJS Kesehatan/SEP**, **Asuransi Swasta Cashless**), Dashboard Eksekutif Direktur (BOR, kunjungan, aset), serta Manajemen Pengguna & Audit SHA-256 (Admin SIMRS). |

> **Cakupan Akses Peran:** Tetap menjaga 7 peran utama (`direktur`, `admin`, `resepsionis`, `perawat`, `dokter`, `apoteker`, `pasien`) dengan penugasan unit kerja (*ABAC unit*: Poli, IGD, Rawat Inap, Kamar Operasi, serta Unit Penunjang Lab/Radiologi) sehingga seluruh staf layanan tercatat resmi tanpa memecah arsitektur keamanan.

---

## 2. Diagnosis Jujur: Kenapa UI & Copywriting Figma Sekarang Belum Terasa High-End

Audit langsung terhadap screenshot Figma saat ini (`M2`, `M3`, `M6`, `W9`, `W2`, `W5`) menunjukkan 6 hal yang harus diperbaiki total:

### A. Masalah Visual UI & Struktur
1. **Cetakan Dashboard Diulang di Semua Layar Web:** Hampir seluruh layar Web (`W9`, `W2`, `W10`, `W3`, `W5`, `W6`, `W12`, `W7`) memakai pola identik (4 kartu KPI di atas + 2 kotak besar + strip footer), bukan tata letak yang dirancang khusus untuk tugas klinis masing-masing unit.
2. **Ruang Kosong Menganga (±140–160 px di Web, ±120 px di Mobile):** Pemakaian jarak renggang yang tidak proporsional menyisakan area putih kosong besar di tengah Web dan di bawah Mobile.
3. **Kesan "Sempit" di Alur Pendaftaran:** Layar `M3` hanya menampilkan 2 nama dokter tanpa katalog poliklinik, tanpa bantuan pilih poli dari keluhan, dan tanpa profil/shift dokter.
4. **Bayangan Kartu Berlebihan & Daftar Kotak-di-dalam-Kotak:** Hampir semua elemen Mobile diberi *drop shadow* yang membuat layar tampak "mengambang", sementara daftar Web seharusnya memakai **tabel klinis hairline (`52–56 px`/baris)** agar berkelas, tajam, dan cepat dipindai.
5. **Cacat Teknis Kecil:** Subjudul `W2` masih terpotong (`...layar TV antrean (tanp`), emoji peringatan kuning (`⚠️`) masih muncul di teks `W5`, dan layar formulir Mobile (`M3`) masih menampilkan badge `PASIEN` serta tab bar bawah.

### B. Masalah Copywriting & Kronologi Cerita
1. **Jargon Developer & Akademik Bocor ke Layar Staf RS:** Di layar kerja Resepsionis, Apoteker, dan Direktur masih muncul `BOOKED -> CHECKED_IN`, `Notifikasi Real-Time SSE Aktif`, `Verifikasi Uji Konkurensi 50 Thread`, `10x HTTP 200 OK`, `40x HTTP 409 Conflict`, `Information Hiding`, `SOAP Mentah Diblokir (HTTP 403)`, dan `SIMRS Online · 99,98% · Permenkes 24/2022`.
2. **Kontradiksi Kronologi Cerita Pasien:** `M2` menampilkan "Giliran Anda ± 10 Menit Lagi" sekaligus "Obat Siap Diambil di Loket Farmasi 2" di layar yang sama; `M6` menampilkan "OBAT SIAP DIAMBIL" sekaligus "2 dari 3 Jadwal Sudah Diminum".
3. **Bahasa Kaku & Tanda Baca:** Masih terdapat em dash (`U+2014`), lencana ALL-CAPS berteriak, serta istilah asing/medis mentah untuk pasien awam (`SpO2 98%`, `Exp 15 Feb 2027`, `RX-A12F09`, `BPJS (Gratis)`).

---

## 3. Arsitektur Logic UX Pasien ("Super Easy to Use · Maksimal 3 Ketuk")

Supaya layanan RS yang sangat lengkap (8 pilar, 12 poliklinik, IGD, Rawat Inap, Lab/MRI, MCU, Telemedisin) **tidak bikin pasien bingung atau kewalahan**, aplikasi Mobile Pasien dibangun dengan **6 prinsip logic UX**:

### A. Navigasi Bawah Hanya 4 Tab (Satu Tab = Satu Pertanyaan Harian)
Pasien tidak pernah disuguhi deretan 15 ikon membingungkan. Semua layanan tertata dalam 4 tab sederhana:
1. **Beranda** (*"Ada apa hari ini?"*) : Pencarian pintar, tombol darurat IGD di pojok kanan atas, kartu status kontekstual (berubah otomatis mengikuti fase kunjungan), 4 pintu layanan utama, dan ringkasan dokter yang praktik hari ini.
2. **Layanan** (*"Saya butuh layanan apa / dokter siapa yang buka?"*) : Pusat seluruh 8 pilar RS (12 Poliklinik + filter `Buka Hari Ini` / `Sore` / `BPJS` + Panduan Keluhan + IGD/Ambulans + MCU/Lab/Radiologi + Telemedisin/Homecare + Info Kamar Rawat Inap).
3. **Obat & Hasil** (*"Obat apa yang diminum & hasil cek saya bagaimana?"*) : Jadwal minum obat, E-Etiket, lacak antar obat, hasil Lab/Radiologi (MRI/CT/Darah), serta surat sakit & jadwal kontrol.
4. **Tagihan** (*"Berapa biayanya & bagaimana bayarnya?"*) : Rincian biaya transparan (Mandiri/BPJS/Asuransi), pembayaran QRIS/Kartu, dan kuitansi resmi.
*(Profil Diri, **Profil Anggota Keluarga**, Kartu RM, dan Notifikasi berada di ikon Avatar & Lonceng pada header atas.)*

### B. Beranda Kontekstual (Adaptif Mengikuti Fase Pasien)
- **Fase 1 · Sebelum Berangkat (*Eksplorasi*):** Area atas menampilkan **Search Bar Cerdas** (*"Cari dokter, poli, keluhan, atau layanan..."*) + strip **Dokter Praktik Hari Ini** (jumlah dokter aktif & sisa kuota live).
- **Fase 2 · Hari Kunjungan (*On-Site*):** Area atas otomatis berubah menjadi **Kartu Antrean Aktif** (Nomor Antrean, estimasi tunggu, tombol `Tunjukkan QR`, dan progres 4 tahap yang jujur).
- **Fase 3 · Pasca Periksa (*Pemulihan*):** Area atas menampilkan **Pengingat Minum Obat Hari Ini**, status antar obat, atau notifikasi hasil Lab yang baru terbit.

### C. Cek Bebas Sebelum Login (*Guest-First Discovery*)
Pasien **tidak dipaksa login atau isi NIK** hanya untuk mengecek *"Ada dokter gigi buka hari ini gak ya?"* atau *"Kamar VIP masih kosong gak?"*.
- Seluruh pencarian dokter, cek jadwal praktik live, sisa kuota, panduan keluhan, daftar paket MCU, dan ketersediaan kamar Rawat Inap bisa dibuka langsung.
- Login / Daftar (`M1` / `M11`) **hanya muncul tepat saat pasien menekan "Reservasi / Ambil Antrean"**, lalu otomatis kembali ke halaman konfirmasi tanpa mengulang pilihan dari awal.

### D. Contoh Alur Nyata: "Cek Dokter Gigi Sebelum Berangkat & Reservasi" (<= 3 Ketuk)
```text
[Buka App / Beranda M2]
   ├── Jalur Cepat (Search / Chip Keluhan): ketik "gigi" atau ketuk "Sakit Gigi"
   └── Jalur Tab Layanan (M17): pilih "Poli Gigi & Bedah Mulut" (dari Top 6 Poli Populer)
          │
          ▼
[M18 · Cek Ketersediaan Live & Jadwal Dokter Gigi]
   • Tab Hari: [Hari Ini] · [Besok] · [Sabtu] · [Pilih Tanggal]
   • Filter: [Praktik Sekarang] · [Sesi Sore] · [Menerima BPJS]
   • Info 5 Detik Anti Kecewa di Setiap Kartu Dokter:
       1. Status Live  : 🟢 Sedang praktik (08.00 - 12.00) | 🟡 Sesi sore (16.00 - 20.00)
       2. Antrean & Sisa: Sedang periksa C-006 · Sisa 4 slot (± 25 mnt)
       3. Lokasi Ruang : Lantai 2 · Ruang Gigi 204
       4. Biaya & Jaminan: Mulai Rp 120.000 · BPJS & Asuransi diterima
       5. Dua Aksi Jelas: [Lihat Jadwal 7 Hari] (jika cuma cek) | [Reservasi Sekarang]
          │
          ▼
[M3 · Konfirmasi 1 Layar (Nol Ketik Ulang)]
   • Pasien    : [Diri Sendiri] atau [Anggota Keluarga: Anak / Orang Tua]
   • Jam Datang: Pilih slot kedatangan (mis. 16.00 - 17.00) agar tidak menumpuk di ruang tunggu
   • Jaminan   : [BPJS Kesehatan (otomatis terisi)] · [Bayar Mandiri] · [Asuransi]
   • Tombol    : [Konfirmasi & Ambil Nomor Antrean]  ──▶  [M12 · Kartu QR + Pengingat 1 Jam Sebelumnya]
```

### E. Aturan "Zero Dead-End" (Tidak Pernah Bikin Pasien Mentok)
1. **Dokter Sedang Cuti / Berhalangan:** Otomatis menarik data dari Jadwal Admin (`W17`) & Cuti Dokter (`M16`) lalu langsung menawarkan **Dokter Pengganti di hari yang sama** atau 1 ketuk **Pindah ke Besok**.
2. **Kuota Pagi Habis:** Otomatis menyarankan **Sesi Sore** atau dokter sejawat di poliklinik yang sama yang masih memiliki slot kosong.
3. **Bingung Pilih Poli:** Fitur **"Panduan Pilih Poli"** (pilih keluhan awam -> muncul 1 rekomendasi poli utama + tombol `Lihat Dokter Buka Hari Ini`, selalu disertai pengaman: *"Jika nyeri dada hebat, sesak napas, atau cedera darurat, ketuk IGD 24 Jam"*).
4. **Daftarkan Keluarga dari 1 Akun:** Ibu dapat mendaftarkan anak ke Poli Anak atau orang tua lansia ke Poli Jantung langsung dari 1 aplikasi tanpa bikin akun terpisah.

### F. Transparansi Kamar Rawat Inap & Fasilitas (`M21`)
Keluarga pasien yang membutuhkan rawat inap atau berencana melahirkan/operasi dapat melihat **ketersediaan kamar real-time** (VVIP Suite, VIP, Kelas 1–3, ICU/NICU), foto/daftar fasilitas tiap kelas, estimasi tarif per malam, dan ketentuan kelas BPJS/Asuransi sebelum datang ke meja admisi.

### G. Fitur Pin Layanan Kesehatan ("Layanan Tersemat" · 1 Ketuk Langsung Sampai)
Pasien dengan kebutuhan rutin (misalnya kontrol rutin Poli Jantung, perawatan berkala Poli Gigi, imunisasi Poli Anak, atau kontrol kehamilan OBGYN) tidak perlu mencari ulang setiap kali membuka aplikasi:
- **Sematkan dari mana saja:** Ikon **Pin** tersedia di setiap kartu Poliklinik (`M17`), halaman Profil & Jadwal Dokter (`M18`), serta layanan MCU/Lab/Telemedisin.
- **Tampil langsung di Beranda (`M2`):** Bagian **"Layanan Tersemat"** menampilkan pintasan cepat beserta status praktik live hari ini (contoh: `Poli Gigi · Praktik 16.00`, `Poli Jantung · dr. Dimas`, `IGD 24 Jam`, `+ Atur Pin`) sehingga 1 ketuk langsung masuk jadwal tanpa mengetik ulang.
- **Filter "Tersemat" & Pengaturan di Profil (`M14`):** Pasien dapat memfilter daftar layanan yang sudah disematkan atau melepas/mengatur urutan pin kapan saja.

---

## 4. Blueprint Lengkap 48 Layar UI Figma (21 Mobile + 26 Web + 1 Tablet + Design System V03)

### A. Halaman 1: Mobile App Pasien & Klinis (21 Layar · iPhone 390×844)

| Kode | Nama Layar | Peran | Status | Fitur & Layanan yang Tercatat |
| :--- | :--- | :--- | :--- | :--- |
| `M1` | Masuk Akun (Login) | Semua | Upgrade | Masuk dengan No. RM / Email + PIN/Kata Sandi, opsi lanjut jelajah jadwal tanpa login (*Guest Discovery*), tautan daftar baru (`-> M11`). |
| `M11` | **Daftar Akun Pasien Baru** | Pasien | **BARU** | Registrasi mandiri: NIK, data diri, kontak darurat, jaminan (BPJS/Mandiri/Asuransi), buat PIN, opsi tambah anggota keluarga. |
| `M2` | Beranda Pasien (Kontekstual) | Pasien | Upgrade | Search Bar cerdas (cari dokter/poli/keluhan/layanan), tombol cepat **IGD 24 Jam**, kartu antrean aktif yang jujur kronologinya, 4 pintu layanan utama, dan strip **Dokter Praktik Hari Ini**. |
| `M12` | **Kartu Antrean QR & Batal Kunjungan** | Pasien | **BARU** | QR layar penuh siap pindai di loket/anjungan mandiri, lokasi ruangan, estimasi giliran live, tombol `Batalkan Kunjungan` yang mengembalikan kuota dokter. |
| `M17` | **Pusat Layanan RS & 12 Poliklinik (Tab Layanan)** | Pasien | **BARU** | Hub 8 pilar RS: Top 6 Poli Populer + 6 Spesialis lainnya dengan filter (`Buka Hari Ini`, `Sesi Sore`, `BPJS`), fitur **"Bingung pilih poli?"**, serta pintasan IGD, MCU/Lab/Rad, Telemedisin, dan Info Kamar. |
| `M18` | **Cek Jadwal Live & Profil Dokter per Poli** | Pasien | **BARU** | Dirancang khusus untuk skenario *cek dulu sebelum berangkat*: status `Sedang Praktik` / `Sesi Sore` / `Cuti -> Pengganti`, antrean sedang berjalan, sisa kuota, jadwal 7 hari, tarif transparan, tombol `Reservasi`. |
| `M3` | Konfirmasi Reservasi 1 Layar | Pasien | Upgrade | Alur fokus (header `←`, tanpa bottom tab): pilih pasien (**Diri Sendiri / Anggota Keluarga**), pilih slot jam kedatangan, pilih jaminan (BPJS/Mandiri/Asuransi), keluhan opsional, CTA sticky bawah. |
| `M19` | **Darurat IGD 24 Jam & Panggil Ambulans** | Pasien | **BARU** | Panggilan cepat IGD 24 jam, pemesanan ambulans dengan titik lokasi GPS, estimasi tiba, pra-registrasi darurat (riwayat alergi & golongan darah otomatis terkirim ke tim IGD). |
| `M20` | **Medical Check-Up (MCU), Telemedisin & Homecare** | Pasien | **BARU** | Pilihan paket MCU Eksekutif (Silver/Gold/Platinum/Korporat), booking Telekonsultasi Video Dokter, Vaksinasi, dan layanan Homecare ke rumah. |
| `M21` | **Info Kamar Rawat Inap & Fasilitas RS Modern** | Pasien | **BARU** | Ketersediaan kamar real-time (**VVIP Suite, VIP, Kelas 1–3, ICU/NICU/Isolasi**), daftar fasilitas tiap kamar, estimasi tarif per malam, panduan klaim BPJS/Asuransi, dan tombol hubungi admisi. |
| `M6` | Jadwal Minum Obat, E-Etiket & Antar Obat | Pasien | Upgrade | Progres minum obat harian (kronologi akurat), aturan pakai bahasa Indonesia, peringatan alergi ramah, serta pilihan **Kirim Obat ke Rumah** (*Pharmacy Delivery*). |
| `M7` | Tagihan & Rincian Biaya Terpadu | Pasien | Upgrade | Rincian transparan biaya konsultasi, tindakan, Lab/Radiologi, MCU/Rawat Inap, obat, potongan penjamin (BPJS/Asuransi), nominal akhir. |
| `M13` | **Pembayaran QRIS / Kartu & Kuitansi Lunas** | Pasien | **BARU** | Kode QRIS dinamis / Kartu / Virtual Account, konfirmasi lunas instan, nomor kuitansi resmi (`KWT-...`), tombol simpan PDF. |
| `M9` | Hasil Lab, Radiologi & Surat Medis | Pasien | Upgrade | Riwayat kunjungan lintas poli, hasil Lab (status normal/perlu perhatian), ringkasan ekspertise MRI/CT/USG/X-Ray, unduh Surat Keterangan Sakit & jadwal kontrol. |
| `M14` | **Pusat Notifikasi, Profil & Anggota Keluarga** | Pasien | **BARU** | Daftar pemberitahuan real-time (panggilan poli, hasil lab terbit, obat siap/diantar, jadwal kontrol) + kartu anggota RM, **daftar anggota keluarga**, data alergi, penjamin tersimpan. |
| `M15` | **Daftar Tunggu Triase Poli & IGD (Mobile)** | Perawat | **BARU** | Antrean pasien masuk per unit (Poli / IGD), prioritas warna, ketuk untuk langsung mengisi triase (`-> M10`). |
| `M10` | Input Triase & Tanda Vital (Mobile) | Perawat | Upgrade | Input cepat Tensi, Nadi, Suhu, Oksigen, Berat/Tinggi, skrining alergi, skor risiko klinis (NEWS2) & zona warna IGD, kirim ke dokter. |
| `M4` | Jadwal & Daftar Pasien Dokter (Mobile) | Dokter | Upgrade | Ringkasan jadwal praktik hari ini, antrean pasien siap periksa, penanda khusus permintaan klarifikasi resep dari Apoteker, pintasan kelola jadwal (`-> M16`). |
| `M16` | **Jadwal Praktik & Ajukan Cuti Dokter** | Dokter | **BARU** | Kalender jadwal praktik mingguan dokter per sesi, sisa kuota, dan pengajuan izin/cuti beserta usulan dokter pengganti. |
| `M8` | Pemeriksaan, Rujuk Internal & E-Resep (Mobile) | Dokter | Upgrade | Ringkasan vital & alergi, catatan SOAP + ICD-10, order Lab/Radiologi, tombol Rujuk Internal ke poli lain, tulis/revisi resep dengan cek alergi langsung. |
| `M5` | Cek Ketersediaan Obat Formularium (Mobile) | Dokter | Upgrade | Katalog stok obat publik (Tersedia / Menipis / Habis) untuk membantu dokter memilih obat tanpa menampilkan data rak internal gudang farmasi. |

### B. Halaman 3: Web Portal SIMRS High-End (26 Layar Desktop 1440×900 + 1 Tablet 820×1024)

| Kode | Nama Layar | Peran / Unit | Status | Komposisi Layar Khusus (Unik per Unit!) |
| :--- | :--- | :--- | :--- | :--- |
| `W1` | Masuk Portal SIMRS | Semua Staf | Upgrade | Split inset arsitektural pavilion 55/45: identitas tenang *Fons Vitae Foundation* (logo standalone 146 px) di kiri, foto paviliun berbingkai 20 px di kanan tanpa daftar akun dummy dan tanpa dropdown role. |
| `W25` | **Katalog Guest-First 12 Poliklinik & Jadwal Live** | Publik / Pasien | **BARU** | Direktori 12 poliklinik dan jadwal praktik dokter langsung dari layar login tanpa perlu masuk akun terlebih dahulu. |
| `W9` | Ringkasan Eksekutif RS | Direktur | Upgrade | **Layout BI Eksekutif:** Strip angka ringkas, grafik *Kurva Ilustrasi · Batang Live* 7 hari lintas 12 poli, tingkat keterisian kamar (*BOR Rawat Inap*), komposisi penjamin (donut 3-luminansi kontras tinggi), serta performa layanan utama. |
| `W2` | Loket Pendaftaran Multi-Poli & Check-In | Resepsionis | Upgrade | **Layout Split Operasional + Strip Alur 5-Tahap:** Kiri tabel hairline 56 px antrean 12 poliklinik dengan filter poli & aksi cepat; Kanan panel Check-In QR, verifikasi SEP BPJS, dan pendaftaran loket. |
| `W14` | **Master Pasien (MPI) & Registrasi Baru** | Resepsionis | **BARU** | Pencarian cepat NIK/No. RM, deteksi data ganda, formulir pendaftaran pasien baru lengkap (identitas, kontak darurat, data BPJS/Asuransi Swasta). |
| `T1` | **Layar Adaptif Tablet `820×1024` (SOAP & Triase)** | Dokter / Perawat | **BARU** | Tata letak adaptif khusus iPad/Tablet ruang perawatan tanpa overflow horizontal untuk triase cepat dan konsultasi SOAP di sisi tempat tidur. |
| `W13` | **Layar TV Antrean Publik Multi-Poli & Farmasi** | Publik / TV | **BARU** | Mode layar lebar kontras tinggi (tanpa sidebar): panggilan serentak multi-poli (`Poli Umum A-012`, `Poli Dalam B-041`, `Poli Gigi C-008`, `Poli Anak D-019`, `Poli Kandungan E-006`, `Loket Obat F-018`) dengan nama disamarkan (`Ah*** Fa***`). |
| `W19` | **Instalasi Gawat Darurat (IGD 24 Jam)** | Perawat & Dokter IGD | **BARU** | **Layout Papan Zona Triase IGD:** Kolom prioritas warna (Merah Resusitasi, Kuning Mendesak, Hijau Stabil), penghitung waktu tunggu respons, tombol **Akses Rekam Medis Darurat (*Break-Glass*)**, dan transfer cepat ke Rawat Inap / Kamar Operasi. |
| `W20` | **Manajemen Rawat Inap & Peta Tempat Tidur** | Perawat / Admisi / Dokter | **BARU** | **Layout Bed Occupancy Board:** Denah kamar interaktif (VVIP Suite, VIP, Kelas 1–3, ICU/NICU/HCU, Isolasi) dengan status warna (Terisi, Tersedia, Pembersihan), panel admisi SPR, visitasi dokter, dan pemulangan (*Discharge*). |
| `W21` | **Kamar Operasi (IBS) & Checklist WHO** | Tim Bedah & Perawat OK | **BARU** | **Layout Jadwal Ruang Operasi (OK 1–4):** Lini masa jadwal tindakan bedah harian, susunan dokter bedah & anestesi, *WHO Surgical Safety Checklist* (*Sign-In, Time-Out, Sign-Out*), dan pemantauan ruang pemulihan (*Recovery Room*). |
| `W10` | Meja Triase & Tanda Vital Poli | Perawat Poli | Upgrade | **Layout Clinical Workbench (Tanpa 4 KPI Card + Strip 5-Tahap):** Daftar tunggu kiri + form tanda vital & alergi tengah + barometer skor NEWS2 kanan. |
| `W11` | Rekam Medis & Konsultasi Dokter | Dokter | Upgrade | **Layout 3-Pane EHR + Strip 5-Tahap:** Kiri profil pasien, riwayat lintas poli, alergi & tanda vital; Tengah SOAP, ICD-10, Order Lab/Radiologi, Surat Medis & Admisi Ranap; Kanan E-Resep Multi-Obat & status klarifikasi apotek. |
| `W18` | **Modul Pemeriksaan Spesialistik & Rujukan Internal** | Dokter Spesialis | **BARU** | Menampilkan varian form dinamis sesuai poli dokter: **Odontogram Peta 32 Gigi (Poli Gigi)**, switcher template **ANC Kehamilan (OBGYN)**, **Kalkulator Dosis `mg/kgBB` (Anak)**, **Visus (Mata)**, serta modal **Rujuk Internal ke Poli Lain**. |
| `W15` | **CDSS 422, Revisi Resep & Break-Glass** | Dokter | **BARU** | Tampilan 3 alur keselamatan klinis: (1) Peringatan blokir alergi & interaksi obat (`ACTIVE_THERAPY` DDI HTTP `422`) beserta alasan *override* klinis, (2) Revisi resep v1 ke v2 atas catatan Apoteker, (3) Formulir **Akses Darurat (*Break-Glass*)** wajib isi alasan medis. |
| `W22` | **Laboratorium (LIS), Radiologi & `+ Order Penunjang`** | Dokter & Penunjang Medis | **BARU** | **Layout Split Diagnostik:** Daftar sampel Lab & jadwal alat Radiologi (MRI 3T, CT-Scan 128 Slice, USG 4D, X-Ray, EKG), modal **`+ Order Penunjang`**, input hasil dengan penanda **Nilai Kritis**, serta editor laporan ekspertise radiologi. |
| `W3` | Antrean Telaah Resep Farmasi & PIN Apoteker | Apoteker | Upgrade | **Layout Split Verifikasi + PIN 6-Digit:** Filter asal resep (**Rawat Jalan · IGD · Rawat Inap UDD**), kotak PIN Apoteker 6-digit di posisi atas, lembar telaah 7 Benar, cek batch FEFO, tombol `Setujui & Racik` atau `Minta Klarifikasi Dokter`. |
| `W4` | Penyerahan Obat FEFO, E-Etiket & Pengantaran | Apoteker | Upgrade | Rincian pemotongan lot tertua (FEFO), **Pratinjau Stiker E-Etiket RS asli**, opsi serahkan di loket atau kirim via **Antar Obat ke Rumah**. |
| `W5` | Inventori Obat Multi-Batch & Penerimaan | Apoteker | Upgrade | **Layout Rak Farmasi Bersih (Nol Jargon JMeter):** Filter status (Aman / Menipis / Mendekati Kedaluwarsa), tabel multi-batch lengkap nomor lot & tanggal kedaluwarsa, panel terima barang baru (*Restock*). |
| `W16` | **Retur Obat & Penyesuaian Tagihan** | Apoteker | **BARU** | Pilih item & jumlah obat diretur (pasien batal tebus sebagian/penuh), alasan retur, pratinjau pengembalian stok ke batch asal, dan pembaruan tagihan kasir otomatis. |
| `W26` | **Modal Keamanan Akun & Cabut Sesi JWT** | Semua Peran | **BARU** | Pengelolaan kata sandi, PIN klinis 6-digit, serta tombol pencabutan seluruh sesi JWT aktif lintas perangkat. |
| `W6` | Daftar Tagihan Terpadu & Verifikasi Penjamin | Kasir / Resepsionis | Upgrade | Tagihan tergabung lintas layanan (Poli, IGD, Rawat Inap, Operasi, Lab/Radiologi, MCU, Farmasi) dengan filter status dan penjamin (BPJS SEP / Asuransi Swasta / Mandiri). |
| `W8` | Kasir POS Pembayaran & Kuitansi Resmi | Kasir / Resepsionis | Upgrade | **Layout POS + Kuitansi Kertas Vertikal:** Perhitungan porsi penjamin vs bayar mandiri, pilihan metode bayar (Tunai/QRIS/Kartu Debit-Kredit), hitung kembalian, dan pratinjau kuitansi resmi siap cetak. |
| `W12` | Manajemen Pengguna & Hak Akses | Admin SIMRS | Upgrade | Direktori staf seluruh unit & peran, filter departemen, status aktif/nonaktif, modal tambah akun staf baru & reset kata sandi. |
| `W17` | **Penjadwalan Dokter 12 Poli, Kuota & Pengganti** | Admin SIMRS | **BARU** | **Matriks Kalender Mingguan (Senin–Sabtu)** dengan filter 12 poliklinik, atur sesi Pagi/Siang/Sore, batas kuota pasien, persetujuan cuti, dan penunjukan dokter pengganti. |
| `W7` | Monitoring Sistem, Audit SHA-256 & Uji Beban | Admin SIMRS | Upgrade | **Satu-satunya layar teknis IT:** Verifikasi integritas log audit SHA-256 (termasuk catatan *Break-Glass*), status layanan, serta grafik hasil uji beban nyata JMeter (`865,19 RPS`, `p95 83 ms`, `51.922 permintaan`, `0% error`, `10x200 / 40x409`). |
| `W23` | **Portal Web Pasien (Beranda, QR & Layanan Tersemat)** | Pasien | **BARU** | Kartu anggota QR Burgundy, pelacak 5-tahap, profil anggota keluarga aktif, dan daftar layanan poliklinik tersemat lintas perangkat. |
| `W24` | **Riwayat Medis Pasien Web (Apple Health PHR)** | Pasien | **BARU** | Grafik tren vital & hasil lab interaktif dengan rentang normal, jadwal minum obat harian, kalender kontrol dokter, serta ekspor PDF ringkas. |

### C. Halaman 1: Design System V03, Komponen & Prototype Mode
- **35 Variabel Token Lokal** (`Fons Vitae Tokens`, mode `Clinical Light`): 24 token warna *Warm Alabaster `#F5F2F1`*, `#FFFFFF`, garis hairline `#E7E0E2`, aksen Burgundy `#6B0F22`, Champagne Gold `#D4A553`, serta 11 token spacing & radius ber-`codeSyntax WEB`.
- **10 Text Styles** (*Cinzel*, *EB Garamond Italic*, *Plus Jakarta Sans*, *JetBrains Mono*) dan **3 Effect Styles** (`Elevation/Soft Bento`, `Elevation/Glass`, `Elevation/FocusRing`).
- **18 Komponen Ikon Vektor (`Icon/*`)** dan **9 Komponen/Variant Sets Asli**: `Button` (4 varian), `StatusBadge` (5 tone), `Chrome/iPhoneStatusBar`, `Chrome/iPhoneHomeIndicator`, `Pattern/Workflow5Stage`, `Artifact/E-Etiket RS`, `Artifact/Kuitansi Resmi RS`, `Artifact/InpatientBed`, dan `Artifact/OdontogramRow`.
- **25 Alur Interaksi Prototype Mode** (`11` alur Mobile + `14` alur Web) lengkap dengan *starting point* di `M1` dan `W1`.

---

## 5. Aturan Perombakan Total Copywriting (3 Register Bahasa)

1. **Nol Em Dash (`U+2014`) & Nol ALL-CAPS Berteriak:** Pakai pemisah titik tengah (`·`) atau titik dua (`:`), gunakan *Sentence case* yang tenang dan elegan.
2. **Register 1 · Pasien (Mobile):** Hangat, mudah dipahami awam & lansia, jujur, dan kronologi ceritanya konsisten.
3. **Register 2 · Staf Klinis & Manajemen (Web `W1`–`W6`, `W8`–`W22`):** Bahasa rumah sakit Indonesia profesional. **Bebas 100% dari jargon developer** (`HTTP 403/409`, `50 Thread`, `SSE`, `RBAC`, `ABAC`, `Information Hiding`, `BOOKED -> CHECKED_IN`, `Read-Only`).
4. **Register 3 · Admin IT (`W7` saja):** Memuat istilah keamanan/audit dan metrik pengukuran nyata JMeter.

### Contoh Perubahan Nyata (Before -> After)

| Layar | Copy Lama (Saat Ini) | Copy Baru (Target High-End) |
| :--- | :--- | :--- |
| `M2` Header | Badge `PASIEN` di kanan atas | *(Dihapus; cukup `Selamat pagi, Ahmad Fauzan`)* |
| `M2` Vital | `Agak hangat · SpO2 98%` | `Demam ringan · Kadar oksigen normal (98%)` |
| `M2` Kronologi | Hero `Giliran ± 10 Menit Lagi` + Kartu `Obat Siap Diambil` | Hero `Giliran periksa sekitar 10 menit lagi` + Kartu `Hasil cek awal perawat sudah diterima dr. Hendra` |
| `M3` Penjamin | `Anda Berobat Menggunakan Apa?` / `BPJS (Gratis)` | `Jaminan biaya` / `BPJS Kesehatan` · `Bayar mandiri` · `Asuransi swasta` |
| `M6` Obat | `OBAT SIAP DIAMBIL · LOKET 2` + `2 dari 3 Jadwal Sudah Diminum` | `Resep aktif · 2 dari 3 jadwal hari ini selesai` |
| `W2` Footer | `Alur Kunjungan Aktif: BOOKED -> CHECKED_IN... · SSE Aktif` | *(Dihapus; ganti indikator halus di header: `Layar TV ruang tunggu tersinkron`)* |
| `W5` Panel Kanan | `Verifikasi Uji Konkurensi 50 Thread` / `40x HTTP 409 Conflict` | `Batch mendekati kedaluwarsa (< 90 hari)` & `Penerimaan stok gudang` |
| `W9` Kartu | `Privasi Akses Direktur: READ-ONLY` / `SOAP Diblokir (HTTP 403)` | `Ringkasan mutu layanan & keterisian kamar (Data agregat RS)` |
| Sidebar Semua Web | `SIMRS Online · 99,98% · Permenkes 24/2022` | `Shift Pagi · 07.00 - 14.00 WIB` + nama unit aktif |

---

## 6. Peta Realisasi Menyeluruh (Backend + Web Portal + Figma + Dokumen)

Agar tidak berhenti di gambar saja dan benar-benar **terealisasi penuh di sistem**, eksekusi dibagi menjadi 4 tahap berurutan setelah persetujuanmu:

1. **Tahap 1 · Realisasi Backend PoC & Live Web Portal (`04_PoC_Backend` + `03_UI_UX/web_demo`):**
   - Perluas data master menjadi **12 Poliklinik + Multi-Dokter + Jadwal Mingguan Shift Pagi/Sore** lengkap dengan status praktik live, dokter pengganti saat cuti, serta pencarian keluhan ke poliklinik.
   - Tambahkan modul & endpoint ringan (tetap 0 dependensi eksternal, `npm test` tetap 100% hijau) untuk: **IGD 24 Jam (Triase Zona Warna)**, **Rawat Inap (*Bed Board* VVIP–ICU & Admisi)**, **Kamar Operasi (Jadwal IBS & Checklist WHO)**, **Penunjang Lab & Radiologi (Input Hasil & Nilai Kritis)**, **MCU/Telemedisin**, **Rujukan Internal Antar-Poli**, serta **Penjadwalan & Cuti Dokter**.
   - Perbarui tampilan Live Web Portal agar seluruh layanan modern tersebut dapat diuji langsung dan bebas jargon akademik di layar kerja klinis.
2. **Tahap 2 · Redesign Total Figma Page 3 (Design System & UI States) + Page 1 (21 Layar Mobile `M1–M21`):**
   - Bangun ulang Mobile dengan gaya *High-End Warm Clinical Heritage*, navigasi 4 tab super bersih, alur 3 ketuk cek dokter -> reservasi, copywriting baru, dan verifikasi visual lewat screenshot.
3. **Tahap 3 · Redesign Total Figma Page 2 (22 Layar Web `W1–W22`) + Prototype Mode:**
   - Bangun ulang seluruh layar Web dengan komposisi unik per departemen (termasuk IGD, Bed Board Rawat Inap, Kamar Operasi, Lab/Radiologi, Odontogram Spesialis, Jadwal Dokter 12 Poli, Layar TV), lalu sambungkan interaksi klik Prototype Mode dan verifikasi visual lewat screenshot.
4. **Tahap 4 · Sinkronisasi Dokumen Akhir ADPL:**
   - Perbarui SRS, Dokumen Arsitektur, Panduan Figma, dan Paper IEEE agar seluruh 8 pilar layanan RS *high-end* dan 48 layar UI Figma (`21 Mobile + 26 Desktop Web + 1 Tablet 820px`) tercatat konsisten.
