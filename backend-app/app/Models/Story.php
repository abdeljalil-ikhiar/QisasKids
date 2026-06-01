<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Story extends Model
{
    protected $fillable = ['prophet_id', 'title', 'summary', 'reading_minutes', 'audio_url', 'image_url'];

    public function prophet(): BelongsTo
    {
        return $this->belongsTo(Prophet::class);
    }

    public function pages(): HasMany
    {
        return $this->hasMany(StoryPage::class)->orderBy('page_number');
    }
}
