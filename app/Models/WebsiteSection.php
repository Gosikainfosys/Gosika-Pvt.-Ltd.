<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteSection extends Model
{
    protected $fillable = [
        'section_key',
        'page',
        'badge_text',
        'title',
        'title_ne',
        'subtitle',
        'description',
        'primary_cta_text',
        'primary_cta_url',
        'secondary_cta_text',
        'secondary_cta_url',
        'background_image',
        'mascot_image',
        'content_json',
        'is_visible',
        'display_order',
    ];

    protected $casts = [
        'content_json' => 'array',
        'is_visible' => 'boolean',
        'display_order' => 'integer',
    ];

    protected $appends = ['background_image_url', 'mascot_image_url'];

    public function getBackgroundImageUrlAttribute(): ?string
    {
        if (!$this->background_image) {
            return null;
        }
        return str_starts_with($this->background_image, '/') || str_starts_with($this->background_image, 'http')
            ? $this->background_image
            : asset('storage/' . $this->background_image);
    }

    public function getMascotImageUrlAttribute(): ?string
    {
        if (!$this->mascot_image) {
            return null;
        }
        return str_starts_with($this->mascot_image, '/') || str_starts_with($this->mascot_image, 'http')
            ? $this->mascot_image
            : asset('storage/' . $this->mascot_image);
    }
}
