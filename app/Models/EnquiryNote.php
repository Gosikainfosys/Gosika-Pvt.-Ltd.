<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EnquiryNote extends Model
{
    protected $fillable = [
        'website_enquiry_id',
        'user_id',
        'note',
        'type',
    ];

    public function enquiry(): BelongsTo
    {
        return $this->belongsTo(WebsiteEnquiry::class, 'website_enquiry_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
