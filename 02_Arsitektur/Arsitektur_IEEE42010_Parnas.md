# Desain Arsitektur IEEE 42010 & Modularitas David Parnas
**Studi Kasus (Opsi B):** SIMRS Multi-Platform & Modul E-Prescription Obat · **Fons Vitae Foundation**  
**Mata Kuliah:** Analisis dan Desain Perangkat Lunak (ADPL / 24TIF301) · UNISNU Jepara  

---

## 1. Deskripsi Arsitektur Berstandar ISO/IEC/IEEE 42010

Standar **IEEE 42010** memisahkan deskripsi arsitektur menjadi identifikasi *Stakeholders*, *Concerns*, dan *Architecture Views* agar rancangan dapat diaudit secara objektif.

### 1.1 Stakeholders & Concerns
| Stakeholder | Peran dalam RS | Architectural Concerns Utama |
| :--- | :--- | :--- |
| **Dokter & Pasien** | Pengguna Mobile App | Pembuatan E-Prescription cepat (`latency <= 1.5s`) dan pemantauan status antrean real-time. |
| **Apoteker** | Pengguna Web Farmasi | Validasi resep & *dispensing* akurat tanpa *over-dispensing* saat jam sibuk (5.000 users). |
| **Petugas Billing / Kasir** | Pengguna Web Keuangan | Tagihan obat terbit otomatis dan tidak error saat struktur tabel stok diperbarui. |
| **Tim IT / DevOps RS** | Pengelola Infrastruktur | Kemudahan *maintenance* antarmodul (*low coupling*), keamanan akses (OAuth2/JWT), dan skalabilitas horizontal. |

### 1.2 Architecture Viewpoints
1. **Context / Use Case Viewpoint** ([use_case.png](diagrams/use_case.png) | [use_case_diagram.drawio](../01_SRS/use_case_diagram.drawio))  
   Menjelaskan batas sistem (*system boundary*) dan interaksi 4 aktor terhadap 6 *use case* inti (`UC-01` s.d. `UC-06`).
2. **Logical / Component Viewpoint** ([component_parnas.png](diagrams/component_parnas.png) | [component_diagram_parnas.drawio](component_diagram_parnas.drawio))  
   Mengurai sistem menjadi 4 komponen independen dengan kontrak *Provided/Required Interfaces* dan isolasi basis data per modul.
3. **Deployment Viewpoint** ([deployment_ieee42010.png](diagrams/deployment_ieee42010.png) | [deployment_diagram.drawio](deployment_diagram.drawio))  
   Menjelaskan topologi fisik untuk menangani beban puncak **5.000 concurrent users** melalui *Load Balancer*, *API Gateway (JWT)*, *Redis Cache*, dan pemisahan node *service*.

---

## 2. Penerapan 3 Pilar Modularitas David Parnas

David Parnas (1972) menekankan bahwa dekomposisi modul harus didasarkan pada **keputusan desain yang kemungkinan besar berubah**, bukan sekadar urutan langkah *flowchart*.

| Pilar Parnas | Masalah Eksisting Opsi B | Penerapan pada Desain Baru | Bukti pada Kode PoC |
| :--- | :--- | :--- | :--- |
| **1. Information Hiding** | Modul lain membaca langsung kolom DB stok obat (`SELECT ... FROM stok`), sehingga perubahan nama kolom merusak sistem lain. | Struktur internal stok (`#stockStore`, `internal_batch_sku`, `qty_available`) **disembunyikan total** di dalam `InventoryRepository`. Pihak luar hanya menerima DTO ringkas atau status transaksi. | `InventoryRepository.js` memakai *private field* JS (`#stockStore`) dan *read-only DTO projection*. |
| **2. High Cohesion** | Satu modul monolitik mengurus autentikasi, resep, potong stok, dan billing sekaligus. | Setiap komponen memegang tepat satu tanggung jawab domain: `Auth` (JWT), `Prescription` (resep & idempotensi), `Inventory` (stok & lock), dan `Billing` (tagihan). | Pemisahan direktori `middleware/`, `facades/`, `repositories/`, dan `observers/`. |
| **3. Low Coupling** | Perubahan skema `DB_Stok_Obat` memicu error pada modul *Billing*. | `Billing Service` **tidak mengimpor dan tidak memanggil** `Inventory Service` ataupun `DB_Stok_Obat`. Komunikasi dilakukan satu arah lewat event domain `PRESCRIPTION_DISPENSED`. | `BillingObserver.js` hanya berlangganan event dari `EventEmitter` tanpa referensi ke `InventoryRepository`. |

---

## 3. Kontrak Antarkomponen (Provided & Required Interfaces)

