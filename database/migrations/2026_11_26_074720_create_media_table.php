
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->id();

            // Data utama media FlipPlay
            $table->string('title')->unique();
            $table->string('type'); // anime, drama, atau manga
            $table->json('genres');
            $table->decimal('score', 4, 1)->nullable();

            // Data tambahan sesuai jenis media
            $table->unsignedInteger('episodes')->nullable();
            $table->string('premiered')->nullable();
            $table->unsignedInteger('chapters')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
