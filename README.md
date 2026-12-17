# Proyek Akhir PjBL ADPL (24TIF301): SIMRS E-Prescription (Opsi B, Skema 2)

Repositori ini berisi paket final tugas akhir **Analisis dan Desain Perangkat Lunak (ADPL)**, Program Studi Teknik Informatika, **UNISNU Jepara** untuk studi kasus **Opsi B: SIMRS Multi-Platform & Modul E-Prescription Obat, Fons Vitae Foundation (*In Vita, Spes.*)** menggunakan **Skema 2 (Model-Centric + Minimal Backend PoC + Stress Test)**.

- **Dosen Pengampu:** Bapak Teguh Tamrin, S.Kom., M.Kom.
- **Kelompok 4:** Thalia Alfi Wahab (`251240001658`, narator Single VO), Muhammad Alwi Nidzam (`251240001589`), Muhammad Azidun Naim (`251240001639`), dan Ahmad Alina Jagad (`251240001610`).
- **Brief Asli:** [projec akhir ansi.docx](projec%20akhir%20ansi.docx) *(tidak diubah)*.

---

## Ringkasan Pengumpulan (LMS vs GitHub vs Lokal)

| Tujuan | File / Folder | Keterangan |
| :--- | :--- | :--- |
| **Wajib Upload LMS (UAS)** | Link YouTube + [Paper_IEEE_Fons_Vitae_Foundation.pdf](06_Paper_IEEE_dan_Video/Paper_IEEE_Fons_Vitae_Foundation.pdf) + [Paper_IEEE_Fons_Vitae_Foundation.docx](06_Paper_IEEE_dan_Video/Paper_IEEE_Fons_Vitae_Foundation.docx) | Paper IEEE 2 kolom, **6 halaman**, `TABEL I-VIII` |
| **Panduan Dubbing VO (Thalia)** | [Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf](06_Paper_IEEE_dan_Video/Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf) + [SCRIPT_VIDEO_YOUTUBE.md](06_Paper_IEEE_dan_Video/SCRIPT_VIDEO_YOUTUBE.md) + [VIDEO_MOODBOARD_STORYBOARD.html](06_Paper_IEEE_dan_Video/VIDEO_MOODBOARD_STORYBOARD.html) | Single VO `13:30` (12 scene, 24 thumbnail, `2.090` kata) |
| **Footage Video Bisu (Lokal Saja)** | `06_Paper_IEEE_dan_Video/video_footage_single_vo/` | 12 klip `.webm` + file gabungan `104,21 MB` (diabaikan `.gitignore` karena > `100 MB`) |
| **Draf Lama (Aman Dihapus)** | `_arsip/` | Berisi 3 PDF video lama, 63 screenshot awal, dan log audit internal (diabaikan `.gitignore`) |

---

## Struktur Folder Final & Kelengkapan Rubrik (100%)

