<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Progress extends Model
{
    protected $fillable = ['child_profile_id', 'prophet_id', 'story_completed_at', 'quiz_score', 'stars_awarded'];

    protected $casts = [
        'story_completed_at' => 'datetime',
        'quiz_score' => 'integer',
        'stars_awarded' => 'integer',
    ];

    public function childProfile(): BelongsTo
    {
        return $this->belongsTo(ChildProfile::class);
    }
}
