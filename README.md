# FlipPlay - Modul 3 PHP OOP (CLI)

## Menjalankan
Buka terminal pada folder ini, lalu jalankan:

```bash
php index.php
```

## Fitur simulasi
- Menampilkan katalog anime, drama, dan manga.
- Mencari media berdasarkan judul.
- Menambahkan media ke koleksi pengguna.
- Menampilkan koleksi pengguna.

## Struktur
- `index.php`: titik awal program dan simulasi alur.
- `src/Media.php`: class induk abstrak untuk semua media.
- `src/Anime.php`, `src/Drama.php`, `src/Manga.php`: class turunan.
- `src/Library.php`: mengelola katalog dan pencarian.
- `src/User.php`: mengelola pengguna dan koleksinya.

Data pada demo disimpan sementara dalam array selama program berjalan (belum menggunakan database/API). Project website Modul 2 tetap terpisah dan tidak diubah.
