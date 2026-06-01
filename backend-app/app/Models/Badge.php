<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Badge extends Model
{
    protected $fillable = ['slug', 'title', 'symbol', 'required_stars'];
}
