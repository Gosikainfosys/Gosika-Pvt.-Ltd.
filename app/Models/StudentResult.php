<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentResult extends Model
{
    protected $fillable = [
        'examination_id', 'student_id', 'obtained_marks', 'total_marks',
        'theory_marks', 'practical_marks', 'percentage', 'grade', 'result', 'remarks',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
