# FlipPlay — Modul 6 (Backend + Frontend Website)

Proyek ini merupakan kelanjutan dari API FlipPlay Modul 5 yang dibangun dari source Modul 4. Modul 5 backend tetap berada di proyek ini, kemudian ditambahkan frontend JavaScript murni sesuai materi Modul 6. Pengguna berinteraksi melalui website; Postman Collection hanya disediakan sebagai artefak pengujian endpoint yang diminta rubrik.

## Persiapan

- PHP, Composer, MySQL, dan browser.
- Gunakan database Modul 4 yang sama (`flipplay_modul4`) agar akun/media yang sudah ada tetap tersedia.
- Siapkan `.env` lokal. Jangan mengganti `.env` yang sudah benar dengan file contoh.

## Menjalankan website

Buka terminal pada folder `FLIPPLAY-MODUL6`:

```bash
composer install
```

Jika `.env` belum tersedia:
```bash
copy .env.example .env
```

Periksa koneksi database di `.env` dan pastikan `APP_URL=http://127.0.0.1:8000`.

```bash
php artisan key:generate
php artisan vendor:publish --provider="Tymon\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
php artisan migrate
php artisan storage:link
php artisan serve
```

Jangan menjalankan `migrate:fresh`. Migration Modul 6 sama dengan tambahan Modul 5; Laravel akan melewati migration yang sudah tercatat pada database yang sama.

Buka `http://127.0.0.1:8000`. Frontend disajikan dari Laravel dan menggunakan API server yang sama. Tidak perlu menjalankan server frontend terpisah.

## Alur demo browser

1. Buka website, daftar akun baru, lalu login.
2. Website menyimpan JWT di `localStorage` dan mengirimkannya sebagai `Authorization: Bearer ...` pada request protected.
3. Role `user` dapat melihat katalog dan mengelola koleksi. Menu Creator Studio tidak ditampilkan.
4. Siapkan akun creator dengan mendaftarkan akun, lalu ubah role melalui SQL seperti petunjuk di bagian berikut.
5. Login sebagai creator. Menu Creator Studio muncul.
6. Tambahkan konten, pilih cover, dan simpan. Browser mengirim `FormData`; konten akan dimuat ulang dari API dan tampil pada katalog.
7. Edit atau hapus konten milik creator.
8. Logout. Token dihapus dan token server diinvalidasi; protected request berikutnya ditolak.

## Menyiapkan akun Creator

Registrasi publik menghasilkan role `user`. Setelah membuat akun demo creator melalui website, ubah role akun tersebut melalui phpMyAdmin/SQL:

```sql
UPDATE users SET role = 'creator' WHERE email = 'email-creator-yang-didaftarkan@example.com';
```

Jangan menyediakan pilihan role creator pada formulir registrasi publik.

## Implementasi Modul 6

- `public/index.html`: halaman katalog, autentikasi, koleksi, dan Creator Studio.
- `public/assets/app.js`: fetch API, JWT, role-based UI, FormData, loading, dan error handling.
- `public/assets/style.css`: tampilan website responsif.
- `public/config.js`: satu tempat konfigurasi `API_BASE_URL`.
- `routes/web.php`: menyajikan frontend pada root Laravel.
- `docs/API_ENDPOINTS.md`: dokumentasi method, endpoint, Auth, Role, dan deskripsi.
- `postman/FlipPlay-Modul6.postman_collection.json`: collection pengujian API sesuai ketentuan dokumentasi modul; bukan alur interaksi pengguna.

## Upload dan validasi

Cover menerima JPG/JPEG/PNG/WEBP maksimal 2 MB. Untuk create browser mengirim `POST` dengan `FormData`. Untuk update file, browser mengirim `FormData` dengan `_method=PATCH` agar Laravel memproses request sebagai PATCH. URL gambar berasal dari `cover_url` API.

## Deployment (opsional / nilai tambah)

Backend dan frontend berada pada satu aplikasi Laravel untuk demo lokal. Untuk deployment, siapkan URL backend publik, database production, persistent storage untuk file, `APP_URL`, `JWT_SECRET`, serta CORS yang hanya mengizinkan origin frontend yang digunakan. Jangan gunakan `allowed_origins=['*']` untuk konfigurasi production yang sesungguhnya.

## Keamanan

Jangan commit `.env`, kredensial database, `JWT_SECRET`, atau JWT pengguna. Gunakan role yang ditetapkan pengelola, bukan dari input registrasi.
