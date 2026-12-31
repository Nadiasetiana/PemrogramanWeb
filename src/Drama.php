<?php
namespace FlipPlay;

class Drama extends Media {
    private string $premiered;
    public function __construct(int $id, string $title, array $genres, float $score, string $premiered) {
        parent::__construct($id, $title, $genres, $score);
        $this->premiered = $premiered;
    }

    public function getInfo(): string {
        return "Drama: " . $this->getTitle()
            . " | Genre: " . implode(", ", $this->getGenres())
            . " | Skor: " . $this->getScore()
            . " | Tahun: " . $this->premiered;
    }
}