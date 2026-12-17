# Laporan Audit Kinerja (Apache JMeter 5.6.3) & Audit Kualitas Kode
**Objek Uji:** PoC Backend SIMRS E-Prescription (`http://127.0.0.1:3000`)  
**Alat Uji:** Apache JMeter 5.6.3 (Non-GUI CLI) + Node.js v24.18.0 Test Runner  

---

## 1. Ringkasan Eksekusi & SLA Verdict

| Kriteria SLA (SRS NFR) | Target Wajib Modul | Hasil Pengukuran Aktual (7-Role RBAC + FEFO + CDSS + Audit SHA-256) | Status |
| :--- | :--- | :--- | :---: |
| **NFR-01: Throughput** | `>= 300 RPS` | **897,29 RPS** (Total gabungan, 50 threads, 20 detik · 2,99× SLA) | **PASS** |
| **NFR-02: Response Latency** | `<= 1.500 ms` (1,5 detik) | **Mean: 49,02 ms \| p95: 74,00 ms \| Max: 108,00 ms** | **PASS** |
| **Error Rate (Stress Test)** | `<= 1,0%` | **0,00%** (0 error dari 17.822 total samples dengan JWT terpisah Dokter & Apoteker) | **PASS** |
| **NFR-04: Concurrency Race** | `0% Over-Dispensing` | **10 x `200 OK`**, **40 x `409 Conflict`**, **Stok Akhir = 0**, **10 Invoices** | **PASS** |

---

## 2. Detail Hasil Apache JMeter 5.6.3

### 2.1 Phase 1 - Smoke Test (`3 threads`, `5 detik`)
* Total Samples: **4.645**
* Throughput: **950,87 RPS** (`p95 = 4,00 ms`)
* Error Rate: **0,00%**

### 2.2 Phase 2 - Stress Test (`50 threads`, `ramp-up 5 detik`, `durasi 20 detik`)
Sumber data terverifikasi: [statistics.json](results_stress/report/statistics.json) dan [HTML Dashboard](results_stress/report/index.html).

| Endpoint / Transaksi | Samples | Error % | Avg (ms) | p50 (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Max (ms) | Throughput (RPS) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `POST /api/prescriptions` *(JWT Dokter)* | 8.925 | 0,00% | 49,56 | 50,0 | 70,0 | 75,0 | 84,0 | 108,0 | 449,37 |
| `POST /api/prescriptions/:id/dispense` *(JWT Apoteker)* | 8.897 | 0,00% | 48,48 | 48,0 | 69,0 | 73,0 | 81,0 | 105,0 | 455,46 |
| **Total** | **17.822** | **0,00%** | **49,02** | **49,0** | **70,0** | **74,0** | **83,0** | **108,0** | **897,29** |

**Diagnosis Kinerja:**  
Distribusi latensi tetap konsisten dan aman jauh di bawah batas 1.500 ms (`p50 = 49 ms` hingga `p99 = 83 ms`) setelah arsitektur PoC v4 dimodularisasi ke `src/routes/` dengan dukungan 12 poliklinik, modul Rawat Inap/IGD, Odontogram FDI, Checklist IBS WHO, dan QRIS. Berdasarkan *Little's Law*, throughput `897,29 RPS` melampaui kebutuhan beban puncak 5.000 concurrent users (pada *think time* 15 detik = `333 RPS`) hingga setara ~53.800 active users (pada *think time* 60 detik), berkat koneksi HTTP Keep-Alive, autentikasi JWT *stateless*, serta event asinkron ke `BillingObserver`.

### 2.3 Phase 3 - Concurrency Anti Over-Dispensing (`50 threads serentak`, `SynchronizingTimer`)
Sumber data terverifikasi: [results_summary.json](results_summary.json) dan [HTML Dashboard Concurrency](results_concurrency/report/index.html).

* **Kondisi Awal**: Obat `DRUG-RACE-01` memiliki stok **10 unit**, simulasi I/O delay **`5 ms`** per transaksi, dan **50 thread Apoteker** menembak endpoint `/dispense` pada detik yang sama persis.
* **Hasil Aktual**:
  * `HTTP 200 OK` (Berhasil Dispense): **10 request**
  * `HTTP 409 Conflict` (Ditolak `OUT_OF_STOCK`): **40 request**
  * Stok akhir `DRUG-RACE-01`: **0 unit** (tidak pernah minus)
  * Tagihan `BillingObserver` terbentuk: **10 invoice** (konsisten 1:1 dengan transaksi sukses)

---

## 3. Audit Kualitas Kode & Keamanan Statis

| Aspek Audit | Temuan & Mekanisme pada PoC Backend | Status |
| :--- | :--- | :---: |
| **Autentikasi & Otorisasi (OWASP)** | HMAC-SHA256 JWT dengan `crypto.timingSafeEqual` untuk mencegah *timing attack*, tiket SSE 30 detik sekali pakai (`POST /api/events/ticket`), lockout PIN klinis 5x gagal (`429 TOO_MANY_PIN_ATTEMPTS`), proteksi anti-IDOR profil keluarga, serta RBAC per endpoint (`dokter` vs `apoteker` vs `billing`). | Aman |
| **Proteksi Payload & Header** | Pembatasan ukuran JSON body maksimal `128 KB` (`413 Payload Too Large`), validasi `qty` bilangan bulat positif, serta header `CSP`, `X-Content-Type-Options: nosniff`, dan `X-Frame-Options: DENY`. | Aman |
| **Zero Hardcoded Secret di Skrip Uji** | `.jmx` JMeter tidak menyimpan JWT; token diinjeksikan dinamis saat runtime melalui parameter `-JdoctorToken=...` dan `-JpharmacistToken=...`. | Aman |
| **Parnas Information Hiding & Modularisasi** | `server.js` dipecah menjadi composition root + 5 modul rute (`src/routes/`); `#stockStore` bersifat private (`#`) di `InventoryRepository`; `BillingObserver` tidak mengimpor `InventoryRepository`; DTO tidak membocorkan `internal_batch_sku` maupun `internalFixture` ke UI klinis. | Terbukti (`14/14` Unit Test) |
| **Dependensi Eksternal** | Menggunakan 100% modul bawaan Node.js v24 (`node:http`, `node:crypto`, `node:events`, `node:test`) sehingga nol risiko celah keamanan *third-party package*. | Bersih |
