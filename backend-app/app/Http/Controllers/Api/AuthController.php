<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'email' => ['required', 'email', 'max:160'],
            'password' => ['required', 'string', 'min:8', 'max:120'],
        ]);

        $existing = User::query()->where('email', $data['email'])->first();
        if ($existing) {
            if (!Hash::check($data['password'], $existing->password)) {
                abort(422, 'Cet email existe deja. Utilise le bon mot de passe ou connecte-toi.');
            }

            $existing->update(['api_token' => $existing->api_token ?: Str::random(60)]);

            return ['parent' => $existing->fresh(), 'token' => $existing->api_token];
        }

        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'api_token' => Str::random(60),
        ]);

        return ['parent' => $user, 'token' => $user->api_token];
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::query()->where('email', $data['email'])->first();
        if (!$user || !Hash::check($data['password'], $user->password)) {
            abort(422, 'Invalid credentials.');
        }

        $user->update(['api_token' => $user->api_token ?: Str::random(60)]);

        return ['parent' => $user->fresh(), 'token' => $user->api_token];
    }

    public function me(Request $request)
    {
        $user = $request->attributes->get('parent_user');

        return [
            'parent' => $user,
            'profiles' => $user ? $user->childProfiles()->with('progress')->get() : [],
        ];
    }
}
