<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Dua extends Model
{
    protected $fillable = ['category', 'title', 'arabic', 'transliteration', 'translation', 'audio_url', 'symbol', 'sort_order'];
}
