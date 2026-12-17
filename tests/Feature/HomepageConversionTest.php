<?php

namespace Tests\Feature;

use App\Models\WebsiteTestimonial;
use App\Models\PortfolioProject;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomepageConversionTest extends TestCase
{
    use RefreshDatabase;

    public function test_project_timeline_is_validated_and_saved_with_website_enquiry(): void
    {
        $this->post('/enquiry', [
            'name' => 'Asha Rai',
            'email' => 'asha@example.com',
            'company' => 'Example Business',
            'interested_service' => 'Custom Software Development',
            'project_timeline' => 'Within 1-3 months',
            'message' => 'We would like to discuss a business application.',
            'form_type' => 'get_quote',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $this->assertDatabaseHas('website_enquiries', [
            'email' => 'asha@example.com',
            'project_timeline' => 'Within 1-3 months',
        ]);
    }

    public function test_unconfirmed_testimonials_are_not_publicly_published(): void
    {
        WebsiteTestimonial::create([
            'client_name' => 'Unconfirmed Example',
            'content' => 'This feedback has no recorded publishing permission.',
            'rating' => 5,
            'is_published' => true,
            'permission_confirmed' => false,
        ]);
        WebsiteTestimonial::create([
            'client_name' => 'Permission Confirmed',
            'content' => 'This feedback has approved publishing permission.',
            'rating' => 5,
            'is_published' => true,
            'permission_confirmed' => true,
        ]);

        $this->assertSame(
            ['Permission Confirmed'],
            WebsiteTestimonial::published()->pluck('client_name')->all()
        );
    }

    public function test_homepage_uses_classified_featured_work_and_only_permissioned_testimonials(): void
    {
        PortfolioProject::create([
            'project_name' => 'GOSIKA Demo Platform',
            'slug' => 'gosika-demo-platform',
            'project_type' => 'demonstration',
            'description' => 'A published demonstration project.',
            'status' => 'published',
            'is_featured' => true,
        ]);
        WebsiteTestimonial::create([
            'client_name' => 'Consent pending',
            'content' => 'Not approved for publication.',
            'rating' => 5,
            'is_published' => true,
            'permission_confirmed' => false,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Home')
                ->has('featuredProjects', 1)
                ->has('testimonials', 0)
            );
    }

    public function test_quote_enquiry_requires_a_service_selection(): void
    {
        $this->from('/')
            ->post('/enquiry', [
                'name' => 'Asha Rai',
                'email' => 'asha@example.com',
                'message' => 'I want to discuss a business application.',
                'form_type' => 'get_quote',
            ])
            ->assertRedirect('/')
            ->assertSessionHasErrors('interested_service');
    }
}
