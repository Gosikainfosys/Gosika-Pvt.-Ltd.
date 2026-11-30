<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteSeoPage extends Model
{
    protected $fillable = [
        'page_key',
        'page_title',
        'seo_title',
        'meta_description',
        'keywords',
        'canonical_url',
        'og_title',
        'og_description',
        'og_image',
        'robots_index',
        'structured_data_json',
    ];

    protected $casts = [
        'robots_index' => 'boolean',
        'structured_data_json' => 'array',
    ];

    protected $appends = ['og_image_url'];

    public function getOgImageUrlAttribute(): ?string
    {
        if (!$this->og_image) {
            return null;
        }
        return str_starts_with($this->og_image, '/') || str_starts_with($this->og_image, 'http')
            ? $this->og_image
            : asset('storage/' . $this->og_image);
    }
}
