# LabPinjam — Sistem Informasi Inventaris & Peminjaman Alat Laboratorium Kampus

**Project UAS Pemrograman Web — Semester Ganjil 2026/2027**

LabPinjam adalah aplikasi berbasis web untuk mendata inventaris alat laboratorium kampus (seperti proyektor, kabel HDMI, osiloskop, multimeter, dan kit praktikum) serta mengelola proses peminjaman dan pengembalian alat secara terstruktur. Aplikasi dirancang dengan pemisahan antara antarmuka pengguna (HTML, CSS, JavaScript dengan Fetch API) dan RESTful API berbasis Laravel.

---

## 1. Latar Belakang

Pengelolaan inventaris dan peminjaman alat laboratorium secara manual menggunakan buku catatan atau berkas terpisah sering menimbulkan ketidaksesuaian stok, kesulitan memantau status peminjaman aktif, serta keterlambatan pengembalian yang tidak tercatat dengan baik. LabPinjam dibuat untuk menyediakan antarmuka terpusat agar mahasiswa dapat memeriksa ketersediaan alat sebelum meminjam dan admin laboratorium dapat memantau seluruh transaksi dengan lebih mudah.

---

## 2. Tujuan Aplikasi

1. Menyediakan katalog inventaris alat laboratorium dengan informasi stok dan kondisi yang jelas.
2. Mempermudah mahasiswa dalam mengajukan peminjaman satu atau beberapa alat dalam satu transaksi.
3. Membantu admin atau asisten laboratorium memproses persetujuan, penolakan, dan pengembalian alat.
4. Menyediakan antarmuka web responsif yang terhubung dengan RESTful API Laravel melalui format JSON yang konsisten.

---

## 3. Fitur Utama

- **Autentikasi Pengguna**: halaman Login dan Register mahasiswa dengan validasi form, toggle tampil/sembunyikan password, indikator loading, dan pengelolaan sesi berbasis Bearer Token.
- **Dashboard Informatif**: welcome banner, tombol aksi cepat, ringkasan statistik sesuai peran (`admin` / `mahasiswa`), serta daftar transaksi peminjaman terbaru.
- **Katalog & Inventaris Alat**: pencarian berdasarkan kode atau nama, filter kategori/laboratorium/kondisi/ketersediaan stok, indikator visual ketersediaan stok (*stock bar*), pagination, modal detail, dan operasi CRUD untuk admin.
- **Manajemen Kategori**: daftar kategori, pencarian, pagination, dan operasi CRUD untuk admin.
- **Manajemen Laboratorium**: daftar laboratorium beserta lokasi ruang, pencarian, pagination, dan operasi CRUD untuk admin.
- **Transaksi Peminjaman & Pengembalian**:
  - Form pengajuan multi-alat dinamis dengan tanggal pinjam, rencana kembali, dan keperluan.
  - Edit dan pembatalan pengajuan oleh peminjam saat berstatus `pending`.
  - Persetujuan, penolakan (dengan catatan alasan), dan pencatatan pengembalian (dengan kondisi tiap alat) oleh admin.
  - Filter berdasarkan status transaksi dan keterlambatan (*overdue*).
  - Bukti peminjaman berbasis QR Code (`api.qrserver.com`) dilengkapi fallback kode teks apabila layanan eksternal tidak dapat diakses.
- **Umpan Balik Antarmuka**: loading spinner, toast notifikasi sukses/gagal, pesan validasi per field (`HTTP 422`), empty state, dan modal konfirmasi yang mendukung tombol `Escape`.

---

## 4. Teknologi yang Digunakan

| Lapisan | Teknologi |
|---|---|
| Frontend | HTML5, CSS3 Modular, Vanilla JavaScript (ES6+) |
| Tipografi & Ikon | Google Fonts (*Plus Jakarta Sans*), inline SVG |
| Integrasi Data | Fetch API (RESTful JSON) + Mock Mode (`localStorage`) |
| API Eksternal | QR Server API (`api.qrserver.com`) dengan fallback |
| Framework Web / Shell | Laravel (Blade view sebagai shell aplikasi) |
| Arsitektur Backend | Laravel RESTful API, Sanctum, MySQL |
| Version Control | Git & GitHub |

---

## 5. Arsitektur Aplikasi

```text
Browser (HTML / CSS / JavaScript — Hash SPA)
        │
        │  Satu lapisan API Client (public/js/api.js)
        ├── USE_MOCK_MODE = true  ──► Simulasi data di localStorage (preview mandiri)
        └── USE_MOCK_MODE = false ──► Fetch API (JSON + Bearer Token)
                                           │
                                           ▼
                              Laravel RESTful API (/api/*)
                                           │
                                           ▼
                                    Database MySQL
```

