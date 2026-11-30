<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WebsiteService extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'short_description',
        'detailed_description',
        'features',
        'benefits',
        'icon',
        'icon_bg',
        'icon_color',
        'image',
        'related_images',
        'seo_title',
        'seo_description',
        'is_featured',
        'status',
        'display_order',
        'created_by',
    ];

    protected $casts = [
        'features' => 'array',
        'benefits' => 'array',
        'related_images' => 'array',
        'is_featured' => 'boolean',
        'display_order' => 'integer',
    ];

    protected $appends = ['image_url', 'icon_url'];

    public function getImageUrlAttribute(): ?string
    {
        if (!$this->image) {
            return null;
        }
        return str_starts_with($this->image, '/') || str_starts_with($this->image, 'http')
            ? $this->image
            : asset('storage/' . $this->image);
    }

    public function getIconUrlAttribute(): ?string
    {
        if (!$this->icon || (!str_contains($this->icon, '/') && !str_contains($this->icon, '.'))) {
            return null;
        }
        return str_starts_with($this->icon, '/') || str_starts_with($this->icon, 'http')
            ? $this->icon
            : asset('storage/' . $this->icon);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
