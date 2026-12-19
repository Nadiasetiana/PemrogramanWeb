<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = [
        'title',
        'type',
        'genres',
        'score',
        'episodes',
        'premiered',
        'chapters',
    ];

    protected function casts(): array
    {
        return [
            'genres' => 'array',
            'score' => 'decimal:1',
        ];
    }

    // Relasi many-to-many dengan User
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withTimestamps();
    }
}
