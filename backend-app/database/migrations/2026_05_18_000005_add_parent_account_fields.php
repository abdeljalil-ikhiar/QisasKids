<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('api_token', 80)->nullable()->unique()->after('password');
        });

        Schema::table('parent_settings', function (Blueprint $table) {
            $table->json('allowed_time_windows')->nullable()->after('notification_preferences');
        });
    }

    public function down(): void
    {
        Schema::table('parent_settings', function (Blueprint $table) {
            $table->dropColumn('allowed_time_windows');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['api_token']);
            $table->dropColumn('api_token');
        });
    }
};
