
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media_user', function (Blueprint $table) {
            $table->id();

            // Foreign key ke tabel users
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            // Foreign key ke tabel media
            $table->foreignId('media_id')
                ->constrained()
                ->cascadeOnDelete();

            // Mencegah media yang sama masuk dua kali
            $table->unique(['user_id', 'media_id']);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media_user');
    }
};
