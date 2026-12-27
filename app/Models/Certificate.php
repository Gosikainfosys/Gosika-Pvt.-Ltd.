<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    protected $fillable = [
        'certificate_number', 'verification_code', 'student_id', 'enrollment_id', 'template_id',
        'completion_date', 'issue_date', 'status', 'pdf_path', 'issued_by', 'issued_at',
        'revoked_at', 'revocation_reason',
    ];
    protected $casts = ['completion_date' => 'date', 'issue_date' => 'date', 'issued_at' => 'datetime', 'revoked_at' => 'datetime'];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }
}
