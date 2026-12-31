<?php
namespace FlipPlay;
class User {
    private string $name;
    private array $collection = [];

    public function __construct(string $name) {
        $this->name = $name; }

    public function getName(): string {
        return $this->name; }

    public function addToCollection(Media $media): void {
        $this->collection[] = $media;
    }

    public function showCollection(): void {
        if (count($this->collection) === 0) {
            echo "Koleksi masih kosong." . PHP_EOL;
            return;
        }

        foreach ($this->collection as $media) {
            echo $media->getTitle() . PHP_EOL;
        }
    }
}
