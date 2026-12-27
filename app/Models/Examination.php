<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Examination extends Model
{
    protected $fillable = [
        'name', 'course_id', 'batch_id', 'exam_type', 'exam_date', 'maximum_marks',
        'pass_marks', 'theory_weight', 'practical_weight', 'status', 'examiner_id',
    ];
    protected $casts = ['exam_date' => 'date'];

    public function results(): HasMany
    {
        return $this->hasMany(StudentResult::class);
    }
}
