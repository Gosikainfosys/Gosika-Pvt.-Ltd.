<?php

namespace App\Models;

use App\Notifications\BrandedPasswordResetNotification;
use Database\Factories\UserFactory;
use Illuminate\Auth\MustVerifyEmail as MustVerifyEmailTrait;
use Illuminate\Contracts\Auth\MustVerifyEmail as MustVerifyEmailContract;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements MustVerifyEmailContract
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, MustVerifyEmailTrait, Notifiable;

    public const WEBSITE_PERMISSIONS = [
        'website.view' => 'Website View',
        'website.content.manage' => 'Website Content Manage',
        'website.blog.manage' => 'Blog Manage',
        'website.services.manage' => 'Services Manage',
        'website.portfolio.manage' => 'Portfolio Manage',
        'website.enquiries.view' => 'Enquiries View',
        'website.enquiries.manage' => 'Enquiries Manage',
        'website.career.manage' => 'Career Manage',
        'website.seo.manage' => 'SEO Manage',
        'website.settings.manage' => 'Website Settings Manage',
    ];

    public const TRAINING_PERMISSIONS = [
        'training.view' => 'Training View',
        'training.courses.manage' => 'Courses Manage',
        'training.students.manage' => 'Students Manage',
        'training.admissions.manage' => 'Admissions Manage',
        'training.batches.manage' => 'Batches Manage',
        'training.attendance.manage' => 'Attendance Manage',
        'training.fees.manage' => 'Fees Manage',
        'training.exams.manage' => 'Examinations Manage',
        'training.certificates.manage' => 'Certificates Manage',
        'training.reports.view' => 'Training Reports View',
        'training.settings.manage' => 'Training Settings Manage',
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'permissions',
        'avatar',
        'phone',
        'status',
    ];

    protected $appends = ['avatar_url'];

    public function getAvatarUrlAttribute(): ?string
    {
        return $this->avatar ? asset('storage/'.$this->avatar) : null;
    }

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'permissions' => 'array',
        ];
    }

    public function hasPermission(string $permission): bool
    {
        if ($this->role === 'admin') {
            return true;
        }

        $permissions = $this->permissions ?? [];

        return in_array($permission, $permissions, true);
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new BrandedPasswordResetNotification($token));
    }
}
