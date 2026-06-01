<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Subscription extends Model
{
    protected $fillable = [
        'parent_user_id',
        'provider',
        'plan',
        'status',
        'store_transaction_id',
        'trial_ends_at',
        'renews_at',
    ];

    protected $casts = [
        'trial_ends_at' => 'datetime',
        'renews_at' => 'datetime',
    ];
}
