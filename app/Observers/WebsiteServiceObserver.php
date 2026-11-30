<?php

namespace App\Observers;

use App\Models\WebsiteService;

class WebsiteServiceObserver
{
    public function saved(WebsiteService $service): void
    {
        if ($service->isDirty('status') || $service->wasRecentlyCreated) {
            $this->regenerateSitemap();
        }
    }

    public function deleted(WebsiteService $service): void
    {
        $this->regenerateSitemap();
    }

    private function regenerateSitemap(): void
    {
        try {
            $content = view('seo.sitemap')->render();
            file_put_contents(public_path('sitemap.xml'), $content);
        } catch (\Throwable) {
            // Fail silently
        }
    }
}