Seluruh halaman (`dashboard`, `items`, `categories`, `laboratories`, `loans`) berkomunikasi hanya melalui `window.Api` pada `public/js/api.js`, sehingga tidak terdapat pemanggilan `fetch()` yang tersebar atau bertentangan antar modul.

---

## 6. Struktur Folder Frontend

```text
labpinjam/
├── routes/
│   └── web.php                     # Route shell mengembalikan view app.blade.php
├── resources/
│   └── views/
│       └── app.blade.php           # Struktur HTML utama, auth split-screen, sidebar, topbar, modal, toast
└── public/
    ├── css/
    │   ├── variables.css           # Design tokens (warna indigo-slate, tipografi, radius, shadow)
    │   ├── layout.css              # Layout autentikasi, sidebar, topbar, dashboard, responsif
    │   └── components.css          # Tombol, card, KPI, form, stock bar, badge, tabel, modal, toast, QR
    └── js/
        ├── api.js                  # API client terpusat (Fetch API & Mock Mode)
        ├── ui.js                   # Helper modal, toast, konfirmasi, validasi, loading, empty state, pagination
        ├── auth.js                 # Logika login, register, logout, toggle password, dan cek sesi
        ├── app.js                  # Hash router SPA dan navigasi mobile responsif
        └── pages/
            ├── dashboard.js        # Ringkasan statistik dan transaksi terbaru
            ├── items.js            # Katalog alat, pencarian, filter, pagination, CRUD
            ├── categories.js       # Pengelolaan kategori alat
            ├── laboratories.js     # Pengelolaan data laboratorium
            └── loans.js            # Transaksi peminjaman multi-alat, approval, pengembalian, QR Code
```

---

## 7. Pembagian Tanggung Jawab (4 Anggota)

| Anggota | Divisi | Tanggung Jawab |
|---|---|---|
| **Anggota 1** | Frontend Core & UI/UX | Struktur tampilan (`app.blade.php`), design system CSS (`variables.css`, `layout.css`, `components.css`), helper UI (`ui.js`), autentikasi UI (`auth.js`), routing SPA (`app.js`), dan halaman Dashboard (`dashboard.js`) |
| **Anggota 2** | Frontend Features & API Integration | API client & mock mode (`api.js`), halaman Katalog Alat (`items.js`), Kategori (`categories.js`), Laboratorium (`laboratories.js`), dan Transaksi Peminjaman (`loans.js`) |
| **Anggota 3** | Backend Database & Authentication | Desain database MySQL, migration, model Eloquent dan relasi, seeder, serta autentikasi dan otorisasi Laravel |
| **Anggota 4** | Backend RESTful API | Controller API, Form Request Validation, API Resource, routing `/api/*`, dan pengelolaan respons JSON |

---

## 8. Cara Menjalankan Aplikasi

1. Pastikan PHP dan Composer telah terpasang di komputer.
2. Masuk ke direktori project:
   ```bash
   cd labpinjam
   ```
3. Jalankan server pengembangan lokal:
   ```bash
   php artisan serve
   ```
4. Buka browser dan akses:
   ```text
   http://127.0.0.1:8000
   ```

---

## 9. Cara Menggunakan Mode Preview Frontend

Aplikasi menyediakan mode preview agar seluruh tampilan dan interaksi frontend dapat diuji secara mandiri menggunakan `localStorage` tanpa koneksi database.

- Konfigurasi berada di `public/js/api.js`:
  ```javascript
  const USE_MOCK_MODE = true;
  ```
- Seluruh operasi CRUD (alat, kategori, laboratorium, peminjaman, persetujuan, penolakan, pengembalian, pencarian, filter, dan pagination) aktif dan tersimpan di browser pada key `labpinjam_mock_db_v1`.
- Untuk mengembalikan data preview ke kondisi awal, hapus key `labpinjam_mock_db_v1` dan `labpinjam_token` melalui DevTools → Application → Local Storage.

---

## 10. Dokumentasi Kontrak RESTful API

Frontend mengacu pada kontrak endpoint berikut dengan prefix `/api`.

### Format Respons JSON

Respons sukses:
```json
{
  "success": true,
  "message": "Data berhasil ditampilkan",
  "data": {},
  "meta": {
    "current_page": 1,
    "last_page": 1,
    "per_page": 10,
    "total": 10
  }
}
```

