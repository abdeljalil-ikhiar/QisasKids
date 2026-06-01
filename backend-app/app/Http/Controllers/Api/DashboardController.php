<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AudioAsset;
use App\Models\Badge;
use App\Models\ChildProfile;
use App\Models\ParentSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function parent(Request $request, ChildProfile $profile)
    {
        $this->assertParentCanAccess($request, $profile);

        $progress = $profile->progress()->get();
        $weekStart = now()->startOfDay()->subDays(6);
        $weeklyMinutes = collect(range(0, 6))->map(function (int $offset) use ($progress, $weekStart) {
            $day = $weekStart->copy()->addDays($offset);

            return $progress
                ->filter(fn ($item) => $item->updated_at && Carbon::parse($item->updated_at)->isSameDay($day))
                ->sum(fn ($item) => ($item->story_completed_at ? 5 : 0) + ($item->quiz_score !== null ? 3 : 0));
        })->values()->all();

        $settings = ParentSetting::query()
            ->where('parent_user_id', $profile->parent_user_id)
            ->latest()
            ->first()
            ?? ParentSetting::query()->whereNull('parent_user_id')->latest()->first();

        return [
            'profile' => $profile,
            'stats' => [
                'stories_read' => $progress->whereNotNull('story_completed_at')->count(),
                'quiz_success' => $progress->where('quiz_score', '>=', 4)->count(),
                'stars' => $profile->stars,
                'weekly_minutes' => $weeklyMinutes,
            ],
            'recent_badges' => $profile->badges()->orderByPivot('unlocked_at', 'desc')->limit(6)->get(),
            'settings' => [
                'screen_limit_minutes' => $settings?->daily_screen_limit_minutes ?? 30,
                'story_reminder' => $profile->story_time
                    ? (is_string($profile->story_time) ? substr($profile->story_time, 0, 5) : $profile->story_time->format('H:i'))
                    : '20:30',
                'preferred_reciter' => $settings?->preferred_reciter ?? 'Reciteur 1',
                'notification_preferences' => $settings?->notification_preferences ?? [
                    'story_reminder' => true,
                    'sleep_reminder' => true,
                    'badge_unlocked' => true,
                    'subscription_ending' => false,
                ],
                'allowed_time_windows' => $settings?->allowed_time_windows ?? [['from' => '17:00', 'to' => '21:00']],
            ],
        ];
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

    public function sleep()
    {
        return [
            'surahs' => [
                ['title' => 'Al-Ikhlas', 'number' => 112],
                ['title' => 'Al-Falaq', 'number' => 113],
                ['title' => 'An-Nas', 'number' => 114],
            ],
            'ambiences' => AudioAsset::query()->where('kind', 'ambience')->get(),
            'reciters' => ['Reciteur 1', 'Reciteur 2', 'Reciteur 3'],
            'timers' => [5, 10, 30],
        ];
    }
}
