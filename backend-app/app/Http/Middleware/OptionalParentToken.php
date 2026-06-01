<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class OptionalParentToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();

        if ($token) {
            $parent = User::query()->where('api_token', $token)->first();
            if (!$parent) {
                abort(401, 'Invalid parent token.');
            }

            $request->attributes->set('parent_user', $parent);
        }

        return $next($request);
    }
}
