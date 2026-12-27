<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CourseLesson extends Model
{
    protected $fillable = [
        'module_id', 'title', 'description', 'theory_content', 'practical_instructions',
        'attachments', 'estimated_duration', 'sequence',
    ];
    protected $casts = ['attachments' => 'array'];
}
