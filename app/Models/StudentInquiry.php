<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentInquiry extends Model
{
    protected $fillable = [
        'inquiry_number', 'student_name', 'contact_number', 'course_id', 'inquiry_date',
        'source', 'follow_up_date', 'assigned_employee_id', 'status', 'notes',
    ];
    protected $casts = ['inquiry_date' => 'date', 'follow_up_date' => 'date'];

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function assignedEmployee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'assigned_employee_id');
    }
}
