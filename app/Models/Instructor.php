<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Instructor extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'instructor_id', 'employee_id', 'name', 'photo', 'email', 'phone',
        'qualifications', 'specializations', 'employment_status',
    ];
    protected $casts = ['specializations' => 'array'];

    public function courses(): BelongsToMany
    {
        return $this->belongsToMany(Course::class, 'instructor_courses');
    }
}
