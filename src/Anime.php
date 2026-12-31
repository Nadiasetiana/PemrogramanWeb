<?php
namespace FlipPlay;

class Anime extends Media {
    private int $episodes;

    public function __construct(int $id, string $title, array $genres, float $score, int $episodes) {
        parent::__construct($id, $title, $genres, $score);
        $this->episodes = $episodes;
    }

    public function getInfo(): string {
        return "Anime: " . $this->getTitle()
            . " | Genre: " . implode(", ", $this->getGenres())
            . " | Skor: " . $this->getScore()
            . " | Episode: " . $this->episodes;
    }
}