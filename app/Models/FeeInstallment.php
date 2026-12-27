<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FeeInstallment extends Model
{
    protected $fillable = ['enrollment_id', 'title', 'amount', 'due_date', 'paid_amount', 'status'];
    protected $casts = ['due_date' => 'date', 'amount' => 'decimal:2', 'paid_amount' => 'decimal:2'];
}
