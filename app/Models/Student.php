<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'student_id', 'full_name', 'profile_photo', 'date_of_birth', 'gender', 'mobile',
        'email', 'permanent_address', 'current_address', 'guardian_name', 'guardian_mobile',
        'education_qualification', 'previous_experience', 'registration_date', 'status', 'internal_notes',
    ];
    protected $casts = ['date_of_birth' => 'date', 'registration_date' => 'date'];

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function batchStudents(): HasMany
    {
        return $this->hasMany(BatchStudent::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(StudentDocument::class);
    }
}
