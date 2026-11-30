<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_postings', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('slug')->unique();
            $table->foreignId('department_id')->nullable()->constrained('departments')->nullOnDelete();
            $table->string('department_name')->nullable();
            $table->string('employment_type')->default('full_time'); // full_time, part_time, contract, internship, remote
            $table->string('location')->default('Kathmandu / Morang, Nepal');
            $table->string('salary_range')->nullable();
            $table->longText('description');
            $table->longText('requirements')->nullable();
            $table->date('application_deadline')->nullable();
            $table->string('status')->default('open'); // draft, open, closed
            $table->timestamps();
        });

        Schema::create('job_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_posting_id')->constrained('job_postings')->cascadeOnDelete();
            $table->string('applicant_name');
            $table->string('email');
            $table->string('phone');
            $table->string('cv_path');
            $table->text('cover_letter')->nullable();
            $table->string('status')->default('received'); // received, shortlisted, interview, offered, hired, rejected
            $table->text('internal_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_applications');
        Schema::dropIfExists('job_postings');
    }
};
