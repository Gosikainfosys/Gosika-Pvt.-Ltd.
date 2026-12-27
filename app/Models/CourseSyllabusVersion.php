<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CourseSyllabusVersion extends Model
{
    protected $fillable = ['course_id', 'version', 'title', 'description', 'status', 'created_by'];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function modules(): HasMany
    {
        return $this->hasMany(CourseModule::class, 'syllabus_version_id')->orderBy('sequence');
    }
}
