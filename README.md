# Uang Tracker

Aplikasi pencatatan pemasukan dan pengeluaran. Next.js (App Router), Tailwind CSS v4, dan MySQL.

## Fitur

- **Login dan daftar** dengan email dan password (NextAuth v5, sesi JWT). Halaman utama dilindungi middleware.
- **Data per pengguna:** setiap akun hanya melihat dan mengubah transaksinya sendiri.
- **Beranda:** total saldo, kartu ringkasan bulan ini, aksi cepat, dan 5 transaksi terbaru
- **Riwayat:** transaksi bulan terpilih dengan pencarian (catatan atau kategori), filter Semua / Masuk / Keluar, dan ekspor CSV
- **Analitik:** total pengeluaran dan persentase per kategori dalam bentuk gelembung
- **Anggaran bulanan:** batas per kategori pengeluaran dengan progress bar, dan peringatan saat melebihi batas
- **CRUD transaksi:** tambah, lihat, ubah, dan hapus lewat sheet dari bawah
- Navigasi bulan sebelumnya dan berikutnya
- Deep link tab: `/?tab=activity` dan `/?tab=analytics`

Tampilan memakai tema biru navy dengan kartu kaca.

## Persiapan

1. Pastikan MySQL 8 (atau MariaDB 10.6+) sudah berjalan.
2. Salin konfigurasi, isi password MySQL, dan isi `AUTH_SECRET`:
   ```bash
   cp .env.example .env.local
   npx auth secret   # atau: openssl rand -base64 32
   ```
3. Install dependensi dan buat database beserta tabel (aman dijalankan ulang):
   ```bash
   npm install
   npm run db:init
   ```
   Kalau database sudah ada dari versi sebelumnya, perintah ini menambahkan kolom `user_id`. Transaksi lama tidak punya pemilik, jadi tidak tampil di akun mana pun.
4. Jalankan aplikasi:
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000

## API

| Method | Endpoint | Keterangan |
| ------ | -------- | ---------- |
| GET | `/api/transactions?month=YYYY-MM&q=kata` | Daftar transaksi (dengan pencarian) dan ringkasan |
| POST | `/api/transactions` | Tambah transaksi. Body: `{ type, amount, category, note, date }` |
| PUT | `/api/transactions/:id` | Ubah transaksi |
| DELETE | `/api/transactions/:id` | Hapus transaksi |
| GET | `/api/transactions/export?month=YYYY-MM` | Unduh CSV |
| GET | `/api/budgets?month=YYYY-MM` | Anggaran dan total pengeluaran per kategori |
| PUT | `/api/budgets` | Atur batas. Body: `{ category, limit }`, limit 0 menghapus batas |
| POST | `/api/register` | Daftar akun. Body: `{ name, email, password }` |

Semua endpoint kecuali `/api/register` dan `/api/auth/*` membutuhkan login dan membalas 401 jika belum login.

## Struktur

- `app/page.tsx`: halaman utama
- `app/api/transactions/`: route handler untuk MySQL
- `lib/db.ts`: connection pool mysql2
- `lib/store.ts`: tipe data, kategori, dan format tanggal serta rupiah
- `db/schema.sql`: definisi database dan tabel
- `scripts/init-db.mjs`: menjalankan `schema.sql`

## Catatan

Belum ada verifikasi email, reset password, atau pembatasan percobaan login. Untuk dipakai di jaringan publik, tambahkan HTTPS, rate limit pada login, dan pastikan `AUTH_SECRET` dirahasiakan.

## Kredit

Ilustrasi di halaman login (`public/login-illustration.svg`) berasal dari [unDraw](https://undraw.co) (MIT, Evo Mark Ltd), dengan warna yang disesuaikan dengan tema aplikasi.
