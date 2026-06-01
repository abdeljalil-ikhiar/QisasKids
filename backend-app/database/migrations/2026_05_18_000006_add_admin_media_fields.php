<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('stories', function (Blueprint $table) {
            $table->string('image_url')->nullable()->after('audio_url');
        });

        Schema::table('story_pages', function (Blueprint $table) {
            $table->string('image_url')->nullable()->after('audio_url');
        });

        Schema::table('duas', function (Blueprint $table) {
            $table->string('image_url')->nullable()->after('audio_url');
        });
    }

    public function down(): void
    {
        Schema::table('duas', function (Blueprint $table) {
            $table->dropColumn('image_url');
        });

        Schema::table('story_pages', function (Blueprint $table) {
            $table->dropColumn('image_url');
        });

        Schema::table('stories', function (Blueprint $table) {
            $table->dropColumn('image_url');
        });
    }
};
