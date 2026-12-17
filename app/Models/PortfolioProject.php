<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PortfolioProject extends Model
{
    protected $fillable = [
        'project_name',
        'slug',
        'client_name',
        'project_type',
        'category',
        'description',
        'technologies',
        'thumbnail',
        'gallery_images',
        'project_url',
        'completion_date',
        'is_featured',
        'status',
        'display_order',
        'oms_project_id',
    ];

    protected $casts = [
        'technologies' => 'array',
        'gallery_images' => 'array',
        'completion_date' => 'date',
        'is_featured' => 'boolean',
        'display_order' => 'integer',
    ];

    protected $appends = ['thumbnail_url'];

    public function getThumbnailUrlAttribute(): ?string
    {
        if (!$this->thumbnail) {
            return null;
        }
        return str_starts_with($this->thumbnail, '/') || str_starts_with($this->thumbnail, 'http')
            ? $this->thumbnail
            : asset('storage/' . $this->thumbnail);
    }

    public function omsProject(): BelongsTo
    {
        return $this->belongsTo(Project::class, 'oms_project_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
