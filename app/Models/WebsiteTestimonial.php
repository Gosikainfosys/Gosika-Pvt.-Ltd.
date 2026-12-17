<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class WebsiteTestimonial extends Model
{
    protected $fillable = [
        'client_name',
        'designation',
        'company',
        'client_photo',
        'content',
        'rating',
        'is_published',
        'permission_confirmed',
        'display_order',
    ];

    protected $casts = [
        'rating' => 'integer',
        'is_published' => 'boolean',
        'permission_confirmed' => 'boolean',
        'display_order' => 'integer',
    ];

    protected $appends = ['client_photo_url'];

    public function getClientPhotoUrlAttribute(): ?string
    {
        if (!$this->client_photo) {
            return null;
        }
        return str_starts_with($this->client_photo, '/') || str_starts_with($this->client_photo, 'http')
            ? $this->client_photo
            : asset('storage/' . $this->client_photo);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true)->where('permission_confirmed', true);
    }
}
