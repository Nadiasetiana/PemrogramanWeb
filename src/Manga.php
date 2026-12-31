<?php
namespace FlipPlay;

class Manga extends Media {
    private int $chapters;

    public function __construct(int $id, string $title, array $genres, float $score, int $chapters) {
        parent::__construct($id, $title, $genres, $score);
        $this->chapters = $chapters;
    }

    public function getInfo(): string {
        return "Manga: " . $this->getTitle()
            . " | Genre: " . implode(", ", $this->getGenres())
            . " | Skor: " . $this->getScore()
            . " | Chapter: " . $this->chapters;
    }
}