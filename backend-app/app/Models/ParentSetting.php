<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ParentSetting extends Model
{
    protected $fillable = [
        'parent_user_id',
        'pin_hash',
        'daily_screen_limit_minutes',
        'preferred_reciter',
        'notification_preferences',
        'allowed_time_windows',
    ];

    protected $casts = [
        'notification_preferences' => 'array',
        'allowed_time_windows' => 'array',
    ];
}
