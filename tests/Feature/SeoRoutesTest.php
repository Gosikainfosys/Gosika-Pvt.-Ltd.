<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

class SeoRoutesTest extends TestCase
{
    use RefreshDatabase;

    public function test_robots_txt_is_public_and_protects_private_routes(): void
    {
        $response = $this->get('/robots.txt');

        $response->assertOk()
            ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
            ->assertSee('Allow: /')
            ->assertSee('Disallow: /dashboard')
            ->assertSee('Disallow: /website-management')
            ->assertSee('Sitemap:');
    }

    public function test_sitemap_is_valid_xml_with_public_urls(): void
    {
        $response = $this->get('/sitemap.xml');

        $response->assertOk()
            ->assertHeader('Content-Type', 'application/xml')
            ->assertSee('<urlset', false)
            ->assertSee('<loc>', false);
    }

    public function test_unknown_public_url_returns_not_found(): void
    {
        $this->get('/definitely-not-a-public-page')->assertNotFound();
    }
}