Respons validasi gagal (`422`):
```json
{
  "success": false,
  "message": "Validasi gagal",
  "errors": {
    "name": ["Nama wajib diisi."]
  }
}
```

### Autentikasi & Dashboard
| Method | Endpoint | Keterangan |
|---|---|---|
| `POST` | `/api/auth/register` | Registrasi mahasiswa (`{ token, user }`) |
| `POST` | `/api/auth/login` | Login pengguna (`{ token, user }`) |
| `POST` | `/api/auth/logout` | Logout dan pencabutan token aktif |
| `GET` | `/api/auth/me` | Mengambil profil pengguna aktif |
| `GET` | `/api/dashboard` | Mengambil `{ role, summary, recent_loans }` |

### Kategori & Laboratorium
| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/categories` | Daftar kategori (`search`, `per_page`, `page`, `all`) |
| `POST` | `/api/categories` | Tambah kategori |
| `GET` | `/api/categories/{id}` | Detail kategori |
| `PUT` | `/api/categories/{id}` | Perbarui kategori |
| `DELETE` | `/api/categories/{id}` | Hapus kategori |
| `GET` | `/api/laboratories` | Daftar laboratorium (`search`, `per_page`, `page`, `all`) |
| `POST` | `/api/laboratories` | Tambah laboratorium |
| `GET` | `/api/laboratories/{id}` | Detail laboratorium |
| `PUT` | `/api/laboratories/{id}` | Perbarui laboratorium |
| `DELETE` | `/api/laboratories/{id}` | Hapus laboratorium |

### Inventaris Alat
| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/items` | Daftar alat (`search`, `category_id`, `laboratory_id`, `condition`, `available_only`, `per_page`, `page`, `all`) |
| `POST` | `/api/items` | Tambah alat baru |
| `GET` | `/api/items/{id}` | Detail alat |
| `PUT` | `/api/items/{id}` | Perbarui data dan stok alat |
| `DELETE` | `/api/items/{id}` | Hapus alat |

### Transaksi Peminjaman
| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/loans` | Daftar transaksi (`search`, `status`, `overdue`, `per_page`, `page`) |
| `POST` | `/api/loans` | Pengajuan peminjaman multi-alat (`items: [{ item_id, quantity }]`) |
| `GET` | `/api/loans/{id}` | Detail transaksi peminjaman |
| `PATCH` | `/api/loans/{id}` | Edit pengajuan berstatus `pending` |
| `PATCH` | `/api/loans/{id}/cancel` | Membatalkan pengajuan `pending` |
| `PATCH` | `/api/loans/{id}/approve` | Menyetujui pengajuan `pending` |
| `PATCH` | `/api/loans/{id}/reject` | Menolak pengajuan `pending` (`admin_note`) |
| `PATCH` | `/api/loans/{id}/return` | Mencatat pengembalian alat (`return_date`, `admin_note`, `items`) |
| `DELETE` | `/api/loans/{id}` | Menghapus transaksi non-aktif |

---

## 11. Informasi Konfigurasi Integrasi

Untuk beralih dari mode preview ke backend Laravel:

1. Pastikan endpoint backend mengikuti kontrak pada bagian 10 dan menggunakan autentikasi `Authorization: Bearer <token>`.
2. Ubah konfigurasi di `public/js/api.js`:
   ```javascript
   const USE_MOCK_MODE = false;
   ```
3. Sesuaikan `BASE_URL` apabila endpoint API berada pada alamat atau port berbeda dari aplikasi web (default: `'/api'`).
4. Bersihkan token dan data preview pada Local Storage browser sebelum login menggunakan akun database.

---

## 12. Akun Pengujian (Mode Preview)

| Peran | Email | Password |
|---|---|---|
| Admin / Asisten Lab | `admin@labpinjam.test` | `password` |
| Mahasiswa 1 | `budi@mahasiswa.test` | `password` |
| Mahasiswa 2 | `siti@mahasiswa.test` | `password` |

---

## 13. Dokumentasi Tambahan

- Setiap modul JavaScript frontend dilengkapi komentar pembuka tanggung jawab (`FRONTEND CORE` / `FRONTEND FEATURES`) untuk memudahkan navigasi kode.
- Titik integrasi dengan RESTful API ditandai dengan komentar `// BACKEND INTEGRATION:` pada file `auth.js`, `dashboard.js`, `api.js`, `items.js`, `categories.js`, `laboratories.js`, dan `loans.js`.
- Seluruh operasi tampilan terhadap data teks pengguna disanitasi menggunakan `UI.escapeHtml()` untuk mencegah masalah *Cross-Site Scripting* (XSS).
