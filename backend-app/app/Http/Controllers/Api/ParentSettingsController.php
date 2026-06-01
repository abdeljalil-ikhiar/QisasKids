<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ParentSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ParentSettingsController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'parent_user_id' => ['nullable', 'integer', 'exists:users,id'],
            'pin' => ['nullable', 'digits:4'],
            'daily_screen_limit_minutes' => ['nullable', 'integer', 'min:5', 'max:240'],
            'preferred_reciter' => ['nullable', 'string', 'max:120'],
            'notification_preferences' => ['nullable', 'array'],
            'allowed_time_windows' => ['nullable', 'array'],
        ]);

        $parent = $request->attributes->get('parent_user');
        if (!$parent) {
            abort(401, 'Parent account required for cloud settings.');
        }
        $data['parent_user_id'] = $parent->id;

        $payload = collect($data)->except('pin')->all();
        if (!empty($data['pin'])) {
            $payload['pin_hash'] = Hash::make($data['pin']);
        }

        return ParentSetting::query()->updateOrCreate(
            ['parent_user_id' => $data['parent_user_id'] ?? null],
            $payload
        );
    }
}
