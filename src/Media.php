<?php
namespace FlipPlay;
abstract class Media {
    private int $id;
    private string $title;
    private array $genres;
    private float $score;

    public function __construct(int $id, string $title, array $genres, float $score) {
        $this->id = $id;
        $this->title = $title;
        $this->genres = $genres;
        $this->score = $score;
    }

    public function getTitle(): string {
        return $this->title;
    }

    public function getGenres(): array {
        return $this->genres;
    }

    public function getScore(): float {
        return $this->score;
    }
    
    abstract public function getInfo(): string;
}