<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentPayment extends Model
{
    protected $fillable = [
        'payment_reference', 'enrollment_id', 'amount', 'payment_date', 'payment_method',
        'reference_no', 'notes', 'status', 'idempotency_key', 'created_by',
    ];
    protected $casts = ['payment_date' => 'date', 'amount' => 'decimal:2'];

    public function enrollment(): BelongsTo
    {
        return $this->belongsTo(Enrollment::class);
    }
}
