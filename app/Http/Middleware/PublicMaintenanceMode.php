<?php

namespace App\Http\Middleware;

use App\Models\WebsiteSetting;
use Closure;
use Illuminate\Http\Request;

class PublicMaintenanceMode
{
    public function handle(Request $request, Closure $next)
    {
        try {
            $setting = WebsiteSetting::current();
            if ($setting && $setting->maintenance_mode) {
                // Allow logged-in admins to bypass
                if ($request->user() && $request->user()->role === 'admin') {
                    return $next($request);
                }

                return response()->view('public.maintenance', [], 503);
            }
        } catch (\Throwable) {
            // If DB not ready, don't block the request
        }

        return $next($request);
    }
}