| Komponen | Provided Interfaces (Layanan yang Disediakan) | Required Interfaces (Ketergantungan) |
| :--- | :--- | :--- |
| **Auth Service** (`authJwt.js`) | `ITokenIssuer.issueToken()`<br>`ITokenVerifier.verifyToken()` | · *(Mandiri, stateless HMAC-SHA256 JWT)* |
| **Prescription Service** (`EPrescriptionFacade.js`) | `IPrescriptionAPI.createPrescription()`<br>`IPrescriptionAPI.dispensePrescription()` | `ITokenVerifier` (Auth)<br>`IInventoryLock.reserveAndDeduct()` (Inventory)<br>`IEventBus.emit("PRESCRIPTION_DISPENSED")` |
| **Inventory Service** (`InventoryRepository.js`) | `IInventoryLock.reserveAndDeduct(drugCode, qty)`<br>`IInventoryQuery.getPublicStock(drugCode)` | · *(Mengenkapsulasi `DB_Stok_Obat` + `AsyncMutex`)* |
| **Billing Service** (`BillingObserver.js`) | `IBillingQuery.listInvoices()` | `IEventSubscriber.on("PRESCRIPTION_DISPENSED")` |

---

## 4. Solusi Teknis Masalah Concurrency (*Over-Dispensing*) & Beban Puncak

1. **Anti-Crash 5.000 Users (`NFR-01` & `NFR-02`)**:
   * *Load Balancer* mendistribusikan koneksi HTTPS ke beberapa replika *stateless service* menggunakan *HTTP Keep-Alive*.
   * *API Gateway* memvalidasi JWT secara *stateless* (tanpa *query* DB setiap request) dan meneruskan hanya request valid.
   * *Redis Cache* menyimpan katalog obat untuk mengurangi beban baca ke `DB_Stok_Obat`.
2. **Anti Over-Dispensing (`NFR-04`)**:
   * **Per-Drug `AsyncMutex`**: Saat beberapa apoteker menekan tombol *Dispense* untuk obat yang sama di milidetik yang sama, antrean *mutex* memastikan operasi baca-cek-potong stok berjalan secara atomik satu per satu. Request yang datang setelah stok `0` otomatis mendapat `HTTP 409 Conflict` (`OUT_OF_STOCK`).
   * **Idempotency-Key**: Jika request yang sama terkirim ulang akibat gangguan jaringan, hasil sukses sebelumnya dikembalikan tanpa memotong stok kedua kalinya.

---

## 5. Panduan Langkah-demi-Langkah Penggambaran di StarUML (Untuk Presentasi/Video)
File `.drawio` dan `.png` sudah siap pakai di folder ini, serta versi laporan Word lengkapnya tersedia di `02_Arsitektur\Dokumen_Arsitektur_Fons_Vitae_Foundation.docx`. Jika kelompokmu ingin membukanya di **StarUML** (`https://staruml.io`) sesuai referensi tools modul:

### 5.1 Component Diagram di StarUML
1. Buka StarUML → klik kanan **Model** di *Model Explorer* → **Add Diagram** → **Component Diagram**.
2. Dari *Toolbox* (bagian **Components**), tarik 4 elemen `Component`: `Auth Service`, `Prescription Service`, `Inventory Service`, dan `Billing Service`.
3. Tambahkan elemen `Interface` (`ITokenVerifier`, `IInventoryLock`, `IBillingQuery`). Tarik panah **Interface Realization** (*lollipop* bulat) dari `Inventory Service` ke `IInventoryLock`, lalu tarik **Dependency/Usage** (*socket* setengah lingkaran) dari `Prescription Service` ke `IInventoryLock`.
4. Tambahkan elemen `Artifact` / database node untuk `DB_Resep`, `DB_Stok_Obat`, dan `DB_Billing`. Hubungkan `DB_Stok_Obat` **hanya** ke `Inventory Service` (*Information Hiding*), dan tambahkan catatan merah bahwa `Billing Service` dilarang mengakses `DB_Stok_Obat` secara langsung.

### 5.2 Deployment Diagram di StarUML
1. Klik kanan **Model** → **Add Diagram** → **Deployment Diagram**.
2. Dari *Toolbox* (**Deployment**), tarik elemen `Node` untuk: `Mobile Client`, `Web Client`, `Load Balancer`, `API Gateway`, `App Server (Prescription, Inventory, Billing)`, `Redis Cache`, dan `Isolated Databases`.
3. Hubungkan antar-node berurutan dengan **Communication Path** dan beri label protokol (`HTTPS/JSON`, `Keep-Alive`, `JWT`, `Async Event PRESCRIPTION_DISPENSED`).
4. Simpan proyek (`.mdj`) dan export gambar lewat **File → Export Diagram As → PNG**.
