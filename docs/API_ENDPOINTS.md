# Dokumentasi Endpoint API FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/register` | Tidak | Publik | Registrasi akun baru (role otomatis `user`) |
| POST | `/login` | Tidak | Publik | Login dan memperoleh JWT |
| GET | `/media` | Tidak | Publik | Melihat katalog media |
| GET | `/media/{id}` | Tidak | Publik | Melihat detail media |
| GET | `/me` | Bearer JWT | User/Creator | Melihat profil akun aktif |
| POST | `/logout` | Bearer JWT | User/Creator | Invalidasi JWT aktif |
| GET | `/collection` | Bearer JWT | User/Creator | Melihat koleksi akun aktif |
| POST | `/collection` | Bearer JWT | User/Creator | Menambahkan media ke koleksi |
| DELETE | `/collection/{media}` | Bearer JWT | User/Creator | Menghapus media dari koleksi |
| GET | `/creator/media` | Bearer JWT | Creator | Melihat konten milik creator |
| POST | `/creator/media` | Bearer JWT | Creator | Membuat konten dan upload cover |
| PATCH | `/creator/media/{id}` | Bearer JWT | Creator pemilik | Memperbarui konten/cover |
| DELETE | `/creator/media/{id}` | Bearer JWT | Creator pemilik | Menghapus konten |

## Payload autentikasi

Register:
```json
{
  "name": "Nama Pengguna",
  "email": "user@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

Login:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Respons login memuat `access_token`, `token_type`, `expires_in`, dan `user`. Kirim token pada protected route menggunakan header:
`Authorization: Bearer <access_token>`.

## Payload konten

Untuk `POST /creator/media`, kirim `multipart/form-data`:
- `title`: string
- `type`: `anime`, `drama`, atau `manga`
- `genres[]`: satu atau beberapa genre
- `score`: angka 0–10 (opsional)
- `episodes`: integer, wajib untuk anime
- `premiered`: string, wajib untuk drama
- `chapters`: integer, wajib untuk manga
- `cover`: JPG/JPEG/PNG/WEBP, maksimal 2 MB

Update menggunakan `PATCH /creator/media/{id}`. Untuk request upload multipart dari browser, kirim `POST` dengan field `_method=PATCH` agar Laravel membaca sebagai PATCH.

## Status penting

- `201`: data berhasil dibuat.
- `401`: token tidak ada/tidak valid/kedaluwarsa.
- `403`: role atau kepemilikan konten tidak sesuai.
- `404`: data tidak ditemukan.
- `422`: validasi gagal; detail tersedia pada properti `errors`.
