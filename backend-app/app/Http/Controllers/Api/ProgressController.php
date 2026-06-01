<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use App\Models\Badge;
use App\Models\Progress;
use Illuminate\Http\Request;

class ProgressController extends Controller
{
    public function completeStory(Request $request, ChildProfile $profile)
    {
        $this->assertParentCanAccess($request, $profile);

        $data = $request->validate([
            'prophet_id' => ['required', 'integer', 'exists:prophets,id'],
        ]);

        $progress = Progress::query()->updateOrCreate(
            ['child_profile_id' => $profile->id, 'prophet_id' => $data['prophet_id']],
            ['story_completed_at' => now(), 'stars_awarded' => 2]
        );

        $this->syncStars($profile);

        return ['progress' => $progress, 'profile' => $profile->fresh()];
    }

    public function completeQuiz(Request $request, ChildProfile $profile)
    {
        $this->assertParentCanAccess($request, $profile);

        $data = $request->validate([
            'prophet_id' => ['required', 'integer', 'exists:prophets,id'],
            'quiz_score' => ['required', 'integer', 'min:0', 'max:5'],
        ]);

        $progress = Progress::query()->updateOrCreate(
            ['child_profile_id' => $profile->id, 'prophet_id' => $data['prophet_id']],
            ['quiz_score' => $data['quiz_score'], 'stars_awarded' => $data['quiz_score'] >= 4 ? 5 : 3]
        );

        $this->syncStars($profile);

        return ['progress' => $progress, 'profile' => $profile->fresh()];
    }

    private function syncStars(ChildProfile $profile): void
    {
        $stars = (int) $profile->progress()->sum('stars_awarded');
        $profile->update([
            'stars' => $stars,
            'level' => $stars >= 40 ? 'Grand savant' : ($stars >= 20 ? 'Apprenti sage' : 'Petit explorateur'),
        ]);

        Badge::query()
            ->where('required_stars', '<=', $stars)
            ->get()
            ->each(fn (Badge $badge) => $profile->badges()->syncWithoutDetaching([
                $badge->id => ['unlocked_at' => now()],
            ]));
    }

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
}
