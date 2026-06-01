<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QisasApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_story_can_be_loaded_by_slug_with_pages_and_questions(): void
    {
        $this->seed();

        $response = $this->getJson('/api/v1/prophets/nuh/story');

        $response
            ->assertOk()
            ->assertJsonPath('slug', 'nuh')
            ->assertJsonCount(3, 'story.pages')
            ->assertJsonCount(5, 'quizzes.0.questions');
    }

    public function test_catalog_exposes_active_prophets(): void
    {
        $this->seed();

        $this->getJson('/api/v1/catalog')
            ->assertOk()
            ->assertJsonCount(6, 'prophets');
    }

    public function test_admin_routes_require_token(): void
    {
        $this->postJson('/api/v1/admin/prophets', [
            'slug' => 'test',
            'name' => 'Test',
            'display_order' => 99,
            'symbol' => 'star',
        ])->assertForbidden();
    }

    public function test_admin_can_update_story_page_with_token(): void
    {
        config(['services.qisas.admin_token' => 'secret']);
        $this->seed();

        $this
            ->withToken('secret')
            ->postJson('/api/v1/admin/story-pages', [
                'prophet' => 'nuh',
                'title' => 'Nouvelle histoire',
                'summary' => 'Resume',
                'reading_minutes' => 4,
                'page_number' => 2,
                'body' => 'Page remplacee depuis admin.',
            ])
            ->assertOk()
            ->assertJsonPath('body', 'Page remplacee depuis admin.');
    }

    public function test_local_store_subscription_starts_trial(): void
    {
        $this->postJson('/api/v1/subscriptions', [
            'provider' => 'store',
            'plan' => 'monthly',
        ])
            ->assertCreated()
            ->assertJsonPath('status', 'trialing');
    }

    public function test_parent_can_register_and_create_profile(): void
    {
        $auth = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'parent@example.com',
            'password' => 'password123',
        ])->assertOk();

        $token = $auth->json('token');

        $this
            ->withToken($token)
            ->postJson('/api/v1/profiles', [
                'name' => 'Yusuf',
                'avatar' => 'moon',
                'story_time' => '20:30',
            ])
            ->assertCreated()
            ->assertJsonPath('name', 'Yusuf');

        $this
            ->withToken($token)
            ->getJson('/api/v1/profiles')
            ->assertOk()
            ->assertJsonCount(1, 'profiles');
    }

    public function test_parent_register_with_existing_email_and_same_password_returns_existing_account(): void
    {
        $first = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'same@example.com',
            'password' => 'password123',
        ])->assertOk();

        $second = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent Again',
            'email' => 'same@example.com',
            'password' => 'password123',
        ])->assertOk();

        $this->assertSame($first->json('parent.id'), $second->json('parent.id'));
        $this->assertNotEmpty($second->json('token'));
    }

    public function test_parent_settings_store_notification_controls(): void
    {
        $auth = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'settings@example.com',
            'password' => 'password123',
        ]);

        $this
            ->withToken($auth->json('token'))
            ->postJson('/api/v1/parent-settings', [
                'pin' => '1234',
                'daily_screen_limit_minutes' => 30,
                'preferred_reciter' => 'Reciteur 1',
                'notification_preferences' => ['story_reminder' => true, 'sleep_reminder' => false],
                'allowed_time_windows' => [['from' => '17:00', 'to' => '21:00']],
            ])
            ->assertCreated()
            ->assertJsonPath('daily_screen_limit_minutes', 30);
    }

    public function test_parent_can_update_and_delete_profile(): void
    {
        $auth = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'crud@example.com',
            'password' => 'password123',
        ]);
        $token = $auth->json('token');

        $profile = $this
            ->withToken($token)
            ->postJson('/api/v1/profiles', [
                'name' => 'Yusuf',
                'avatar' => 'moon',
                'story_time' => '20:30',
            ])
            ->json();

        $this
            ->withToken($token)
            ->patchJson("/api/v1/profiles/{$profile['id']}", ['name' => 'Yusuf 2'])
            ->assertOk()
            ->assertJsonPath('name', 'Yusuf 2');

        $this
            ->withToken($token)
            ->deleteJson("/api/v1/profiles/{$profile['id']}")
            ->assertNoContent();
    }

    public function test_parent_dashboard_returns_progress_badges_and_saved_settings(): void
    {
        $this->seed();

        $auth = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'dashboard@example.com',
            'password' => 'password123',
        ])->assertOk();

        $token = $auth->json('token');

        $profile = $this
            ->withToken($token)
            ->postJson('/api/v1/profiles', [
                'name' => 'Yusuf',
                'avatar' => 'moon',
                'story_time' => '19:45',
            ])
            ->assertCreated()
            ->json();

        $this
            ->withToken($token)
            ->postJson('/api/v1/parent-settings', [
                'pin' => '2468',
                'daily_screen_limit_minutes' => 45,
                'preferred_reciter' => 'Reciteur 2',
                'notification_preferences' => [
                    'story_reminder' => true,
                    'sleep_reminder' => true,
                    'badge_unlocked' => false,
                ],
                'allowed_time_windows' => [['from' => '16:30', 'to' => '20:30']],
            ])
            ->assertCreated();

        $this
            ->withToken($token)
            ->getJson("/api/v1/profiles/{$profile['id']}/parent-dashboard")
            ->assertOk()
            ->assertJsonPath('profile.name', 'Yusuf')
            ->assertJsonPath('stats.stories_read', 0)
            ->assertJsonPath('stats.quiz_success', 0)
            ->assertJsonCount(7, 'stats.weekly_minutes')
            ->assertJsonPath('settings.screen_limit_minutes', 45)
            ->assertJsonPath('settings.story_reminder', '19:45')
            ->assertJsonPath('settings.preferred_reciter', 'Reciteur 2')
            ->assertJsonPath('settings.notification_preferences.badge_unlocked', false)
            ->assertJsonPath('settings.allowed_time_windows.0.from', '16:30')
            ->assertJsonCount(0, 'recent_badges');
    }

    public function test_parent_dashboard_updates_after_story_and_quiz_progress(): void
    {
        $this->seed();

        $auth = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'progress@example.com',
            'password' => 'password123',
        ])->assertOk();

        $token = $auth->json('token');

        $profile = $this
            ->withToken($token)
            ->postJson('/api/v1/profiles', [
                'name' => 'Yusuf',
                'avatar' => 'camel',
            ])
            ->assertCreated()
            ->json();

        $prophetId = $this->getJson('/api/v1/catalog')->json('prophets.0.id');

        $this
            ->withToken($token)
            ->postJson("/api/v1/profiles/{$profile['id']}/progress/story", [
                'prophet_id' => $prophetId,
            ])
            ->assertOk()
            ->assertJsonPath('profile.stars', 2);

        $this
            ->withToken($token)
            ->postJson("/api/v1/profiles/{$profile['id']}/progress/quiz", [
                'prophet_id' => $prophetId,
                'quiz_score' => 5,
            ])
            ->assertOk()
            ->assertJsonPath('profile.stars', 5);

        $this
            ->withToken($token)
            ->getJson("/api/v1/profiles/{$profile['id']}/parent-dashboard")
            ->assertOk()
            ->assertJsonPath('stats.stories_read', 1)
            ->assertJsonPath('stats.quiz_success', 1)
            ->assertJsonPath('stats.stars', 5)
            ->assertJsonPath('recent_badges.0.title', "Ami d'Adam");
    }

    public function test_parent_can_claim_local_profile(): void
    {
        $profile = $this->postJson('/api/v1/profiles', [
            'name' => 'Yusuf',
            'avatar' => 'moon',
        ])->assertCreated()->json();

        $auth = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'claim@example.com',
            'password' => 'password123',
        ])->assertOk();

        $this
            ->withToken($auth->json('token'))
            ->patchJson("/api/v1/profiles/{$profile['id']}", ['name' => 'Yusuf'])
            ->assertOk();

        $this
            ->withToken($auth->json('token'))
            ->getJson('/api/v1/profiles')
            ->assertOk()
            ->assertJsonCount(1, 'profiles')
            ->assertJsonPath('profiles.0.name', 'Yusuf');
    }

    public function test_parent_owned_profiles_are_not_accessible_without_the_parent_token(): void
    {
        $auth = $this->postJson('/api/v1/auth/register', [
            'name' => 'Parent',
            'email' => 'private@example.com',
            'password' => 'password123',
        ])->assertOk();

        $profile = $this
            ->withToken($auth->json('token'))
            ->postJson('/api/v1/profiles', [
                'name' => 'Yusuf',
                'avatar' => 'moon',
            ])
            ->assertCreated()
            ->json();

        $this->withHeader('Authorization', '')->getJson("/api/v1/profiles/{$profile['id']}/parent-dashboard")->assertForbidden();
        $this->withHeader('Authorization', '')->patchJson("/api/v1/profiles/{$profile['id']}", ['name' => 'Hidden'])->assertForbidden();
    }

    public function test_admin_dashboard_requires_token_and_loads(): void
    {
        config(['services.qisas.admin_token' => 'secret']);
        $this->seed();

        $this->get('/admin-dashboard')->assertForbidden();
        $this->get('/admin-dashboard?token=secret')->assertOk()->assertSee('Qisas Kids Admin');
    }
}