| Folder / File | Isi Deliverable | Bobot Rubrik |
| :--- | :--- | :---: |
| [SRS_SIMRS_Fons_Vitae_Foundation.docx](01_SRS/SRS_SIMRS_Fons_Vitae_Foundation.docx)<br>[use_case_diagram.drawio](01_SRS/use_case_diagram.drawio) | Dokumen **SRS IEEE 29148 `v1.1`** (7 peran RBAC+ABAC, `FR-01..03`, `UC-04` + retur `A3`, `NFR-01..05`, **RTM** 8 baris) & sumber diagram [Draw.io](https://app.diagrams.net) | **20%** |
| [Dokumen_Arsitektur_Fons_Vitae_Foundation.docx](02_Arsitektur/Dokumen_Arsitektur_Fons_Vitae_Foundation.docx)<br>[Arsitektur_IEEE42010_Parnas.md](02_Arsitektur/Arsitektur_IEEE42010_Parnas.md)<br>`02_Arsitektur/*.drawio` & `diagrams/` | Dokumen **ISO/IEC/IEEE 42010**, **3 Pilar David Parnas**, kontrak *Provided/Required Interfaces*, topologi `5.000 concurrent users`, serta gambar PNG HD | **25%** |
| [PANDUAN_FIGMA_MULTIPLATFORM.md](03_UI_UX/PANDUAN_FIGMA_MULTIPLATFORM.md)<br>[AUDIT_ESTETIKA_DAN_LAYOUT_UI.md](03_UI_UX/AUDIT_ESTETIKA_DAN_LAYOUT_UI.md)<br>[RENCANA_PENGEMBANGAN_UI_COPYWRITING.md](03_UI_UX/RENCANA_PENGEMBANGAN_UI_COPYWRITING.md)<br>`03_UI_UX/web_demo/`, `brand_assets/`, `screenshots/` | [Figma 88 Layar UI + Design System V03](https://www.figma.com/design/BNoBUkchM5PPx2Num1Hj2G) (3 halaman: `Design System V03`, `40 Mobile 390x844`, `48 Desktop 1440x900 + Tablet 820px`) & Web Portal live ES Modules (`modules/`, 7 peran, bilingual `ID/EN`, `IGD 24 Jam · 119`, 12 poliklinik, Profil Keluarga, NEWS2, Odontogram 32 gigi FDI, Checklist IBS WHO, CDSS `422`, QRIS 15 menit, tiket & logo tanpa border) | **20%** *(bersama PoC)* |
| `04_PoC_Backend/` | Backend **Node.js v24 stdlib** (`0` dependensi eksternal, modular `src/routes/` 5 rute) dengan pola **Facade**, **Repository**, **Observer**, `AsyncMutex` + lock per-resep & coalescing `Idempotency-Key`, `this.#usableQty` FEFO, CDSS alergi/duplikat/pediatrik & DDI lintas resep aktif, stateless JWT (`HS256` + `jti` logout revocation + tiket SSE 30 detik sekali pakai + lockout PIN 5x + anti-IDOR keluarga), header `CSP`, order penunjang LIS/RIS, & **14/14 PASS** uji integrasi | **20%** *(bersama UI/UX)* |
| `05_Stress_Test/`<br>[AUDIT_KINERJA_DAN_KODE.md](05_Stress_Test/AUDIT_KINERJA_DAN_KODE.md)<br>[results_summary.json](05_Stress_Test/results_summary.json) | Skrip **Apache JMeter 5.6.3** (`simrs_stress_test.jmx`, `simrs_concurrency_test.jmx`, `run_jmeter_tests.ps1`), Smoke `950,87 RPS` (`4.645` samples, `p95 = 4,00 ms`), Stress **`897,29 RPS`** (`p95 = 74,00 ms`, `p99 = 83,00 ms`, `17.822` samples, `0,00%` error), & Concurrency (`10 OK / 40 409`, stok akhir `0`) | **15%** |
| [Paper_IEEE_Fons_Vitae_Foundation.docx](06_Paper_IEEE_dan_Video/Paper_IEEE_Fons_Vitae_Foundation.docx)<br>[Paper_IEEE_Fons_Vitae_Foundation.pdf](06_Paper_IEEE_dan_Video/Paper_IEEE_Fons_Vitae_Foundation.pdf)<br>[SCRIPT_VIDEO_YOUTUBE.md](06_Paper_IEEE_dan_Video/SCRIPT_VIDEO_YOUTUBE.md)<br>[Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf](06_Paper_IEEE_dan_Video/Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf)<br>[VIDEO_MOODBOARD_STORYBOARD.html](06_Paper_IEEE_dan_Video/VIDEO_MOODBOARD_STORYBOARD.html) | Paper IEEE 2 kolom final (**6 halaman**, `TABEL I-VIII`), panduan + storyboard detail Single VO khusus **Thalia Alfi Wahab** (`21 halaman A4`), teleprompter interaktif, & footage `.webm` lokal di `video_footage_single_vo/` | **20%** |

---

## Cara Menjalankan di Laptop

### 1. Uji Integrasi Backend (`14/14 PASS`)
```powershell
cd "c:\TUGAS AKHIR PAK GUH\04_PoC_Backend"
npm test
```

### 2. Server Demo Web App (http://127.0.0.1:3000)
```powershell
cd "c:\TUGAS AKHIR PAK GUH\04_PoC_Backend"
npm run dev
```

### 3. Stress Test & Concurrency Apache JMeter 5.6.3
Hentikan server demo di port `3000` (`Ctrl + C`) terlebih dahulu, lalu jalankan:
```powershell
powershell -ExecutionPolicy Bypass -File "c:\TUGAS AKHIR PAK GUH\05_Stress_Test\run_jmeter_tests.ps1"
```
Buka laporan HTML hasil uji di browser:
- Smoke Test: [05_Stress_Test/results_smoke/report/index.html](05_Stress_Test/results_smoke/report/index.html)
- Stress Test: [05_Stress_Test/results_stress/report/index.html](05_Stress_Test/results_stress/report/index.html)
- Concurrency Test: [05_Stress_Test/results_concurrency/report/index.html](05_Stress_Test/results_concurrency/report/index.html)

---

## Ketentuan Upload Video YouTube
- **Judul Wajib:** `[PjBL ADPL UNISNU] Kelompok 4 - Redesain Arsitektur SIMRS Fons Vitae Foundation`
- **Durasi:** `10 - 15 menit` (target panduan Single VO Thalia: **`13:30`**)
- **Visibilitas:** **Public** atau **Unlisted** (jangan *Private*)
- **Langkah Final:** Isi VO mengikuti [Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf](06_Paper_IEEE_dan_Video/Panduan_Single_VO_Detail_Thalia_Kelompok_4.pdf), upload ke YouTube, lalu kumpulkan **link URL YouTube** bersama **`Paper_IEEE_Fons_Vitae_Foundation.pdf`** dan **`.docx`** ke LMS.
