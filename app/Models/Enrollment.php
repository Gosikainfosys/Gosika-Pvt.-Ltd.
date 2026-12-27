<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Enrollment extends Model
{
    protected $fillable = [
        'admission_number', 'student_id', 'course_id', 'batch_id', 'syllabus_version_id',
        'enrollment_date', 'course_fee_snapshot', 'admission_fee_snapshot',
        'duration_snapshot', 'duration_unit_snapshot', 'course_snapshot', 'status',
    ];
    protected $casts = [
        'enrollment_date' => 'date',
        'course_fee_snapshot' => 'decimal:2',
        'admission_fee_snapshot' => 'decimal:2',
        'duration_snapshot' => 'decimal:2',
        'course_snapshot' => 'array',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(Batch::class);
    }

    public function feeAccount(): HasOne
    {
        return $this->hasOne(EnrollmentFeeAccount::class);
    }
}
