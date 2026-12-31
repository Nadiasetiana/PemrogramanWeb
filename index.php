<?php
require_once __DIR__ . '/src/Media.php';
require_once __DIR__ . '/src/Anime.php';
require_once __DIR__ . '/src/Drama.php';
require_once __DIR__ . '/src/Manga.php';
require_once __DIR__ . '/src/Library.php';
require_once __DIR__ . '/src/User.php';

use FlipPlay\Anime;
use FlipPlay\Drama;
use FlipPlay\Manga;
use FlipPlay\Library;
use FlipPlay\User;

// 1. Membuat objek library dan user
$library = new Library();
$user = new User("Nadia");

// 2. Menambahkan beberapa media ke katalog
$anime = new Anime(1, "Frieren: Beyond Journey's End", ["Adventure", "Fantasy"], 9.3, 28);
$drama = new Drama(2, "Moving", ["Action", "Drama"], 8.6, "2023");
$manga = new Manga(3, "Blue Lock", ["Sports"], 8.2, 300);

$library->addMedia($anime);
$library->addMedia($drama);
$library->addMedia($manga);

echo "Pengguna: " . $user->getName() . PHP_EOL . PHP_EOL;
echo "DAFTAR MEDIA" . PHP_EOL;
$library->listMedia();

echo PHP_EOL . "=== HASIL PENCARIAN: Moving ===" . PHP_EOL;
$foundMedia = $library->searchByTitle("Moving");
if ($foundMedia !== null) {
    echo $foundMedia->getInfo() . PHP_EOL;
} else {
    echo "Media tidak ditemukan." . PHP_EOL;
}

echo PHP_EOL . "=== TAMBAH KE KOLEKSI ===" . PHP_EOL;
$user->addToCollection($anime);
$user->addToCollection($manga);
$user->showCollection();