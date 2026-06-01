<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    private function assertParentCanAccess(Request $request, ChildProfile $profile): void
    {
        if (!$profile->parent_user_id) {
            return;
        }

        $parent = $request->attributes->get('parent_user');
        if (!$parent || $profile->parent_user_id !== $parent->id) {
            abort(403);
        }
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'parent_user_id' => ['nullable', 'integer', 'exists:users,id'],
            'name' => ['required', 'string', 'max:40'],
            'avatar' => ['required', 'string', 'max:40'],
            'story_time' => ['nullable', 'date_format:H:i'],
        ]);

        $parent = $request->attributes->get('parent_user');
        if ($parent) {
            $data['parent_user_id'] = $parent->id;
        }

        return ChildProfile::query()->create($data + [
            'stars' => 1,
            'level' => 'Petit explorateur',
        ]);
    }

    public function index(Request $request)
    {
        $parent = $request->attributes->get('parent_user');
        if (!$parent) {
            return ['profiles' => []];
        }

        return [
            'profiles' => ChildProfile::query()
                ->where('parent_user_id', $parent->id)
                ->with('progress')
                ->orderBy('created_at')
                ->get(),
        ];
    }

    public function show(Request $request, ChildProfile $profile)
    {
        $this->assertParentCanAccess($request, $profile);

        return $profile->load('progress');
    }

    public function update(Request $request, ChildProfile $profile)
    {
        $this->assertParentCanAccess($request, $profile);

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:40'],
            'avatar' => ['sometimes', 'required', 'string', 'max:40'],
            'story_time' => ['nullable', 'date_format:H:i'],
        ]);

        $parent = $request->attributes->get('parent_user');
        if ($parent && !$profile->parent_user_id) {
            $data['parent_user_id'] = $parent->id;
        }

        $profile->update($data);

        return $profile->fresh('progress');
    }

    public function destroy(Request $request, ChildProfile $profile)
    {
        $this->assertParentCanAccess($request, $profile);

        $profile->delete();

        return response()->noContent();
    }
}
