<?php

namespace App\Providers;

use App\Models\BlogPost;
use App\Models\WebsiteService;
use App\Observers\BlogPostObserver;
use App\Observers\WebsiteServiceObserver;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        BlogPost::observe(BlogPostObserver::class);
        WebsiteService::observe(WebsiteServiceObserver::class);
    }
}
