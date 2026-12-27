<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentDocument extends Model
{
    protected $fillable = ['student_id', 'category', 'name', 'path', 'mime_type', 'size', 'uploaded_by'];
}
