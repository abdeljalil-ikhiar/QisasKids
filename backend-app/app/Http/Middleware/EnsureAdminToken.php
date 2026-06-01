<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $expected = config('services.qisas.admin_token');

        if (!$expected || !hash_equals($expected, (string) $request->bearerToken())) {
            abort(403, 'Admin token required.');
        }

        return $next($request);
    }
}
