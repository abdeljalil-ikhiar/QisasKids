<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StoryPage extends Model
{
    protected $fillable = ['story_id', 'page_number', 'body', 'audio_url', 'image_url', 'audio_duration'];

    public function story(): BelongsTo
    {
        return $this->belongsTo(Story::class);
    }
}
