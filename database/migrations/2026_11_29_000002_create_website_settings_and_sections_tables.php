<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_settings', function (Blueprint $table) {
            $table->id();
            $table->string('company_name')->default('Gosika Infosys Pvt. Ltd.');
            $table->string('tagline')->default('Innovating Today, Empowering Tomorrow');
            $table->string('logo_path')->nullable();
            $table->string('footer_logo_path')->nullable();
            $table->string('address')->nullable();
            $table->string('phone')->nullable();
            $table->string('secondary_phone')->nullable();
            $table->string('email')->nullable();
            $table->string('support_email')->nullable();
            $table->string('website_url')->nullable();
            $table->text('google_maps_embed')->nullable();
            $table->string('google_maps_link')->nullable();
            $table->string('business_hours')->nullable();
            $table->text('footer_description')->nullable();
            $table->string('copyright_text')->nullable();
            $table->json('social_links')->nullable();
            $table->string('header_cta_text')->default('Get a Quote');
            $table->string('header_cta_url')->default('/contact?type=get_quote');
            $table->string('default_seo_title')->nullable();
            $table->text('default_seo_description')->nullable();
            $table->text('robots_txt_custom')->nullable();
            $table->boolean('maintenance_mode')->default(false);
            $table->timestamps();
        });

        Schema::create('website_sections', function (Blueprint $table) {
            $table->id();
            $table->string('section_key')->unique();
            $table->string('page')->default('home');
            $table->string('badge_text')->nullable();
            $table->string('title')->nullable();
            $table->string('title_ne')->nullable();
            $table->string('subtitle')->nullable();
            $table->text('description')->nullable();
            $table->string('primary_cta_text')->nullable();
            $table->string('primary_cta_url')->nullable();
            $table->string('secondary_cta_text')->nullable();
            $table->string('secondary_cta_url')->nullable();
            $table->string('background_image')->nullable();
            $table->string('mascot_image')->nullable();
            $table->json('content_json')->nullable();
            $table->boolean('is_visible')->default(true);
            $table->integer('display_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('website_sections');
        Schema::dropIfExists('website_settings');
    }
};
