<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobApplication extends Model
{
    protected $fillable = [
        'job_posting_id',
        'applicant_name',
        'email',
        'phone',
        'cv_path',
        'cover_letter',
        'status',
        'internal_notes',
    ];

    protected $appends = ['cv_url'];

    public function getCvUrlAttribute(): ?string
    {
        return $this->cv_path ? route('website.careers.applications.cv', $this->id) : null;
    }

    public function jobPosting(): BelongsTo
    {
        return $this->belongsTo(JobPosting::class);
    }
}
