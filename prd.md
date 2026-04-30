# PRD — Project Requirements Document

## 1. Overview
Aplikasi **iBooking** adalah platform penyewaan iPhone langsung (direct-to-consumer) yang dimiliki dan dioperasikan oleh satu entitas perusahaan. Platform ini mengadopsi gaya UX/UI serupa Booking.com dengan fokus utama pada kemudahan pencarian berbasis lokasi, tanggal, dan model perangkat. Masalah utama yang diselesaikan adalah ketidakpercayaan konsumen terhadap vendor rental kecil dan kesulitan mendapatkan unit premium dengan jaminan keamanan aset yang jelas.

Tujuan utama sistem ini adalah menyediakan layanan sewa iPhone yang **terpusat, transparan, dan aman**. Fitur kunci aplikasi ini mencakup mesin pencari inventaris real-time, sistem rating & review layanan, manajemen pembayaran terintegrasi, serta standar keamanan wajib berupa integrasi **Apple Find My Network via MDM** yang dikelola internally untuk melindungi aset perusahaan. Sistem dirancang untuk memastikan pengalaman pengguna yang seamless seperti booking hotel, namun dengan kontrol keamanan aset tingkat tinggi karena seluruh inventaris dimiliki langsung oleh platform.

## 2. Requirements
*   **Platform:** Aplikasi Web Responsif (Mobile-First) yang dioptimalkan untuk Pencarian Pelanggan dan Dashboard Admin Internal.
*   **Model Bisnis Direct Rental:** Seluruh inventaris iPhone adalah aset milik perusahaan iBooking. Tidak ada mitra vendor eksternal.
*   **Standar Keamanan Terpusat (MDM Internal):** 
    *   Seluruh unit iPhone wajib terintegrasi dengan MDM yang dikelola oleh tim keamanan iBooking.
    *   Profil MDM tidak dapat dihapus oleh pengguna akhir untuk mencegah *Factory Reset* tanpa izin.
*   **Kebijakan Akun Apple ID (User Policy):** 
    *   Pelanggan akhir diperbolehkan menggunakan **Apple ID pribadi** mereka pada unit yang disewa untuk kenyamanan pribadi.
    *   **Wajib:** Profil MDM harus terinstal aktif. Profil ini mencegah penghapusan akun iCloud atau reset pabrik selama masa sewa.
*   **Hak Akses Berjenjang (RBAC):** 
    *   *Super Admin (Owner):* Akses penuh ke seluruh data, konfigurasi harga, dan eskalasi sengketa.
    *   *Staff Operasional:* Validasi KTP pelanggan, manajemen serah terima unit, dan monitoring lokasi harian.
    *   *Staff Keamanan:* Akses khusus untuk fitur Remote Command (Lock/Wipe/Track) pada kondisi darurat.
    *   *Pelanggan:* Pencarian, booking, manajemen pesanan, dan pemberian review.
*   **Skalabilitas:** Arsitektur harus mendukung pertumbuhan inventaris dari ratusan unit menjadi ribuan unit tanpa degradasi performa pencarian.
*   **Verifikasi Identitas Manual:** 
    *   **Pelanggan:** Verifikasi KTP manual oleh Staff Operasional sebelum booking dikonfirmasi (tidak ada sistem deposit otomatis).
*   **Sistem Pembayaran Langsung:** 
    *   Pembayaran penuh dilakukan oleh pelanggan ke rekening perusahaan saat booking.
    *   Tidak ada sistem komisi atau payout karena tidak ada vendor pihak ketiga.
*   **UI/UX Style Booking.com:** Halaman depan didominasi oleh pencarian (Lokasi, Tanggal, Jumlah Unit), daftar hasil dengan filter canggih, dan halaman detail yang informatif.

## 3. Core Features
*   **Mesin Pencarian OTA (Booking.com Style):** 
    *   Input utama: Lokasi Pengiriman/Pengambilan, Tanggal Mulai & Selesai, Model iPhone.
    *   Filter Lanjutan: Model iPhone (13-15 Pro Max), Kapasitas Storage, Harga Harian, Rating Layanan, Ketersediaan Stok.
*   **Halaman Detail Produk & Layanan:** 
    *   Informasi unit (Foto, Spesifikasi, Kondisi Baterai, Grade Fisik).
    *   Kebijakan sewa perusahaan (Denda keterlambatan, Syarat & Ketentuan).
    *   Section Review & Rating dari pelanggan sebelumnya mengenai kondisi unit dan layanan.
*   **Sistem Booking & Checkout Terpusat:** 
    *   Pelanggan memilih unit, durasi, dan asuransi tambahan (jika ada).
    *   Keranjang belanja menyederhanakan proses checkout untuk satu transaksi penyewaan.
*   **Internal Admin Dashboard (Operasional):** 
    *   **Manajemen Inventaris:** Tambah/Edit/Hapus unit, update status ketersediaan (Available/Rented/Maintenance), set harga dinamis.
    *   **Manajemen Pesanan:** Terima/Tolak request booking, validasi KTP pelanggan, konfirmasi serah terima.
    *   **Keuangan Perusahaan:** Lihat pendapatan kotor, status pembayaran, dan laporan arus kas.
    *   **Keamanan Aset:** Akses fitur MDM (Lock/Wipe/Track) untuk seluruh unit milik perusahaan.
