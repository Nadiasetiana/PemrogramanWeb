# FlipPlay — Modul 5 (Backend Laravel)

Proyek ini merupakan kelanjutan langsung dari `FLIPPLAY-MODUL4`. Struktur tabel `users`, `media`, dan `media_user` dipertahankan. Modul 5 menambahkan JWT, role, middleware, Creator Studio API, serta upload cover.

## Persiapan

- PHP sesuai kebutuhan Laravel 12, Composer, MySQL, dan server lokal.
- Gunakan database Modul 4 yang sudah ada (`flipplay_modul4`) agar data media dan akun lama tetap tersedia.
- Jangan menyalin `.env` dari komputer lain. Buat `.env` lokal dari `.env.example` hanya jika belum ada.

## Menjalankan proyek

Dari terminal di folder `FLIPPLAY-MODUL5`:

```bash
composer install
```

Jika file `.env` belum ada:
```bash
copy .env.example .env
```

Periksa `.env`: isi koneksi MySQL sesuai database Modul 4 (`DB_DATABASE=flipplay_modul4`, username, dan password). Jangan menimpa `.env` yang sudah berisi konfigurasi lokal yang benar.

```bash
php artisan key:generate
```

Pasang dan siapkan konfigurasi JWT:
```bash
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
```

Jalankan migration tambahan secara aman:
```bash
php artisan migrate
php artisan storage:link
php artisan serve
```

**Penting:** hanya gunakan `php artisan migrate`. Jangan menjalankan `migrate:fresh`, karena perintah tersebut menghapus seluruh tabel dan data.

Buka API di `http://127.0.0.1:8000/api`.

## Menyiapkan akun Creator untuk demo

Registrasi publik sengaja selalu menghasilkan role `user`, sehingga pengguna tidak dapat menaikkan hak aksesnya sendiri. Daftarkan akun melalui endpoint `/api/register`, lalu ubah role akun demo menjadi creator melalui phpMyAdmin/SQL:

```sql
UPDATE users SET role = 'creator' WHERE email = 'email-creator-yang-didaftarkan@example.com';
```

Akun lama dari Modul 4 otomatis mendapat role `user` saat migration tambahan dijalankan. Untuk demo, ubah hanya akun yang memang disiapkan sebagai creator.

## Fitur sesuai demo Modul 5

- JWT: register, login, logout, dan `/api/me`.
- Public route: katalog dan detail media.
- Protected route: profil dan koleksi pengguna.
- Middleware `auth:api` dan `role:creator`.
- Creator Studio API: CRUD konten, dibatasi untuk creator dan pemilik konten.
- Upload cover: validasi JPG/JPEG/PNG/WEBP maksimal 2 MB, disimpan pada disk `public`.
- URL cover: tersedia pada properti `cover_url`.
- CORS: konfigurasi dasar tersedia di `config/cors.php`.

## Pengujian

Dokumentasi endpoint ada di `docs/API_ENDPOINTS.md`. Postman Collection untuk memenuhi kebutuhan pengujian API Modul 5 ada di `postman/FlipPlay-Modul5.postman_collection.json`.

Urutan pengujian: register/login → salin token → `/me` → katalog → uji akses Creator Studio dengan role user (harus 403) → login sebagai creator → CRUD dan upload → logout → coba protected route lagi (harus 401).

## Struktur pengembangan utama

- `app/Http/Controllers/AuthController.php`: autentikasi JWT.
- `app/Http/Controllers/CreatorMediaController.php`: CRUD Creator Studio dan upload cover.
- `app/Http/Middleware/EnsureUserHasRole.php`: pembatasan role.
- `app/Models/User.php`: implementasi `JWTSubject` dan relasi.
- `database/migrations/...add_role...php`: migration tambahan, tidak menghapus data Modul 4.
- `routes/api.php`: public dan protected endpoints.

## Catatan keamanan

Jangan commit `.env`, `JWT_SECRET`, password database, atau token. Jangan mengizinkan role creator dipilih dari form registrasi publik.
