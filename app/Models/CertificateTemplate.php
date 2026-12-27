<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CertificateTemplate extends Model
{
    protected $fillable = ['name', 'certificate_type', 'orientation', 'configuration', 'version', 'is_active'];
    protected $casts = ['configuration' => 'array', 'is_active' => 'boolean'];
}
