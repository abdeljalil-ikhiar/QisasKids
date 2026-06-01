<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'parent_user_id' => ['nullable', 'integer', 'exists:users,id'],
            'provider' => ['required', 'in:apple,google,web,store'],
            'plan' => ['required', 'in:annual,lifetime,monthly'],
            'store_transaction_id' => ['nullable', 'string', 'max:255'],
        ]);

        $status = $data['provider'] === 'store' ? 'trialing' : 'pending_verification';

        // Production: verify StoreKit / Google Play receipts before marking paid plans active.
        return Subscription::query()->create($data + [
            'status' => $status,
            'trial_ends_at' => now()->addDays(7),
        ]);
    }

    public function show(Subscription $subscription)
    {
        return $subscription;
    }
}
