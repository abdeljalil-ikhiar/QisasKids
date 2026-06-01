<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AudioAsset extends Model
{
    protected $fillable = ['kind', 'title', 'reciter', 'url', 'duration', 'metadata'];

    protected $casts = [
        'metadata' => 'array',
    ];
}
