<?php

namespace App\Observers;

use App\Models\BlogPost;
use Illuminate\Support\Facades\Artisan;

class BlogPostObserver
{
    public function saved(BlogPost $post): void
    {
        // Regenerate sitemap whenever a post's status changes to/from published
        if ($post->isDirty('status') || $post->wasRecentlyCreated) {
            $this->regenerateSitemap();
        }
    }

    public function deleted(BlogPost $post): void
    {
        $this->regenerateSitemap();
    }

    private function regenerateSitemap(): void
    {
        try {
            // Write fresh sitemap to public directory
            $content = view('seo.sitemap')->render();
            file_put_contents(public_path('sitemap.xml'), $content);
        } catch (\Throwable) {
            // Fail silently — sitemap is non-critical
        }
    }
}
