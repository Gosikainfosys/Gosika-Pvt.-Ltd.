<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TrainingSetting extends Model
{
    protected $fillable = [
        'student_id_format', 'admission_number_format', 'certificate_number_format',
        'default_admission_fee', 'minimum_attendance_percentage',
        'grading_rules', 'certificate_eligibility_rules',
    ];
    protected $casts = [
        'default_admission_fee' => 'decimal:2',
        'minimum_attendance_percentage' => 'decimal:2',
        'grading_rules' => 'array',
        'certificate_eligibility_rules' => 'array',
    ];

    public static function current(): self
    {
        return static::query()->firstOrCreate([], [
            'student_id_format' => 'GOS-STU-{YEAR}-{NUMBER}',
            'admission_number_format' => 'GOS-ADM-{YEAR}-{NUMBER}',
            'certificate_number_format' => 'GOS-CERT-{YEAR}-{NUMBER}',
            'default_admission_fee' => 500,
            'minimum_attendance_percentage' => 75,
        ]);
    }
}
