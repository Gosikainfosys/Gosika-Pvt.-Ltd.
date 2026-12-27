<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Course extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'course_code', 'name', 'course_category_id', 'level', 'description', 'objectives',
        'cover_image', 'duration', 'duration_unit', 'total_classes', 'class_duration_minutes',
        'total_training_hours', 'course_fee', 'admission_fee', 'minimum_enrollment_requirements',
        'prerequisites', 'practical_requirements', 'assessment_configuration',
        'certificate_eligibility_rules', 'status', 'created_by',
    ];

    protected $casts = [
        'duration' => 'decimal:2',
        'total_classes' => 'integer',
        'class_duration_minutes' => 'integer',
        'total_training_hours' => 'decimal:2',
        'course_fee' => 'decimal:2',
        'admission_fee' => 'decimal:2',
        'assessment_configuration' => 'array',
        'certificate_eligibility_rules' => 'array',
    ];
    protected $appends = ['cover_image_url'];

    public function getCoverImageUrlAttribute(): ?string
    {
        return $this->cover_image
            ? Storage::disk('public')->url($this->cover_image)
            : null;
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(CourseCategory::class, 'course_category_id');
    }

    public function syllabusVersions(): HasMany
    {
        return $this->hasMany(CourseSyllabusVersion::class);
    }

    public function batches(): HasMany
    {
        return $this->hasMany(Batch::class);
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }
}
