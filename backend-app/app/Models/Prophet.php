<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Prophet extends Model
{
    protected $fillable = ['slug', 'name', 'display_order', 'symbol', 'symbol_url', 'image_url', 'is_premium', 'is_active'];

    protected $casts = [
        'is_premium' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function story(): HasOne
    {
        return $this->hasOne(Story::class);
    }

    public function quizzes(): HasMany
    {
        return $this->hasMany(Quiz::class);
    }
}
