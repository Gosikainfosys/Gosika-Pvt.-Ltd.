<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BlogPost extends Model
{
    protected $fillable = [
        'blog_category_id',
        'author_id',
        'title',
        'slug',
        'excerpt',
        'content',
        'featured_image',
        'tags',
        'status',
        'published_at',
        'is_featured',
        'is_popular',
        'views_count',
        'seo_title',
        'seo_description',
        'og_image',
    ];

    protected $casts = [
        'tags' => 'array',
        'published_at' => 'datetime',
        'is_featured' => 'boolean',
        'is_popular' => 'boolean',
        'views_count' => 'integer',
    ];

    protected $appends = ['featured_image_url', 'og_image_url'];

    public function getFeaturedImageUrlAttribute(): ?string
    {
        if (!$this->featured_image) {
            return null;
        }
        return str_starts_with($this->featured_image, '/') || str_starts_with($this->featured_image, 'http')
            ? $this->featured_image
            : asset('storage/' . $this->featured_image);
    }

    public function getOgImageUrlAttribute(): ?string
    {
        if (!$this->og_image) {
            return $this->featured_image_url;
        }
        return str_starts_with($this->og_image, '/') || str_starts_with($this->og_image, 'http')
            ? $this->og_image
            : asset('storage/' . $this->og_image);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(BlogCategory::class, 'blog_category_id');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where(function ($q) {
            $q->where('status', 'published')
              ->orWhere(function ($sq) {
                  $sq->where('status', 'scheduled')
                     ->where('published_at', '<=', now());
              });
        });
    }
}
