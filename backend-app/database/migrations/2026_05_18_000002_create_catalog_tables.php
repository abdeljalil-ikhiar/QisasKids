<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('prophets', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->unsignedSmallInteger('display_order');
            $table->string('symbol', 40);
            $table->boolean('is_premium')->default(true);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('stories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prophet_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('summary')->nullable();
            $table->unsignedSmallInteger('reading_minutes')->default(5);
            $table->string('audio_url')->nullable();
            $table->timestamps();
        });

        Schema::create('story_pages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('story_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('page_number');
            $table->text('body');
            $table->string('audio_url')->nullable();
            $table->string('audio_duration', 16)->nullable();
            $table->timestamps();
            $table->unique(['story_id', 'page_number']);
        });

        Schema::create('quizzes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prophet_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->timestamps();
        });

        Schema::create('quiz_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quiz_id')->constrained()->cascadeOnDelete();
            $table->string('type')->default('qcm');
            $table->text('prompt');
            $table->json('choices');
            $table->unsignedTinyInteger('answer_index');
            $table->unsignedSmallInteger('sort_order')->default(1);
            $table->timestamps();
        });

        Schema::create('duas', function (Blueprint $table) {
            $table->id();
            $table->string('category')->default('quotidien');
            $table->string('title');
            $table->text('arabic');
            $table->string('transliteration');
            $table->text('translation')->nullable();
            $table->string('audio_url')->nullable();
            $table->string('symbol', 40)->default('star');
            $table->unsignedSmallInteger('sort_order')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('duas');
        Schema::dropIfExists('quiz_questions');
        Schema::dropIfExists('quizzes');
        Schema::dropIfExists('story_pages');
        Schema::dropIfExists('stories');
        Schema::dropIfExists('prophets');
    }
};
