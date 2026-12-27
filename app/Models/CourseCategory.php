<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class CourseCategory extends Model
{
    use SoftDeletes;

    protected $fillable = ['name', 'slug', 'description', 'display_order', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }
}
