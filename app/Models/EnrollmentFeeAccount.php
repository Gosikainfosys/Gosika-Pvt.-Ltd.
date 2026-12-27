<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EnrollmentFeeAccount extends Model
{
    protected $fillable = [
        'enrollment_id', 'gross_course_fee', 'admission_fee', 'additional_charges',
        'discount', 'net_payable', 'amount_paid', 'remaining_balance', 'status',
    ];
    protected $casts = [
        'gross_course_fee' => 'decimal:2', 'admission_fee' => 'decimal:2',
        'additional_charges' => 'decimal:2', 'discount' => 'decimal:2',
        'net_payable' => 'decimal:2', 'amount_paid' => 'decimal:2',
        'remaining_balance' => 'decimal:2',
    ];

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }
}
