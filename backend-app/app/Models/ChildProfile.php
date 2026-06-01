<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ChildProfile extends Model
{
    protected $fillable = ['parent_user_id', 'name', 'avatar', 'story_time', 'stars', 'level'];

    protected $casts = [
        'story_time' => 'datetime:H:i',
        'stars' => 'integer',
    ];

    public function progress(): HasMany
    {
        return $this->hasMany(Progress::class);
    }

    public function badges()
    {
        return $this->belongsToMany(Badge::class)->withPivot('unlocked_at');
    }
}
