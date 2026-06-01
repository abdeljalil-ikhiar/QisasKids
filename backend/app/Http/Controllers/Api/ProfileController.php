<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:40'],
            'avatar' => ['required', 'string', 'max:40'],
            'story_time' => ['nullable', 'date_format:H:i'],
        ]);

        return ChildProfile::query()->create($data + [
            'stars' => 1,
            'level' => 'Petit explorateur',
        ]);
    }

    public function show(ChildProfile $profile)
    {
        return $profile->load('progress');
    }
}
