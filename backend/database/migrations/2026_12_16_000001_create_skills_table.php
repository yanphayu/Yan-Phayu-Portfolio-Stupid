<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('skills', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name', 80);
            $table->string('category', 40)->default('Language');
            $table->string('glyph', 40)->default('spark');
            $table->string('focus', 120)->default('');
            $table->text('summary');
            $table->json('capabilities');
            $table->json('tools');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('skills');
    }
};
