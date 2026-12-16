<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title', 120);
            $table->string('year', 16)->default('2026');
            $table->json('tags');
            $table->text('summary');
            $table->json('highlights');
            $table->string('art', 40)->default('rings');
            $table->string('github_url', 255)->nullable();
            $table->string('live_url', 255)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
