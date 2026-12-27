<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Batch extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'batch_code', 'course_id', 'name', 'primary_instructor_id', 'start_date', 'end_date',
        'weekly_schedule', 'class_start_time', 'class_end_time', 'classroom', 'capacity', 'status',
    ];
    protected $casts = ['start_date' => 'date', 'end_date' => 'date', 'weekly_schedule' => 'array'];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function primaryInstructor(): BelongsTo
    {
        return $this->belongsTo(Instructor::class, 'primary_instructor_id');
    }

    public function students(): HasMany
    {
        return $this->hasMany(BatchStudent::class);
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(ClassSession::class);
    }
}
