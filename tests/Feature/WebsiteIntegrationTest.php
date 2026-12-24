<?php

namespace Tests\Feature;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\JobApplication;
use App\Models\JobPosting;
use App\Models\NewsletterSubscriber;
use App\Models\Notification;
use App\Models\Project;
use App\Models\User;
use App\Models\WebsiteEnquiry;
use App\Models\WebsiteSection;
use App\Models\WebsiteService;
use Database\Seeders\WebsiteSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class WebsiteIntegrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(WebsiteSeeder::class);
    }

    public function test_all_public_website_pages_return_200(): void
    {
        $routes = [
            '/',
            '/about',
            '/services',
            '/solutions',
            '/portfolio',
            '/blog',
            '/careers',
            '/contact',
            '/sitemap.xml',
            '/robots.txt',
        ];

        foreach ($routes as $route) {
            $this->get($route)->assertStatus(200);
        }
    }

    public function test_admin_can_update_hero_section_and_public_homepage_reflects_it(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $hero = WebsiteSection::where('section_key', 'hero')->firstOrFail();

        $this->actingAs($admin)
            ->post("/website-management/sections/{$hero->id}", [
                'title' => 'Updated Hero Title For Gosika',
                'is_visible' => true,
                'display_order' => 1,
                'content' => ['heading_en' => 'Updated Hero Title For Gosika'],
            ])
            ->assertRedirect();

        $this->get('/')
            ->assertStatus(200)
            ->assertSee('Updated Hero Title For Gosika');
    }

    public function test_admin_can_remove_hero_background_and_mascot_images(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $hero = WebsiteSection::where('section_key', 'hero')->firstOrFail();
        $backgroundPath = 'website/sections/hero-background.jpg';
        $mascotPath = 'website/sections/hero-mascot.png';
        Storage::disk('public')->put($backgroundPath, 'background');
        Storage::disk('public')->put($mascotPath, 'mascot');

        $hero->update([
            'background_image' => $backgroundPath,
            'mascot_image' => $mascotPath,
        ]);
        \App\Models\WebsiteSetting::current()->update([
            'hero_background_path' => $backgroundPath,
            'hero_mascot_path' => $mascotPath,
        ]);

        $this->actingAs($admin)
            ->post("/website-management/sections/{$hero->id}", [
                'remove_background_image' => true,
                'remove_mascot_image' => true,
                'is_visible' => true,
                'display_order' => $hero->display_order,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $hero->refresh();
        $settings = \App\Models\WebsiteSetting::current();

        $this->assertNull($hero->background_image);
        $this->assertNull($hero->mascot_image);
        $this->assertNull($settings->hero_background_path);
        $this->assertNull($settings->hero_mascot_path);
        Storage::disk('public')->assertMissing($backgroundPath);
        Storage::disk('public')->assertMissing($mascotPath);
    }

    public function test_admin_can_edit_about_highlights_and_public_page_reflects_them(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $about = WebsiteSection::where('section_key', 'about_story')->firstOrFail();
        $stats = [
            ['label' => 'Projects Delivered', 'value' => '125+'],
            ['label' => 'Active Enterprise Clients', 'value' => '70+'],
            ['label' => 'Years of Excellence', 'value' => '7+'],
            ['label' => 'Support Availability', 'value' => '24/7'],
        ];

        $this->actingAs($admin)
            ->post("/website-management/sections/{$about->id}", [
                'content_json' => array_merge($about->content_json, ['stats' => $stats]),
                'is_visible' => true,
                'display_order' => $about->display_order,
            ])
            ->assertRedirect();

        $this->get('/about')
            ->assertOk()
            ->assertSee('125+')
            ->assertSee('70+')
            ->assertSee('7+')
            ->assertSee('Support Availability');
    }

    public function test_published_services_appear_publicly_and_draft_services_do_not(): void
    {
        WebsiteService::create([
            'title' => 'Draft Hidden Service',
            'slug' => 'draft-hidden-service',
            'short_description' => 'Should not appear',
            'status' => 'draft',
            'display_order' => 99,
        ]);

        WebsiteService::create([
            'title' => 'Public Visible Service',
            'slug' => 'public-visible-service',
            'short_description' => 'Should appear',
            'status' => 'published',
            'display_order' => 1,
        ]);

        $this->get('/services')
            ->assertStatus(200)
            ->assertSee('Public Visible Service')
            ->assertDontSee('Draft Hidden Service');

        $this->get('/services/draft-hidden-service')->assertStatus(404);
        $this->get('/services/public-visible-service')->assertStatus(200);
    }

    public function test_only_published_blog_posts_are_publicly_accessible(): void
    {
        $cat = BlogCategory::firstOrFail();

        BlogPost::create([
            'blog_category_id' => $cat->id,
            'title' => 'Secret Draft Article',
            'slug' => 'secret-draft-article',
            'content' => 'Draft content',
            'status' => 'draft',
        ]);

        BlogPost::create([
            'blog_category_id' => $cat->id,
            'title' => 'Published Tech Article',
            'slug' => 'published-tech-article',
            'content' => 'Live content',
            'status' => 'published',
            'published_at' => now()->subMinute(),
        ]);

        $this->get('/blog')
            ->assertStatus(200)
            ->assertSee('Published Tech Article')
            ->assertDontSee('Secret Draft Article');

        $this->get('/blog/secret-draft-article')->assertStatus(404);
        $this->get('/blog/published-tech-article')->assertStatus(200);
    }

    public function test_public_enquiry_creates_oms_enquiry_and_notification(): void
    {
        $this->post('/enquiry', [
            'name' => 'Sita Sharma',
            'email' => 'sita@example.com',
            'phone' => '9800000001',
            'company' => 'Everest Traders',
            'interested_service' => 'ERP & Business Management',
            'form_type' => 'contact_us',
            'message' => 'We need an OMS and accounting system.',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseHas('website_enquiries', [
            'email' => 'sita@example.com',
            'status' => 'new',
        ]);

        $this->assertTrue(
            Notification::where('title', 'like', '%Website Enquiry%')->exists()
        );
    }

    public function test_honeypot_silently_ignores_spam_enquiries(): void
    {
        $this->post('/enquiry', [
            'name' => 'Spam Bot',
            'email' => 'bot@spam.com',
            'message' => 'Buy links',
            'website_url_hp' => 'http://spam.com',
        ])->assertRedirect();

        $this->assertDatabaseMissing('website_enquiries', [
            'email' => 'bot@spam.com',
        ]);
    }

    public function test_newsletter_prevents_duplicate_active_subscriptions(): void
    {
        $this->post('/newsletter/subscribe', [
            'email' => 'news@example.com',
            'consent_given' => true,
        ])->assertRedirect();

        $this->assertDatabaseHas('newsletter_subscribers', [
            'email' => 'news@example.com',
            'status' => 'active',
        ]);

        $this->post('/newsletter/subscribe', [
            'email' => 'news@example.com',
            'consent_given' => true,
        ])->assertRedirect();

        $this->assertEquals(1, NewsletterSubscriber::where('email', 'news@example.com')->count());
    }

    public function test_career_application_uploads_cv_to_private_disk(): void
    {
        Storage::fake('local');
        $job = JobPosting::where('status', 'open')->firstOrFail();

        $this->post("/careers/{$job->slug}/apply", [
            'applicant_name' => 'Ram Bahadur',
            'email' => 'ram@example.com',
            'phone' => '9812345678',
            'cover_letter' => 'Experienced Laravel developer.',
            'cv' => UploadedFile::fake()->createWithContent('ram-cv.pdf', "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF"),
        ])->assertRedirect()->assertSessionHasNoErrors();

        $app = JobApplication::where('email', 'ram@example.com')->firstOrFail();
        Storage::disk('local')->assertExists($app->cv_path);
    }

    public function test_rbac_permissions_restrict_non_authorized_users_and_allow_permitted_users(): void
    {
        $unauthorized = User::factory()->create([
            'role' => 'staff',
            'permissions' => [],
        ]);

        $permitted = User::factory()->create([
            'role' => 'staff',
            'permissions' => ['website.view', 'website.enquiries.view'],
        ]);

        $this->actingAs($unauthorized)
            ->get('/website-management/dashboard')
            ->assertStatus(403);

        $this->actingAs($permitted)
            ->get('/website-management/dashboard')
            ->assertStatus(200);

        $this->actingAs($permitted)
            ->get('/website-management/enquiries')
            ->assertStatus(200);

        $this->actingAs($permitted)
            ->get('/website-management/settings')
            ->assertStatus(403);
    }

    public function test_admin_can_convert_enquiry_into_oms_project(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $enquiry = WebsiteEnquiry::create([
            'name' => 'Hari Prasad',
            'email' => 'hari@example.com',
            'company' => 'Himalaya Mart',
            'interested_service' => 'Custom Software',
            'form_type' => 'quote',
            'message' => 'Build custom POS',
            'status' => 'new',
        ]);

        $this->actingAs($admin)
            ->post("/website-management/enquiries/{$enquiry->id}/convert-project", [
                'project_name' => 'Himalaya Mart POS',
                'budget' => 250000,
                'start_date' => '2026-12-01',
            ])
            ->assertRedirect();

        $enquiry->refresh();
        $this->assertEquals('converted', $enquiry->status);
        $this->assertNotNull($enquiry->converted_project_id);
        $this->assertTrue(Project::where('id', $enquiry->converted_project_id)->exists());
    }

    public function test_admin_can_configure_website_images_from_settings(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->post('/website-management/settings', [
                'company_name' => 'Gosika Infosys Pvt. Ltd.',
                'logo_file' => UploadedFile::fake()->image('logo.png', 200, 80),
                'favicon_file' => UploadedFile::fake()->image('favicon.png', 64, 64),
                'hero_background_file' => UploadedFile::fake()->image('hero.jpg', 1200, 600),
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $setting = \App\Models\WebsiteSetting::current();
        $this->assertNotNull($setting->logo_path);
        $this->assertNotNull($setting->favicon_path);
        $this->assertNotNull($setting->hero_background_path);
        Storage::disk('public')->assertExists($setting->logo_path);
        Storage::disk('public')->assertExists($setting->hero_background_path);

        // Hero section should stay synchronized
        $hero = WebsiteSection::where('section_key', 'hero')->firstOrFail();
        $this->assertEquals($setting->hero_background_path, $hero->background_image);
    }
}
