<?php
namespace FlipPlay;

class Library {
    private array $mediaList = [];
    public function addMedia(Media $media): void {
        $this->mediaList[] = $media;
    }

    public function listMedia(): void {
        foreach ($this->mediaList as $media) {
            echo $media->getInfo() . PHP_EOL;
        }
    }

    public function searchByTitle(string $keyword): ?Media {
        foreach ($this->mediaList as $media) {
            if (stripos($media->getTitle(), $keyword) !== false) {
                return $media;
            }
        }
        return null;
    }
}