*   **Super Admin Dashboard (Owner):** 
    *   **Konfigurasi Sistem:** Atur persentase harga, kebijakan denda, dan hak akses staff.
    *   **Monitoring Platform:** Lihat total transaksi, GMV (Gross Merchandise Value), dan unit yang sedang disewa.
    *   **Audit Keamanan:** Monitor status MDM seluruh unit untuk memastikan kepatuhan keamanan.
*   **Sistem Rating & Review:** 
    *   Pelanggan bisa memberikan bintang (1-5) dan ulasan teks setelah sewa selesai.
    *   Review mempengaruhi peringkat unit/layanan di hasil pencarian.
*   **Live Tracking & Remote Command (MDM Integration):** 
    *   Visualisasi lokasi unit pada peta Dashboard Admin.
    *   Fitur Remote Lock, Play Sound, dan Wipe Data tersedia untuk Staff Keamanan melalui platform iBooking.
    *   Data lokasi ditarik via API MDM terpusat.
*   **Manajemen Keuangan & Escrow:** 
    *   Pembayaran pelanggan diproses langsung ke rekening perusahaan.
    *   Tidak ada penahanan dana pihak ketiga (escrow), namun status pembayaran memvalidasi keberlanjutan sewa.
*   **Notifikasi Cerdas:** 
    *   Pengingat pengembalian unit via WhatsApp/Email.
    *   Notifikasi ke Admin jika unit keluar dari zona aman (Geofencing).
    *   Notifikasi ke Pelanggan jika pembayaran gagal atau perlu verifikasi dokumen.

## 4. User Flow
### A. Super Admin & Staff Flow (Internal)
1.  **Manajemen Inventaris:** Staff menambahkan unit iPhone baru ke katalog, menetapkan harga harian, dan mengupload foto.
2.  **Integrasi MDM:** Staff mendaftarkan IMEI unit ke sistem MDM internal sebelum unit bisa dijadikan tersedia (Available).
3.  **Validasi Pelanggan:** Menerima notifikasi booking baru, mengecek unggahan KTP pelanggan, dan menyetujui pesanan.
4.  **Serah Terima:** Memastikan profil MDM terinstal saat unit diserahkan ke pelanggan (via kurir atau ambil sendiri).
5.  **Monitoring Sewa:** Melacak lokasi unit selama masa sewa melalui Dashboard Admin.
6.  **Penerimaan Unit:** Mengecek kondisi fisik saat kembali, menyelesaikan pesanan, dan memicu remote wipe jika perlu.
7.  **Audit Keamanan:** Memastikan seluruh unit aktif memiliki status MDM "Locked & Active".
8.  **Penanganan Darurat:** Jika unit terlambat kembali atau hilang, Staff Keamanan memicu Remote Lock melalui dashboard.

### B. Pelanggan Flow
1.  **Pencarian:** Masuk ke halaman depan, masukkan Lokasi dan Tanggal Sewa.
2.  **Browsing & Filter:** Melihat daftar unit tersedia, memfilter berdasarkan harga atau rating terbaik.
3.  **Detail & Review:** Membaca spesifikasi unit dan review dari penyewa sebelumnya.
4.  **Booking:** Memilih unit, durasi, dan mengisi data diri.
5.  **Upload Dokumen:** Mengunggah KTP/Passport untuk verifikasi oleh Admin.
6.  **Pembayaran:** Melakukan pembayaran sewa penuh ke Platform.
7.  **Menunggu Validasi:** Status booking "Pending" hingga Admin menyetujui dokumen.
8.  **Masa Sewa:** Menggunakan unit (Apple ID pribadi_ALLOWED, MDM Active).
9.  **Pengembalian & Review:** Mengembalikan unit, konfirmasi selesai, dan memberikan rating kepada Layanan iBooking.

## 5. Architecture
```mermaid
flowchart TD
    Client[Browser Pelanggan & Admin Internal]
    
    subgraph Cloud_Infrastructure
        LB[Load Balancer]
        SVR[Next.js Server - Single Entity]
        DB[(PostgreSQL - Central)]
        Storage[S3 Bucket - Encrypted Docs]
        Auth[Clerk / Better Auth - RBAC]
        Queue[Redis Queue - Email/Notif]
    end
    
    subgraph Payment_Ecosystem
        PG[Payment Gateway - Direct]
    end
    
    subgraph Security_Ecosystem
        MDM[MDM Provider API - Internal]
        FindMy[Apple Find My Network]
    end
    
    Client <--> LB
    LB <--> SVR
    SVR <--> DB
    SVR <--> Storage
    SVR <--> Auth
    SVR <--> Queue
    
    SVR <--> PG
    
    MDM <--> FindMy
    MDM -- "Webhook/API Location" --> SVR
    SVR -- "Trigger Command" --> MDM
```

