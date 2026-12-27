<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('training_settings', function (Blueprint $table) {
            $table->id();
            $table->string('student_id_format')->default('GOS-STU-{YEAR}-{NUMBER}');
            $table->string('admission_number_format')->default('GOS-ADM-{YEAR}-{NUMBER}');
            $table->string('certificate_number_format')->default('GOS-CERT-{YEAR}-{NUMBER}');
            $table->decimal('default_admission_fee', 12, 2)->default(500);
            $table->decimal('minimum_attendance_percentage', 5, 2)->default(75);
            $table->json('grading_rules')->nullable();
            $table->json('certificate_eligibility_rules')->nullable();
            $table->timestamps();
        });

        Schema::create('course_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->unsignedInteger('display_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->string('course_code')->unique();
            $table->string('name');
            $table->foreignId('course_category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('level')->default('beginner');
            $table->text('description')->nullable();
            $table->text('objectives')->nullable();
            $table->string('cover_image')->nullable();
            $table->unsignedInteger('duration')->default(1);
            $table->string('duration_unit')->default('months');
            $table->unsignedInteger('total_classes')->default(0);
            $table->unsignedInteger('class_duration_minutes')->default(60);
            $table->decimal('total_training_hours', 8, 2)->default(0);
            $table->decimal('course_fee', 12, 2)->default(0);
            $table->decimal('admission_fee', 12, 2)->default(0);
            $table->text('minimum_enrollment_requirements')->nullable();
            $table->text('prerequisites')->nullable();
            $table->text('practical_requirements')->nullable();
            $table->json('assessment_configuration')->nullable();
            $table->json('certificate_eligibility_rules')->nullable();
            $table->string('status')->default('active');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            $table->index(['name', 'status']);
        });

        Schema::create('course_syllabus_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version')->default(1);
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->string('status')->default('draft');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['course_id', 'version']);
        });

        Schema::create('course_modules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('syllabus_version_id')->constrained('course_syllabus_versions')->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->json('learning_objectives')->nullable();
            $table->unsignedInteger('sequence')->default(0);
            $table->decimal('estimated_hours', 8, 2)->default(0);
            $table->decimal('theory_hours', 8, 2)->default(0);
            $table->decimal('practical_hours', 8, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('course_lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('module_id')->constrained('course_modules')->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->longText('theory_content')->nullable();
            $table->text('practical_instructions')->nullable();
            $table->json('attachments')->nullable();
            $table->decimal('estimated_duration', 8, 2)->default(0);
            $table->unsignedInteger('sequence')->default(0);
            $table->timestamps();
        });

        Schema::create('instructors', function (Blueprint $table) {
            $table->id();
            $table->string('instructor_id')->unique();
            $table->foreignId('employee_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('photo')->nullable();
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->text('qualifications')->nullable();
            $table->json('specializations')->nullable();
            $table->string('employment_status')->default('active');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('instructor_courses', function (Blueprint $table) {
            $table->foreignId('instructor_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->primary(['instructor_id', 'course_id']);
        });

        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('student_id')->unique();
            $table->string('full_name');
            $table->string('profile_photo')->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('gender')->nullable();
            $table->string('mobile')->index();
            $table->string('email')->nullable()->index();
            $table->text('permanent_address')->nullable();
            $table->text('current_address')->nullable();
            $table->string('guardian_name')->nullable();
            $table->string('guardian_mobile')->nullable();
            $table->string('education_qualification')->nullable();
            $table->text('previous_experience')->nullable();
            $table->date('registration_date');
            $table->string('status')->default('active');
            $table->text('internal_notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('student_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->string('category');
            $table->string('name');
            $table->string('path');
            $table->string('mime_type');
            $table->unsignedBigInteger('size');
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('student_inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('inquiry_number')->unique();
            $table->string('student_name');
            $table->string('contact_number');
            $table->foreignId('course_id')->nullable()->constrained()->nullOnDelete();
            $table->date('inquiry_date');
            $table->string('source')->default('walk-in');
            $table->date('follow_up_date')->nullable();
            $table->foreignId('assigned_employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->string('status')->default('new');
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('batches', function (Blueprint $table) {
            $table->id();
            $table->string('batch_code')->unique();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->foreignId('primary_instructor_id')->nullable()->constrained('instructors')->nullOnDelete();
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->json('weekly_schedule')->nullable();
            $table->time('class_start_time')->nullable();
            $table->time('class_end_time')->nullable();
            $table->string('classroom')->nullable();
            $table->unsignedInteger('capacity')->default(30);
            $table->string('status')->default('planned');
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('batch_students', function (Blueprint $table) {
            $table->id();
            $table->foreignId('batch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->date('assigned_at');
            $table->string('status')->default('active');
            $table->unique(['batch_id', 'student_id']);
        });

        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->string('admission_number')->unique();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->foreignId('batch_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('syllabus_version_id')->nullable()->constrained('course_syllabus_versions')->nullOnDelete();
            $table->date('enrollment_date');
            $table->decimal('course_fee_snapshot', 12, 2);
            $table->decimal('admission_fee_snapshot', 12, 2);
            $table->decimal('duration_snapshot', 8, 2)->default(0);
            $table->string('duration_unit_snapshot')->default('months');
            $table->json('course_snapshot')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
        });

        Schema::create('class_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('batch_id')->constrained()->cascadeOnDelete();
            $table->foreignId('instructor_id')->nullable()->constrained()->nullOnDelete();
            $table->date('session_date');
            $table->time('start_time');
            $table->time('end_time');
            $table->string('topic')->nullable();
            $table->string('status')->default('scheduled');
            $table->timestamps();
            $table->index(['batch_id', 'session_date']);
        });

        Schema::create('attendance_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_session_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->string('status');
            $table->text('remarks')->nullable();
            $table->foreignId('marked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['class_session_id', 'student_id']);
        });

        Schema::create('enrollment_fee_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
            $table->decimal('gross_course_fee', 12, 2)->default(0);
            $table->decimal('admission_fee', 12, 2)->default(0);
            $table->decimal('additional_charges', 12, 2)->default(0);
            $table->decimal('discount', 12, 2)->default(0);
            $table->decimal('net_payable', 12, 2)->default(0);
            $table->decimal('amount_paid', 12, 2)->default(0);
            $table->decimal('remaining_balance', 12, 2)->default(0);
            $table->string('status')->default('pending');
            $table->timestamps();
            $table->unique('enrollment_id');
        });

        Schema::create('fee_installments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->decimal('amount', 12, 2);
            $table->date('due_date');
            $table->decimal('paid_amount', 12, 2)->default(0);
            $table->string('status')->default('pending');
            $table->timestamps();
        });

        Schema::create('student_payments', function (Blueprint $table) {
            $table->id();
            $table->string('payment_reference')->unique();
            $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 12, 2);
            $table->date('payment_date');
            $table->string('payment_method');
            $table->string('reference_no')->nullable();
            $table->text('notes')->nullable();
            $table->string('status')->default('completed');
            $table->string('idempotency_key')->nullable()->unique();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('examinations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->foreignId('batch_id')->nullable()->constrained()->nullOnDelete();
            $table->string('exam_type')->default('theory');
            $table->date('exam_date');
            $table->decimal('maximum_marks', 8, 2);
            $table->decimal('pass_marks', 8, 2);
            $table->decimal('theory_weight', 5, 2)->default(100);
            $table->decimal('practical_weight', 5, 2)->default(0);
            $table->string('status')->default('draft');
            $table->foreignId('examiner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('student_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('examination_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->decimal('obtained_marks', 8, 2);
            $table->decimal('total_marks', 8, 2);
            $table->decimal('theory_marks', 8, 2)->default(0);
            $table->decimal('practical_marks', 8, 2)->default(0);
            $table->decimal('percentage', 5, 2);
            $table->string('grade')->nullable();
            $table->string('result');
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->unique(['examination_id', 'student_id']);
        });

        Schema::create('certificate_templates', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('certificate_type')->default('course_completion');
            $table->string('orientation')->default('landscape');
            $table->json('configuration');
            $table->unsignedInteger('version')->default(1);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('certificates', function (Blueprint $table) {
            $table->id();
            $table->string('certificate_number')->unique();
            $table->string('verification_code')->unique();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('enrollment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('template_id')->nullable()->constrained('certificate_templates')->nullOnDelete();
            $table->date('completion_date');
            $table->date('issue_date');
            $table->string('status')->default('issued');
            $table->string('pdf_path')->nullable();
            $table->foreignId('issued_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('issued_at')->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->text('revocation_reason')->nullable();
            $table->timestamps();
            $table->unique('enrollment_id');
        });

        Schema::create('training_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action');
            $table->string('entity_type');
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('before')->nullable();
            $table->json('after')->nullable();
            $table->string('ip_address')->nullable();
            $table->timestamps();
            $table->index(['entity_type', 'entity_id']);
        });
    }

    public function down(): void
    {
        foreach ([
            'training_audit_logs', 'certificates', 'certificate_templates', 'student_results',
            'examinations', 'student_payments', 'fee_installments', 'enrollment_fee_accounts',
            'attendance_records', 'class_sessions', 'enrollments', 'batch_students', 'batches',
            'student_inquiries', 'student_documents', 'students', 'instructor_courses',
            'instructors', 'course_lessons', 'course_modules', 'course_syllabus_versions',
            'courses', 'course_categories', 'training_settings',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
