<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CourseModule extends Model
{
    protected $fillable = [
        'syllabus_version_id', 'title', 'description', 'learning_objectives',
        'sequence', 'estimated_hours', 'theory_hours', 'practical_hours',
    ];
    protected $casts = ['learning_objectives' => 'array'];

    public function lessons(): HasMany
    {
        return $this->hasMany(CourseLesson::class, 'module_id')->orderBy('sequence');
    }
}
