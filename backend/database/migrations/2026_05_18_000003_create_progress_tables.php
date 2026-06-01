<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('child_profile_id')->constrained()->cascadeOnDelete();
            $table->foreignId('prophet_id')->constrained()->cascadeOnDelete();
            $table->timestamp('story_completed_at')->nullable();
            $table->unsignedTinyInteger('quiz_score')->nullable();
            $table->unsignedSmallInteger('stars_awarded')->default(0);
            $table->timestamps();
            $table->unique(['child_profile_id', 'prophet_id']);
        });

        Schema::create('badges', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('symbol', 40);
            $table->unsignedSmallInteger('required_stars')->default(0);
            $table->timestamps();
        });

        Schema::create('badge_child_profile', function (Blueprint $table) {
            $table->id();
            $table->foreignId('badge_id')->constrained()->cascadeOnDelete();
            $table->foreignId('child_profile_id')->constrained()->cascadeOnDelete();
            $table->timestamp('unlocked_at')->useCurrent();
            $table->unique(['badge_id', 'child_profile_id']);
        });

        Schema::create('parent_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_user_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->string('pin_hash')->nullable();
            $table->unsignedSmallInteger('daily_screen_limit_minutes')->nullable();
            $table->string('preferred_reciter')->nullable();
            $table->json('notification_preferences')->nullable();
            $table->timestamps();
        });

        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_user_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->string('provider')->default('store');
            $table->string('plan');
            $table->string('status')->default('trialing');
            $table->string('store_transaction_id')->nullable();
            $table->timestamp('trial_ends_at')->nullable();
            $table->timestamp('renews_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
        Schema::dropIfExists('parent_settings');
        Schema::dropIfExists('badge_child_profile');
        Schema::dropIfExists('badges');
        Schema::dropIfExists('progress');
    }
};