## 6. Database Schema (Optimized for Single Entity)
*   **Users:** `id, email, password_hash, role (super_admin, staff_ops, staff_security, customer), created_at`.
*   **Customers:** `id, user_id, full_name, nik_ktp, ktp_img_url, is_verified (by staff), credit_score`.
*   **IPhones (Devices):** `id, model_name, imei, serial_number, storage_gb, battery_health, physical_grade, status (available/rented/service), price_per_day`.
    *   *Tracking:* `mdm_device_id, find_my_status, last_latitude, last_longitude, mdm_profile_locked`.
*   **Rentals:** `id, customer_id, device_id, start_date, end_date, total_cost, payment_status, is_overdue`.
*   **Reviews:** `id, rental_id, customer_id, rating (1-5), comment, response_from_admin, created_at`.
*   **LocationLogs:** `id, device_id, lat, lng, timestamp`. (Index: `device_id, timestamp`).
*   **CommandLogs:** `id, device_id, command_type, triggered_by (staff_id), timestamp, status`.
*   **Transactions:** `id, rental_id, amount, type (payment/refund), status, gateway_ref, created_at`.

## 7. Sequence Diagram (Booking & Security Flow)
```mermaid
sequenceDiagram
    participant C as Customer
    participant P as Platform (iBooking)
    participant A as Admin/Staff
    participant M as MDM System
    participant PG as Payment Gateway

    C->>P: Search iPhone (Location/Date)
    P->>P: Filter Available Units
    P-->>C: Display Results & Reviews
    C->>P: Select Unit & Submit Booking
    C->>P: Upload KTP & Pay (Direct)
    P->>PG: Process Payment
    P->>A: Notify New Booking Request
    A->>P: Verify KTP & Approve Booking
    P-->>C: Booking Confirmed
    
    Note over A,C: Serah Terima Unit & MDM Check
    A->>M: Ensure MDM Profile Active on Device
    
    loop During Rental Period
        M->>P: Push Location Data
        P->>A: Display Location on Admin Dashboard
    end
    
    alt Overdue / Lost
        A->>P: Request Remote Lock
        P->>M: Execute Lock Command
        M-->>A: Device Locked
    end
    
    C->>A: Return Device
    A->>P: Confirm Return & Condition
    C->>P: Submit Review & Rating
```

## 8. Tech Stack
*   **Framework:** **Next.js 14/15 (App Router)** - Mendukung rendering SSR untuk SEO katalog produk yang kuat.
*   **Database:** **PostgreSQL (Managed)** - Skema terpusat untuk manajemen inventaris tunggal.
*   **ORM:** **Drizzle ORM** - Ringan dan type-safe untuk menangani relasi antara Devices, Rentals, dan Users.
*   **Auth:** **Clerk** - Mendukung pemisahan role Super Admin, Staff, dan Customer dengan aman.
*   **File Storage:** **AWS S3** - Penyimpanan dokumen KYC (KTP Pelanggan) dengan enkripsi server-side.
*   **Payment Gateway:** **Midtrans / Xendit** - Mendukung pembayaran langsung dan validasi status transaksi.
*   **MDM Integration:** **Centralized MDM API** - Platform mengelola MDM secara internal untuk seluruh aset.
*   **Maps API:** **Mapbox GL JS** - Visualisasi lokasi unit dan pencarian berbasis peta untuk pelanggan.
*   **Search Engine:** **Meilisearch / Elasticsearch** - Untuk kecepatan pencarian unit berdasarkan filter kompleks.
*   **Real-time:** **Pusher** - Notifikasi real-time untuk status booking dan alert keamanan kepada Admin.

## 9. Keamanan & Kepatuhan (Compliance)
*   **Data Privacy:** Data KTP pelanggan dienkripsi dan hanya dapat diakses oleh Staff Operasional yang berwenang untuk verifikasi.
*   **MDM Enforcement:** Sistem secara otomatis menonaktifkan listing unit jika status MDM terdeteksi "Inactive" atau "Profile Removed" untuk mencegah fraud.
*   **Fraud Detection:** Algoritma mendeteksi pola booking mencurigakan (misal: satu pelanggan memesan banyak unit dalam waktu singkat) untuk ditandai sebagai risiko tinggi.
*   **Audit Trail:** Semua aksi kritis (Lock, Wipe, Approve, Refund) dicatat dalam log yang tidak dapat diubah untuk keperluan hukum.
*   **Physical Security:** Integrasi antara status digital (MDM) dengan kondisi fisik unit yang dilaporkan staff saat serah terima.

## 10. Roadmap Pengembangan
*   **Fase 1 (MVP):** Fitur pencarian dasar, Booking flow, Admin Dashboard dasar, Integrasi Payment Gateway, Verifikasi Manual KTP.
*   **Fase 2 (Security):** Integrasi penuh MDM Tracking, Remote Commands (Lock/Wipe/Sound), Geofencing alerts.
*   **Fase 3 (Growth):** Sistem Review & Rating, Dynamic Pricing (Seasonal), Program Loyalitas Pelanggan, Aplikasi Mobile Native.
*   **Fase 4 (Expansion):** Ekspansi kategori perangkat lain (MacBook, iPad), Integrasi asuransi perangkat Pihak Ketiga.