<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * DEMO-ONLY SHIM.
 *
 * This starter ships without an authentication flow, but the whole app is built
 * around a signed-in agent (policies, `auth.user`, "assign to me", author of
 * replies, ...). To keep the demo runnable without a login screen this
 * middleware transparently signs in a seeded agent on every request.
 *
 * In a real app you would delete this class and use Laravel's auth stack
 * (Breeze/Fortify/your SSO). Nothing else in the codebase depends on the shim —
 * it only ever calls Auth::login(), exactly like a real login would.
 */
class ActAsDemoUser
{
    public function handle(Request $request, Closure $next): Response
    {
        // Never auto-authenticate in production.
        if (! app()->isProduction() && Auth::guest()) {
            $agent = User::query()->where('email', 'agent@helpdesk.test')->first();

            if ($agent !== null) {
                Auth::login($agent);
            }
        }

        return $next($request);
    }
}
