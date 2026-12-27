<?php

namespace App\Http\Controllers;

use App\Models\AttendanceRecord;
use App\Models\AuditLog;
use App\Models\Batch;
use App\Models\BatchStudent;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\ClassSession;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\Enrollment;
use App\Models\EnrollmentFeeAccount;
use App\Models\Examination;
use App\Models\FeeInstallment;
use App\Models\Student;
use App\Models\StudentInquiry;
use App\Models\StudentPayment;
use App\Models\StudentResult;
use App\Models\TrainingSetting;
use App\Services\TrainingNumberGenerator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TrainingController extends Controller
{
    public function dashboard()
    {
        $today = now()->toDateString();
        $monthStart = now()->startOfMonth();
        $stats = [
            'total_students' => Student::count(),
            'active_students' => Student::where('status', 'active')->count(),
            'new_admissions' => Enrollment::whereBetween('enrollment_date', [$monthStart, now()->endOfMonth()])->count(),
            'total_courses' => Course::count(),
            'active_courses' => Course::where('status', 'active')->count(),
            'active_batches' => Batch::where('status', 'active')->count(),
            'todays_classes' => ClassSession::whereDate('session_date', $today)->count(),
            'pending_fees' => (float) EnrollmentFeeAccount::sum('remaining_balance'),
            'monthly_collection' => (float) StudentPayment::where('status', 'completed')
                ->whereBetween('payment_date', [$monthStart, now()->endOfMonth()])->sum('amount'),
            'certificates_issued' => Certificate::where('status', 'issued')->count(),
        ];

        $admissions = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = now()->subMonths($i);
            $admissions[] = [
                'month' => $month->format('M Y'),
                'count' => Enrollment::whereYear('enrollment_date', $month->year)
                    ->whereMonth('enrollment_date', $month->month)->count(),
            ];
        }

        return Inertia::render('Training/Dashboard', [
            'stats' => $stats,
            'admissionsChart' => $admissions,
            'recentStudents' => Student::latest()->limit(8)->get(),
        ]);
    }

    public function courses(Request $request)
    {
        $query = Course::with('category');
        if ($request->filled('search')) {
            $search = $request->string('search');
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")
                ->orWhere('course_code', 'like', "%{$search}%"));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return Inertia::render('Training/Courses/Index', [
            'courses' => $query->latest()->paginate(15)->withQueryString(),
            'categories' => CourseCategory::where('is_active', true)->orderBy('display_order')->get(),
            'defaultAdmissionFee' => TrainingSetting::current()->default_admission_fee,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function storeCourse(Request $request)
    {
        $validated = $request->validate([
            'course_code' => ['required', 'string', 'max:50', 'unique:courses,course_code'],
            'name' => ['required', 'string', 'max:255'],
            'course_category_id' => ['nullable', 'exists:course_categories,id'],
            'level' => ['required', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'objectives' => ['nullable', 'string'],
            'duration' => ['required', 'numeric', 'min:0.01'],
            'duration_unit' => ['required', Rule::in(['days', 'weeks', 'months'])],
            'total_classes' => ['required', 'integer', 'min:0'],
            'class_duration_minutes' => ['required', 'integer', 'min:1'],
            'total_training_hours' => ['required', 'numeric', 'min:0'],
            'course_fee' => ['required', 'numeric', 'min:0'],
            'admission_fee' => ['nullable', 'numeric', 'min:0'],
            'minimum_enrollment_requirements' => ['nullable', 'string'],
            'prerequisites' => ['nullable', 'string'],
            'practical_requirements' => ['nullable', 'string'],
            'assessment_configuration' => ['nullable', 'array'],
            'certificate_eligibility_rules' => ['nullable', 'array'],
            'status' => ['required', Rule::in(['active', 'inactive', 'archived'])],
            'cover_image' => ['nullable', 'image', 'max:4096'],
        ]);

        if ($request->hasFile('cover_image')) {
            $coverImage = $request->file('cover_image')->store('training/courses', 'public');
            if (!$coverImage) {
                return back()->withErrors(['cover_image' => 'The cover image could not be saved. Please try again.'])->withInput();
            }
            $validated['cover_image'] = $coverImage;
        }
        $validated['admission_fee'] ??= TrainingSetting::current()->default_admission_fee;
        $validated['created_by'] = $request->user()->id;

        $course = Course::create($validated);
        AuditLog::log('create', 'training_course', $course->id, 'Created training course '.$course->name);
        return back()->with('success', 'Course created successfully.');
    }

    public function updateCourse(Request $request, Course $course)
    {
        $validated = $request->validate([
            'course_code' => ['required', 'string', 'max:50', Rule::unique('courses')->ignore($course->id)],
            'name' => ['required', 'string', 'max:255'],
            'course_category_id' => ['nullable', 'exists:course_categories,id'],
            'level' => ['required', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'objectives' => ['nullable', 'string'],
            'duration' => ['required', 'numeric', 'min:0.01'],
            'duration_unit' => ['required', Rule::in(['days', 'weeks', 'months'])],
            'total_classes' => ['required', 'integer', 'min:0'],
            'class_duration_minutes' => ['required', 'integer', 'min:1'],
            'total_training_hours' => ['required', 'numeric', 'min:0'],
            'course_fee' => ['required', 'numeric', 'min:0'],
            'admission_fee' => ['required', 'numeric', 'min:0'],
            'minimum_enrollment_requirements' => ['nullable', 'string'],
            'prerequisites' => ['nullable', 'string'],
            'practical_requirements' => ['nullable', 'string'],
            'assessment_configuration' => ['nullable', 'array'],
            'certificate_eligibility_rules' => ['nullable', 'array'],
            'status' => ['required', Rule::in(['active', 'inactive', 'archived'])],
            'cover_image' => ['nullable', 'image', 'max:4096'],
        ]);

        $previousCoverImage = null;
        if ($request->hasFile('cover_image')) {
            $previousCoverImage = $course->cover_image;
            $coverImage = $request->file('cover_image')->store('training/courses', 'public');
            if (!$coverImage) {
                return back()->withErrors(['cover_image' => 'The cover image could not be saved. Please try again.'])->withInput();
            }
            $validated['cover_image'] = $coverImage;
        }

        $before = $course->only(['name', 'course_fee', 'admission_fee', 'duration', 'duration_unit', 'status']);
        $course->update($validated);
        if ($previousCoverImage
            && !Course::withTrashed()->where('cover_image', $previousCoverImage)->exists()
            && Storage::disk('public')->exists($previousCoverImage)) {
            Storage::disk('public')->delete($previousCoverImage);
        }
        AuditLog::log('update', 'training_course', $course->id, 'Updated training course '.$course->name, [
            'before' => $before,
            'after' => $course->only(['name', 'course_fee', 'admission_fee', 'duration', 'duration_unit', 'status']),
        ]);
        return back()->with('success', 'Course updated successfully.');
    }

    public function duplicateCourse(Course $course)
    {
        $copy = $course->replicate();
        $codeBase = substr($course->course_code, 0, 45).'-COPY';
        $candidateCode = $codeBase;
        $suffix = 1;
        while (Course::where('course_code', $candidateCode)->exists()) {
            $suffixLabel = '-'.$suffix++;
            $candidateCode = substr($codeBase, 0, 50 - strlen($suffixLabel)).$suffixLabel;
        }
        $copy->course_code = $candidateCode;
        $copy->name = $course->name.' Copy';
        $copy->status = 'inactive';
        $copy->created_by = auth()->id();
        $copy->save();
        AuditLog::log('duplicate', 'training_course', $copy->id, 'Duplicated course '.$course->name);
        return back()->with('success', 'Course duplicated.');
    }

    public function archiveCourse(Course $course)
    {
        $course->update(['status' => 'archived']);
        AuditLog::log('archive', 'training_course', $course->id, 'Archived training course '.$course->name);
        return back()->with('success', 'Course archived.');
    }

    public function deleteCourse(Course $course)
    {
        $result = DB::transaction(function () use ($course) {
            $course = Course::query()->lockForUpdate()->findOrFail($course->id);
            if ($course->status !== 'archived') {
                return ['error' => 'Archive the course before permanently deleting it.'];
            }

            $hasHistory = $course->enrollments()->exists()
                || Batch::withTrashed()->where('course_id', $course->id)->exists()
                || StudentInquiry::where('course_id', $course->id)->exists()
                || Examination::where('course_id', $course->id)->exists();
            if ($hasHistory) {
                return ['error' => 'This course has enrollment, batch, inquiry, or examination history and cannot be permanently deleted.'];
            }

            $coverImage = $course->cover_image;
            AuditLog::log('delete', 'training_course', $course->id, 'Permanently deleted training course '.$course->name);
            $course->forceDelete();

            return ['cover_image' => $coverImage];
        });

        if (isset($result['error'])) {
            return back()->withErrors(['course' => $result['error']]);
        }

        if ($result['cover_image']
            && !Course::withTrashed()->where('cover_image', $result['cover_image'])->exists()
            && Storage::disk('public')->exists($result['cover_image'])
            && !Storage::disk('public')->delete($result['cover_image'])) {
            report(new \RuntimeException('Could not remove deleted training course cover image: '.$result['cover_image']));
            return back()->withErrors(['course' => 'The course was deleted, but its cover image could not be removed. Contact an administrator.']);
        }

        return back()->with('success', 'Course permanently deleted.');
    }

    public function categories(Request $request)
    {
        if ($request->isMethod('post')) {
            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'slug' => ['nullable', 'string', 'max:255', 'unique:course_categories,slug'],
                'description' => ['nullable', 'string'],
                'display_order' => ['nullable', 'integer', 'min:0'],
                'is_active' => ['boolean'],
            ]);
            $slug = $validated['slug'] ?? Str::slug($validated['name']);
            $baseSlug = $slug;
            $suffix = 1;
            while (CourseCategory::where('slug', $slug)->exists()) {
                $slug = $baseSlug.'-'.$suffix++;
            }
            $validated['slug'] = $slug;
            $category = CourseCategory::create($validated);
            AuditLog::log('create', 'training_category', $category->id, 'Created course category '.$category->name);
            return back()->with('success', 'Course category created.');
        }

        return Inertia::render('Training/Categories/Index', [
            'categories' => CourseCategory::withCount('courses')->orderBy('display_order')->paginate(30),
        ]);
    }

    public function students(Request $request)
    {
        $query = Student::withCount('enrollments');
        if ($request->filled('search')) {
            $search = $request->string('search');
            $query->where(fn ($q) => $q->where('full_name', 'like', "%{$search}%")
                ->orWhere('student_id', 'like', "%{$search}%")
                ->orWhere('mobile', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return Inertia::render('Training/Students/Index', [
            'students' => $query->latest()->paginate(15)->withQueryString(),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function storeStudent(Request $request)
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'profile_photo' => ['nullable', 'image', 'max:4096'],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'gender' => ['nullable', 'string', 'max:30'],
            'mobile' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'permanent_address' => ['nullable', 'string'],
            'current_address' => ['nullable', 'string'],
            'guardian_name' => ['nullable', 'string', 'max:255'],
            'guardian_mobile' => ['nullable', 'string', 'max:30'],
            'education_qualification' => ['nullable', 'string', 'max:255'],
            'previous_experience' => ['nullable', 'string'],
            'status' => ['required', Rule::in(['active', 'inactive', 'completed', 'dropped'])],
            'internal_notes' => ['nullable', 'string'],
        ]);

        $matches = Student::where('mobile', $validated['mobile'])
            ->when($validated['email'] ?? null, fn ($q, $email) => $q->orWhere('email', $email))
            ->get();
        if ($matches->isNotEmpty() && !$request->boolean('confirm_duplicate')) {
            return back()->withErrors(['mobile' => 'A similar student already exists. Confirm duplicate creation to continue.'])->withInput();
        }

        if ($request->hasFile('profile_photo')) {
            $validated['profile_photo'] = $request->file('profile_photo')->store('training/students', 'public');
        }
        $validated['student_id'] = $this->generateNumber('student_id_format', 'GOS-STU-{YEAR}-{NUMBER}', 'students', 'student_id');
        $validated['registration_date'] = now()->toDateString();
        $student = Student::create($validated);
        AuditLog::log('create', 'training_student', $student->id, 'Registered student '.$student->full_name);
        return back()->with('success', 'Student registered successfully.');
    }

    public function inquiries(Request $request)
    {
        $query = StudentInquiry::query()->with(['course', 'assignedEmployee']);
        if ($request->filled('search')) {
            $search = $request->string('search');
            $query->where(fn ($q) => $q->where('student_name', 'like', "%{$search}%")
                ->orWhere('contact_number', 'like', "%{$search}%")
                ->orWhere('inquiry_number', 'like', "%{$search}%"));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return Inertia::render('Training/Inquiries/Index', [
            'inquiries' => $query->latest()->paginate(15)->withQueryString(),
            'courses' => Course::where('status', 'active')->get(['id', 'name']),
            'employees' => \App\Models\Employee::where('status', 'active')->get(['id', 'full_name']),
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function storeInquiry(Request $request)
    {
        $validated = $request->validate([
            'student_name' => ['required', 'string', 'max:255'],
            'contact_number' => ['required', 'string', 'max:30'],
            'course_id' => ['nullable', 'exists:courses,id'],
            'inquiry_date' => ['required', 'date'],
            'source' => ['required', Rule::in(['walk-in', 'phone', 'facebook', 'website', 'referral', 'other'])],
            'follow_up_date' => ['nullable', 'date', 'after_or_equal:today'],
            'assigned_employee_id' => ['nullable', 'exists:employees,id'],
            'status' => ['required', Rule::in(['new', 'contacted', 'interested', 'follow_up', 'converted', 'not_interested'])],
            'notes' => ['nullable', 'string'],
        ]);
        $validated['inquiry_number'] = $this->nextSequence('GOS-INQ-{YEAR}-{NUMBER}', 'student_inquiries', 'inquiry_number');
        $inquiry = StudentInquiry::create($validated);
        AuditLog::log('create', 'training_inquiry', $inquiry->id, 'Created student inquiry '.$inquiry->inquiry_number);
        return back()->with('success', 'Inquiry recorded.');
    }

    public function admissions(Request $request)
    {
        return Inertia::render('Training/Admissions/Index', [
            'enrollments' => Enrollment::with(['student', 'course', 'batch', 'feeAccount'])->latest()->paginate(15)->withQueryString(),
            'students' => Student::where('status', 'active')->get(['id', 'student_id', 'full_name', 'mobile']),
            'courses' => Course::where('status', 'active')->get(),
            'batches' => Batch::whereIn('status', ['planned', 'active'])->get(['id', 'batch_code', 'name', 'course_id', 'capacity']),
        ]);
    }

    public function storeAdmission(Request $request)
    {
        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'course_id' => ['required', 'exists:courses,id'],
            'batch_id' => ['nullable', 'exists:batches,id'],
            'enrollment_date' => ['required', 'date'],
            'course_fee' => ['nullable', 'numeric', 'min:0'],
            'admission_fee' => ['nullable', 'numeric', 'min:0'],
            'additional_charges' => ['nullable', 'numeric', 'min:0'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'initial_payment' => ['nullable', 'numeric', 'min:0'],
            'payment_method' => ['nullable', 'string', 'max:50'],
            'override_closed_batch' => ['nullable', 'boolean'],
        ]);

        $course = Course::findOrFail($validated['course_id']);
        $courseFee = (float) ($validated['course_fee'] ?? $course->course_fee);
        $admissionFee = (float) ($validated['admission_fee'] ?? $course->admission_fee);
        $additional = (float) ($validated['additional_charges'] ?? 0);
        $discount = (float) ($validated['discount'] ?? 0);

        $enrollment = DB::transaction(function () use ($validated, $course, $courseFee, $admissionFee, $additional, $discount) {
            if (!empty($validated['batch_id'])) {
                $batch = Batch::lockForUpdate()->findOrFail($validated['batch_id']);
                if ($batch->course_id !== $course->id) {
                    abort(422, 'The selected batch belongs to a different course.');
                }
                $used = BatchStudent::where('batch_id', $batch->id)->where('status', 'active')->count();
                if ($batch->status === 'closed' || $used >= $batch->capacity) {
                    if (!($validated['override_closed_batch'] ?? false)) {
                        abort(422, 'The batch is closed or full.');
                    }
                    AuditLog::log('override', 'training_batch', $batch->id, 'Authorized capacity or closed-batch override');
                }
            }

            $syllabus = $course->syllabusVersions()->where('status', 'published')->latest('version')->first();
            $admission = Enrollment::create([
                'admission_number' => $this->generateNumber('admission_number_format', 'GOS-ADM-{YEAR}-{NUMBER}', 'enrollments', 'admission_number'),
                'student_id' => $validated['student_id'],
                'course_id' => $course->id,
                'batch_id' => $validated['batch_id'] ?? null,
                'syllabus_version_id' => $syllabus?->id,
                'enrollment_date' => $validated['enrollment_date'],
                'course_fee_snapshot' => $courseFee,
                'admission_fee_snapshot' => $admissionFee,
                'duration_snapshot' => $course->duration,
                'duration_unit_snapshot' => $course->duration_unit,
                'course_snapshot' => $course->only([
                    'name', 'course_code', 'duration', 'duration_unit', 'course_fee',
                    'admission_fee', 'total_classes', 'total_training_hours',
                ]),
            ]);

            $net = max(0, $courseFee + $admissionFee + $additional - $discount);
            $initial = (float) ($validated['initial_payment'] ?? 0);
            $account = EnrollmentFeeAccount::create([
                'enrollment_id' => $admission->id,
                'gross_course_fee' => $courseFee,
                'admission_fee' => $admissionFee,
                'additional_charges' => $additional,
                'discount' => $discount,
                'net_payable' => $net,
                'amount_paid' => 0,
                'remaining_balance' => $net,
            ]);

            if (!empty($validated['batch_id'])) {
                BatchStudent::firstOrCreate([
                    'batch_id' => $validated['batch_id'],
                    'student_id' => $validated['student_id'],
                ], ['assigned_at' => $validated['enrollment_date'], 'status' => 'active']);
            }

            if ($initial > $net) {
                abort(422, 'Initial payment exceeds the total payable amount.');
            }
            if ($initial > 0) {
                $this->recordPaymentLocked($admission, $account, $initial, $validated['payment_method'] ?? 'cash', null, 'Initial admission payment', null);
            }
            AuditLog::log('create', 'training_admission', $admission->id, 'Created admission '.$admission->admission_number);
            return $admission;
        });

        return back()->with('success', 'Enrollment confirmed: '.$enrollment->admission_number);
    }

    public function batches(Request $request)
    {
        return Inertia::render('Training/Batches/Index', [
            'batches' => Batch::with(['course', 'primaryInstructor'])->withCount(['students as students_count' => fn ($query) => $query->where('status', 'active')])
                ->latest()->paginate(15)->withQueryString(),
            'courses' => Course::where('status', 'active')->get(['id', 'name']),
            'instructors' => \App\Models\Instructor::where('employment_status', 'active')->get(['id', 'name']),
        ]);
    }

    public function storeBatch(Request $request)
    {
        $validated = $request->validate([
            'course_id' => ['required', 'exists:courses,id'],
            'name' => ['required', 'string', 'max:255'],
            'batch_code' => ['required', 'string', 'max:50', 'unique:batches,batch_code'],
            'primary_instructor_id' => ['nullable', 'exists:instructors,id'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'weekly_schedule' => ['nullable', 'array'],
            'class_start_time' => ['nullable', 'date_format:H:i'],
            'class_end_time' => ['nullable', 'date_format:H:i', 'after:class_start_time'],
            'classroom' => ['nullable', 'string', 'max:255'],
            'capacity' => ['required', 'integer', 'min:1'],
            'status' => ['required', Rule::in(['planned', 'active', 'completed', 'closed', 'cancelled'])],
        ]);
        $batch = Batch::create($validated);
        AuditLog::log('create', 'training_batch', $batch->id, 'Created batch '.$batch->batch_code);
        return back()->with('success', 'Batch created.');
    }

    public function attendance(Request $request)
    {
        $sessions = ClassSession::with(['attendanceRecords.student', 'batch.course', 'batch.students.student', 'instructor'])
            ->latest('session_date')->paginate(15);
        return Inertia::render('Training/Attendance/Index', [
            'sessions' => $sessions,
            'batches' => Batch::withCount('students')->whereIn('status', ['planned', 'active'])->get(),
            'instructors' => \App\Models\Instructor::where('employment_status', 'active')->get(['id', 'name']),
        ]);
    }

    public function storeSession(Request $request)
    {
        $validated = $request->validate([
            'batch_id' => ['required', 'exists:batches,id'],
            'instructor_id' => ['nullable', 'exists:instructors,id'],
            'session_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'topic' => ['nullable', 'string', 'max:255'],
        ]);

        $conflict = ClassSession::where('session_date', $validated['session_date'])
            ->where(function ($q) use ($validated) {
                $q->where('batch_id', $validated['batch_id']);
                if (!empty($validated['instructor_id'])) {
                    $q->orWhere('instructor_id', $validated['instructor_id']);
                }
                $classroom = Batch::whereKey($validated['batch_id'])->value('classroom');
                if ($classroom) {
                    $q->orWhereHas('batch', fn ($batchQuery) => $batchQuery->where('classroom', $classroom));
                }
            })
            ->where('start_time', '<', $validated['end_time'])
            ->where('end_time', '>', $validated['start_time'])
            ->exists();
        if ($conflict) {
            return back()->withErrors(['start_time' => 'This batch, instructor or classroom already has a conflicting class session.']);
        }

        $session = ClassSession::create($validated);
        AuditLog::log('create', 'training_session', $session->id, 'Scheduled class session');
        return back()->with('success', 'Class session scheduled.');
    }

    public function markAttendance(Request $request, ClassSession $session)
    {
        $validated = $request->validate([
            'attendance' => ['required', 'array'],
            'attendance.*.student_id' => ['required', 'exists:students,id'],
            'attendance.*.status' => ['required', Rule::in(['present', 'absent', 'late', 'leave'])],
            'attendance.*.remarks' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($validated, $session) {
            foreach ($validated['attendance'] as $row) {
                $isInBatch = BatchStudent::where('batch_id', $session->batch_id)
                    ->where('student_id', $row['student_id'])
                    ->where('status', 'active')
                    ->exists();
                if (!$isInBatch) {
                    abort(422, 'Attendance can only be recorded for active students assigned to this batch.');
                }
                $record = AttendanceRecord::where('class_session_id', $session->id)
                    ->where('student_id', $row['student_id'])->first();
                $before = $record?->only(['status', 'remarks']);
                AttendanceRecord::updateOrCreate(
                    ['class_session_id' => $session->id, 'student_id' => $row['student_id']],
                    ['status' => $row['status'], 'remarks' => $row['remarks'] ?? null, 'marked_by' => auth()->id()]
                );
                AuditLog::log('attendance_mark', 'training_attendance', $session->id, 'Marked student attendance', [
                    'student_id' => $row['student_id'],
                    'before' => $before,
                    'after' => ['status' => $row['status']],
                ]);
            }
        });
        return back()->with('success', 'Attendance saved.');
    }

    public function fees(Request $request)
    {
        return Inertia::render('Training/Fees/Index', [
            'accounts' => EnrollmentFeeAccount::with(['enrollment.student', 'enrollment.course'])->latest()->paginate(15)->withQueryString(),
            'payments' => StudentPayment::with(['enrollment.student'])->latest('payment_date')->limit(20)->get(),
        ]);
    }

    public function recordPayment(Request $request, Enrollment $enrollment)
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_date' => ['required', 'date'],
            'payment_method' => ['required', 'string', 'max:50'],
            'reference_no' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
            'idempotency_key' => ['nullable', 'string', 'max:100', 'unique:student_payments,idempotency_key'],
        ]);

        DB::transaction(function () use ($validated, $enrollment) {
            $account = EnrollmentFeeAccount::lockForUpdate()->where('enrollment_id', $enrollment->id)->firstOrFail();
            if ((float) $validated['amount'] > (float) $account->remaining_balance) {
                abort(422, 'Payment amount exceeds the remaining balance.');
            }
            $this->recordPaymentLocked(
                $enrollment,
                $account,
                (float) $validated['amount'],
                $validated['payment_method'],
                $validated['reference_no'] ?? null,
                $validated['notes'] ?? null,
                $validated['idempotency_key'] ?? null,
                $validated['payment_date']
            );
        });
        return back()->with('success', 'Payment recorded.');
    }

    public function examinations(Request $request)
    {
        return Inertia::render('Training/Examinations/Index', [
            'examinations' => Examination::with(['results.student', 'course', 'batch.students.student'])->latest()->paginate(15),
            'courses' => Course::where('status', 'active')->get(['id', 'name']),
            'batches' => Batch::whereIn('status', ['planned', 'active'])->get(['id', 'name', 'course_id']),
            'students' => Student::where('status', 'active')->orderBy('full_name')->get(['id', 'student_id', 'full_name']),
        ]);
    }

    public function storeExamination(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'course_id' => ['required', 'exists:courses,id'],
            'batch_id' => ['nullable', 'exists:batches,id'],
            'exam_type' => ['required', Rule::in(['theory', 'practical', 'assignment', 'project', 'final'])],
            'exam_date' => ['required', 'date'],
            'maximum_marks' => ['required', 'numeric', 'min:0.01'],
            'pass_marks' => ['required', 'numeric', 'lte:maximum_marks', 'min:0'],
            'theory_weight' => ['required', 'numeric', 'min:0', 'max:100'],
            'practical_weight' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);
        if (round((float) $validated['theory_weight'] + (float) $validated['practical_weight'], 2) !== 100.0) {
            return back()->withErrors(['weights' => 'Theory and practical weights must total 100%.'])->withInput();
        }
        $validated['examiner_id'] = auth()->id();
        $exam = Examination::create($validated);
        AuditLog::log('create', 'training_examination', $exam->id, 'Created examination '.$exam->name);
        return back()->with('success', 'Examination created.');
    }

    public function storeResult(Request $request, Examination $examination)
    {
        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'theory_marks' => ['nullable', 'numeric', 'min:0'],
            'practical_marks' => ['nullable', 'numeric', 'min:0'],
            'remarks' => ['nullable', 'string'],
        ]);
        if ($examination->status === 'published') {
            abort(403, 'Published results cannot be edited without a correction workflow.');
        }
        if ($examination->batch_id && !BatchStudent::where('batch_id', $examination->batch_id)
            ->where('student_id', $validated['student_id'])->where('status', 'active')->exists()) {
            abort(422, 'The student is not actively assigned to this examination batch.');
        }

        $theory = (float) ($validated['theory_marks'] ?? 0);
        $practical = (float) ($validated['practical_marks'] ?? 0);
        $weighted = ($theory * (float) $examination->theory_weight + $practical * (float) $examination->practical_weight) / 100;
        if ($weighted > (float) $examination->maximum_marks) {
            abort(422, 'Weighted marks cannot exceed the examination maximum.');
        }
        $percentage = (float) $examination->maximum_marks > 0
            ? ($weighted / (float) $examination->maximum_marks) * 100
            : 0;
        $result = $weighted >= (float) $examination->pass_marks ? 'pass' : 'fail';

        StudentResult::updateOrCreate(
            ['examination_id' => $examination->id, 'student_id' => $validated['student_id']],
            [
                'obtained_marks' => $weighted,
                'total_marks' => $examination->maximum_marks,
                'theory_marks' => $theory,
                'practical_marks' => $practical,
                'percentage' => round($percentage, 2),
                'grade' => $this->gradeForPercentage($percentage),
                'result' => $result,
                'remarks' => $validated['remarks'] ?? null,
            ]
        );
        AuditLog::log('update', 'training_result', $examination->id, 'Recorded examination result');
        return back()->with('success', 'Result saved.');
    }

    public function publishResults(Examination $examination)
    {
        if (!$examination->results()->exists()) {
            return back()->withErrors(['results' => 'Enter at least one result before publishing.']);
        }
        $examination->update(['status' => 'published']);
        AuditLog::log('publish', 'training_examination', $examination->id, 'Published examination results');
        return back()->with('success', 'Results published.');
    }

    public function certificates(Request $request)
    {
        return Inertia::render('Training/Certificates/Index', [
            'certificates' => Certificate::with(['student', 'enrollment.course'])->latest()->paginate(15),
            'templates' => CertificateTemplate::where('is_active', true)->get(),
            'enrollments' => Enrollment::with(['student', 'course'])->where('status', 'completed')->latest()->limit(200)->get(),
        ]);
    }

    public function issueCertificate(Request $request)
    {
        $validated = $request->validate([
            'enrollment_id' => ['required', 'exists:enrollments,id'],
            'template_id' => ['nullable', 'exists:certificate_templates,id'],
            'completion_date' => ['required', 'date'],
        ]);

        $certificate = DB::transaction(function () use ($validated) {
            $enrollment = Enrollment::with(['student', 'course'])->lockForUpdate()->findOrFail($validated['enrollment_id']);
            if ($enrollment->status !== 'completed') {
                abort(422, 'The student course enrollment is not completed.');
            }
            if (Certificate::where('enrollment_id', $enrollment->id)->where('status', 'issued')->exists()) {
                abort(422, 'A certificate has already been issued for this enrollment.');
            }

            $fee = $enrollment->feeAccount()->lockForUpdate()->first();
            $setting = TrainingSetting::current();
            if ($fee && (float) $fee->remaining_balance > 0 && (($setting->certificate_eligibility_rules['require_fee_clearance'] ?? false))) {
                abort(422, 'Outstanding fees prevent certificate issuance.');
            }

            $attendance = $this->attendancePercentage($enrollment);
            $minimum = (float) $setting->minimum_attendance_percentage;
            if ($attendance < $minimum) {
                abort(422, "Minimum attendance requirement of {$minimum}% is not met.");
            }

            $certificateNumber = $this->generateNumber('certificate_number_format', 'GOS-CERT-{YEAR}-{NUMBER}', 'certificates', 'certificate_number');
            return Certificate::create([
                'certificate_number' => $certificateNumber,
                'verification_code' => bin2hex(random_bytes(16)),
                'student_id' => $enrollment->student_id,
                'enrollment_id' => $enrollment->id,
                'template_id' => $validated['template_id'] ?? null,
                'completion_date' => $validated['completion_date'],
                'issue_date' => now()->toDateString(),
                'status' => 'issued',
                'issued_by' => auth()->id(),
                'issued_at' => now(),
            ]);
        });

        AuditLog::log('issue', 'training_certificate', $certificate->id, 'Issued certificate '.$certificate->certificate_number);
        return back()->with('success', 'Certificate issued: '.$certificate->certificate_number);
    }

    public function revokeCertificate(Request $request, Certificate $certificate)
    {
        $validated = $request->validate(['reason' => ['required', 'string', 'max:1000']]);
        $certificate->update([
            'status' => 'revoked',
            'revoked_at' => now(),
            'revocation_reason' => $validated['reason'],
        ]);
        AuditLog::log('revoke', 'training_certificate', $certificate->id, 'Revoked certificate '.$certificate->certificate_number);
        return back()->with('success', 'Certificate revoked.');
    }

    public function verifyCertificate(string $verificationCode)
    {
        $certificate = Certificate::with(['student:id,full_name', 'enrollment.course:id,name'])
            ->where('verification_code', $verificationCode)->first();
        if (!$certificate) {
            abort(404);
        }
        return Inertia::render('Training/VerifyCertificate', [
            'certificate' => [
                'certificate_number' => $certificate->certificate_number,
                'student_name' => $certificate->student->full_name,
                'course_name' => $certificate->enrollment->course->name,
                'completion_date' => $certificate->completion_date,
                'issue_date' => $certificate->issue_date,
                'status' => $certificate->status,
                'revoked_at' => $certificate->revoked_at,
            ],
        ]);
    }

    public function placeholder(Request $request)
    {
        $titles = [
            '/training/syllabus' => 'Syllabus & Curriculum',
            '/training/instructors' => 'Instructor Management',
            '/training/schedules' => 'Class Scheduling',
            '/training/lessons' => 'Lessons & Assignments',
            '/training/documents' => 'Student Documents',
            '/training/reports' => 'Reports & Analytics',
        ];
        $path = $request->getPathInfo();

        return Inertia::render('Training/Placeholder', [
            'title' => $titles[$path] ?? 'Training Institute',
        ]);
    }

    public function settings(Request $request)
    {
        $setting = TrainingSetting::current();
        if ($request->isMethod('post') || $request->isMethod('put')) {
            $validated = $request->validate([
                'student_id_format' => ['required', 'string', 'max:100'],
                'admission_number_format' => ['required', 'string', 'max:100'],
                'certificate_number_format' => ['required', 'string', 'max:100'],
                'default_admission_fee' => ['required', 'numeric', 'min:0'],
                'minimum_attendance_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
                'grading_rules' => ['nullable', 'array'],
                'certificate_eligibility_rules' => ['nullable', 'array'],
            ]);
            $setting->update($validated);
            AuditLog::log('update', 'training_settings', $setting->id, 'Updated training settings');
            return back()->with('success', 'Training settings updated.');
        }

        return Inertia::render('Training/Settings', ['setting' => $setting]);
    }

    private function recordPaymentLocked(
        Enrollment $enrollment,
        EnrollmentFeeAccount $account,
        float $amount,
        string $method,
        ?string $reference,
        ?string $notes,
        ?string $idempotencyKey,
        ?string $paymentDate = null
    ): StudentPayment {
        $payment = StudentPayment::create([
            'payment_reference' => $this->nextSequence('GOS-PAY-{YEAR}-{NUMBER}', 'student_payments', 'payment_reference'),
            'enrollment_id' => $enrollment->id,
            'amount' => $amount,
            'payment_date' => $paymentDate ?? now()->toDateString(),
            'payment_method' => $method,
            'reference_no' => $reference,
            'notes' => $notes,
            'status' => 'completed',
            'idempotency_key' => $idempotencyKey,
            'created_by' => auth()->id(),
        ]);
        $paid = (float) $account->amount_paid + $amount;
        $remaining = max(0, (float) $account->net_payable - $paid);
        $account->update([
            'amount_paid' => $paid,
            'remaining_balance' => $remaining,
            'status' => $remaining <= 0 ? 'paid' : 'partial',
        ]);
        AuditLog::log('payment', 'training_fee', $enrollment->id, 'Recorded student payment '.$payment->payment_reference, ['amount' => $amount]);
        return $payment;
    }

    private function generateNumber(string $settingKey, string $fallback, string $table, string $column): string
    {
        return app(TrainingNumberGenerator::class)->generateConfigured($settingKey, $fallback, $table, $column);
    }

    private function nextSequence(string $format, string $table, string $column): string
    {
        return app(TrainingNumberGenerator::class)->generate($format, $table, $column);
    }

    private function gradeForPercentage(float $percentage): string
    {
        $rules = TrainingSetting::current()->grading_rules ?: [];
        if (is_array($rules)) {
            foreach ($rules as $rule) {
                if ($percentage >= (float) ($rule['minimum'] ?? 0)) {
                    return (string) ($rule['grade'] ?? '');
                }
            }
        }
        if ($percentage >= 80) return 'A';
        if ($percentage >= 70) return 'B';
        if ($percentage >= 60) return 'C';
        if ($percentage >= 50) return 'D';
        return 'F';
    }

    private function attendancePercentage(Enrollment $enrollment): float
    {
        $query = AttendanceRecord::whereHas('student', fn ($q) => $q->whereKey($enrollment->student_id))
            ->whereHas('classSession', fn ($q) => $q->where('batch_id', $enrollment->batch_id));
        $total = (clone $query)->count();
        if ($total === 0) return 100;
        $present = (clone $query)->whereIn('status', ['present', 'late'])->count();
        return round(($present / $total) * 100, 2);
    }
}
