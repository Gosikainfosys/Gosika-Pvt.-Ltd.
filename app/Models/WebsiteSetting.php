<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteSetting extends Model
{
    protected $fillable = [
        'company_name',
        'tagline',
        'logo_path',
        'footer_logo_path',
        'favicon_path',
        'hero_background_path',
        'hero_mascot_path',
        'default_og_image_path',
        'address',
        'phone',
        'secondary_phone',
        'email',
        'support_email',
        'website_url',
        'google_maps_embed',
        'google_maps_link',
        'business_hours',
        'footer_description',
        'copyright_text',
        'social_links',
        'header_cta_text',
        'header_cta_url',
        'default_seo_title',
        'default_seo_description',
        'robots_txt_custom',
        'maintenance_mode',
    ];

    protected $casts = [
        'social_links' => 'array',
        'maintenance_mode' => 'boolean',
    ];

    protected $appends = [
        'logo_url',
        'footer_logo_url',
        'favicon_url',
        'hero_background_url',
        'hero_mascot_url',
        'default_og_image_url',
    ];

    private function resolveImageUrl(?string $path): ?string
    {
        if (!$path) {
            return null;
        }
        return str_starts_with($path, '/') || str_starts_with($path, 'http')
            ? $path
            : asset('storage/' . $path);
    }

    public function getLogoUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->logo_path);
    }

    public function getFooterLogoUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->footer_logo_path);
    }

    public function getFaviconUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->favicon_path);
    }

    public function getHeroBackgroundUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->hero_background_path);
    }

    public function getHeroMascotUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->hero_mascot_path);
    }

    public function getDefaultOgImageUrlAttribute(): ?string
    {
        return $this->resolveImageUrl($this->default_og_image_path);
    }

    public static function current(): self
    {
        $company = CompanySetting::first();

        return static::firstOrCreate([], [
            'company_name' => $company?->company_name ?: 'Gosika Infosys Pvt. Ltd.',
            'tagline' => 'Innovating Today, Empowering Tomorrow',
            'hero_background_path' => '/images/hero-bg.jpg',
            'address' => $company?->address ?: 'Gramthan-07, Morang, Nepal',
            'phone' => $company?->phone ?: '980-8893880',
            'email' => $company?->email ?: 'info@gosika.com.np',
            'website_url' => $company?->website ?: 'https://gosika.com.np',
            'business_hours' => 'Sun - Fri: 9:30 AM - 6:00 PM',
            'footer_description' => 'Innovating Today, Empowering Tomorrow. Delivering smart digital solutions, ERP systems, and custom software across Nepal.',
            'copyright_text' => '© ' . date('Y') . ' Gosika Infosys Pvt. Ltd. All rights reserved.',
            'social_links' => [
                'facebook' => 'https://facebook.com',
                'linkedin' => 'https://linkedin.com',
                'youtube' => 'https://youtube.com',
                'twitter' => 'https://x.com',
            ],
            'header_cta_text' => 'Get a Quote',
            'header_cta_url' => '/contact?type=get_quote',
            'default_seo_title' => 'Gosika Infosys Pvt. Ltd. | Comprehensive IT Solutions & ERP in Nepal',
            'default_seo_description' => 'Gosika Infosys Pvt. Ltd. provides custom software development, web & mobile apps, cloud solutions, and Gosika ERP for businesses across Nepal.',
        ]);
    }
}
