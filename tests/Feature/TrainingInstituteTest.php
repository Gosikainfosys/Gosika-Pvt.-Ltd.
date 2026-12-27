<?php

namespace Tests\Feature;

use App\Models\Batch;
use App\Models\BatchStudent;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\StudentPayment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TrainingInstituteTest extends TestCase
{
    use RefreshDatabase;

    public function test_admissions_page_receives_the_live_enrollment_choices(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)->get('/training/admissions')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Training/Admissions/Index')
                ->has('enrollments.data')
                ->has('students')
                ->has('courses')
                ->has('batches'));
    }

    public function test_course_duration_can_be_updated_to_a_fractional_period(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $course = Course::create([
            'course_code' => 'FRACTIONAL-101',
            'name' => 'Fractional Course',
            'duration' => 1,
            'duration_unit' => 'months',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);

        $this->actingAs($admin)->put("/training/courses/{$course->id}", [
            'course_code' => $course->course_code,
            'name' => $course->name,
            'level' => 'beginner',
            'duration' => 1.5,
            'duration_unit' => 'months',
            'total_classes' => 0,
            'class_duration_minutes' => 60,
            'total_training_hours' => 0,
            'course_fee' => 3500,
            'admission_fee' => 500,
            'assessment_configuration' => [],
            'certificate_eligibility_rules' => [],
            'status' => 'active',
        ])->assertRedirect();

        $this->assertSame('1.50', $course->fresh()->duration);
    }

    public function test_public_training_page_lists_active_courses(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('training/courses/public.jpg', 'course cover image');
        $course = Course::create([
            'course_code' => 'PUBLIC-101',
            'name' => 'Public Course',
            'cover_image' => 'training/courses/public.jpg',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);
        Course::create([
            'course_code' => 'PRIVATE-101',
            'name' => 'Inactive Course',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'inactive',
        ]);

        $this->get('/training')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Training')
                ->has('courses', 1)
                ->where('courses.0.name', 'Public Course')
                ->where('courses.0.cover_image_url', route('public.training.courses.cover', $course->id))
                ->has('batches'));

        $this->get(route('public.training.courses.cover', $course->id))
            ->assertOk()
            ->assertStreamedContent('course cover image');
        $this->get("/training/courses/{$course->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/TrainingCourse')
                ->where('course.name', 'Public Course')
                ->where('course.cover_image_url', route('public.training.courses.cover', $course->id)));
        $this->get('/training?course='.$course->id)
            ->assertInertia(fn (Assert $page) => $page->where('selectedCourseId', (string) $course->id));
    }

    public function test_course_cover_image_upload_is_persisted_and_replaced(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)->post('/training/courses', [
            'course_code' => 'IMAGE-101',
            'name' => 'Course with Cover',
            'level' => 'beginner',
            'duration' => 1,
            'duration_unit' => 'months',
            'total_classes' => 10,
            'class_duration_minutes' => 60,
            'total_training_hours' => 10,
            'course_fee' => 3500,
            'admission_fee' => 500,
            'assessment_configuration' => [],
            'certificate_eligibility_rules' => [],
            'status' => 'active',
            'cover_image' => UploadedFile::fake()->createWithContent(
                'course-cover.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/YQAAAABJRU5ErkJggg==')
            ),
        ])->assertRedirect();

        $course = Course::where('course_code', 'IMAGE-101')->firstOrFail();
        $firstCoverImage = $course->cover_image;
        $this->assertNotEmpty($firstCoverImage);
        Storage::disk('public')->assertExists($firstCoverImage);

        $this->actingAs($admin)->post("/training/courses/{$course->id}", [
            '_method' => 'put',
            'course_code' => $course->course_code,
            'name' => $course->name,
            'level' => 'beginner',
            'duration' => 1,
            'duration_unit' => 'months',
            'total_classes' => 10,
            'class_duration_minutes' => 60,
            'total_training_hours' => 10,
            'course_fee' => 3500,
            'admission_fee' => 500,
            'assessment_configuration' => [],
            'certificate_eligibility_rules' => [],
            'status' => 'active',
            'cover_image' => UploadedFile::fake()->createWithContent(
                'updated-cover.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/YQAAAABJRU5ErkJggg==')
            ),
        ])->assertRedirect();

        $updatedCourse = $course->fresh();
        $this->assertNotSame($firstCoverImage, $updatedCourse->cover_image);
        Storage::disk('public')->assertMissing($firstCoverImage);
        Storage::disk('public')->assertExists($updatedCourse->cover_image);
    }

    public function test_public_enrollment_creates_student_admission_and_fee_account(): void
    {
        $course = Course::create([
            'course_code' => 'ENROLL-101',
            'name' => 'Public Enrollment Course',
            'duration' => 1.5,
            'duration_unit' => 'months',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);
        $batch = Batch::create([
            'batch_code' => 'ENROLL-BATCH-01',
            'course_id' => $course->id,
            'name' => 'Morning Batch',
            'start_date' => now()->addWeek()->toDateString(),
            'capacity' => 5,
            'status' => 'planned',
        ]);

        $this->from('/training')->post("/training/{$course->id}/enroll", [
            'full_name' => 'Public Student',
            'mobile' => '9800012345',
            'email' => 'public.student@example.com',
            'batch_id' => $batch->id,
        ])->assertRedirect('/training')->assertSessionHas('success');

        $student = Student::where('mobile', '9800012345')->firstOrFail();
        $enrollment = Enrollment::where('student_id', $student->id)->firstOrFail();
        $this->assertSame('1.50', $enrollment->duration_snapshot);
        $this->assertDatabaseHas('enrollments', [
            'id' => $enrollment->id,
            'course_id' => $course->id,
            'batch_id' => $batch->id,
            'status' => 'active',
        ]);
        $this->assertDatabaseHas('enrollment_fee_accounts', [
            'enrollment_id' => $enrollment->id,
            'net_payable' => 4000,
            'remaining_balance' => 4000,
        ]);
        $this->assertDatabaseHas('batch_students', [
            'batch_id' => $batch->id,
            'student_id' => $student->id,
            'status' => 'active',
        ]);
    }

    public function test_public_enrollment_rejects_an_existing_student_contact(): void
    {
        $course = Course::create([
            'course_code' => 'DUPLICATE-101',
            'name' => 'Duplicate Check Course',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);
        Student::create([
            'student_id' => 'GOS-STU-2026-00003',
            'full_name' => 'Existing Student',
            'mobile' => '9800098765',
            'registration_date' => now()->toDateString(),
            'status' => 'active',
        ]);

        $this->from('/training')->post("/training/{$course->id}/enroll", [
            'full_name' => 'Duplicate Student',
            'mobile' => '9800098765',
        ])->assertRedirect('/training')->assertSessionHasErrors('mobile');

        $this->assertSame(1, Student::where('mobile', '9800098765')->count());
        $this->assertSame(0, Enrollment::where('course_id', $course->id)->count());
    }

    public function test_archived_course_without_history_can_be_permanently_deleted(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('training/courses/shared.jpg', 'cover image');
        $admin = User::factory()->create(['role' => 'admin']);
        $course = Course::create([
            'course_code' => 'DELETE-101',
            'name' => 'Course to Delete',
            'cover_image' => 'training/courses/shared.jpg',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);
        Course::create([
            'course_code' => 'KEEP-IMAGE-101',
            'name' => 'Course Sharing Cover',
            'cover_image' => 'training/courses/shared.jpg',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);

        $this->actingAs($admin)->post("/training/courses/{$course->id}/archive")->assertRedirect();
        $this->delete("/training/courses/{$course->id}")->assertRedirect()->assertSessionHas('success');

        $this->assertDatabaseMissing('courses', ['id' => $course->id]);
        Storage::disk('public')->assertExists('training/courses/shared.jpg');
    }

    public function test_course_with_enrollment_history_cannot_be_permanently_deleted(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $course = Course::create([
            'course_code' => 'KEEP-101',
            'name' => 'Course with History',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);
        $student = Student::create([
            'student_id' => 'GOS-STU-2026-00004',
            'full_name' => 'History Student',
            'mobile' => '9800000004',
            'registration_date' => now()->toDateString(),
            'status' => 'active',
        ]);
        Enrollment::create([
            'admission_number' => 'GOS-ADM-2026-00004',
            'student_id' => $student->id,
            'course_id' => $course->id,
            'enrollment_date' => now()->toDateString(),
            'course_fee_snapshot' => 3500,
            'admission_fee_snapshot' => 500,
            'duration_snapshot' => 1,
            'duration_unit_snapshot' => 'months',
            'status' => 'active',
        ]);

        $this->actingAs($admin)->post("/training/courses/{$course->id}/archive")->assertRedirect();
        $this->delete("/training/courses/{$course->id}")->assertRedirect()->assertSessionHasErrors('course');

        $this->assertDatabaseHas('courses', ['id' => $course->id]);
    }

    public function test_course_with_a_soft_deleted_batch_cannot_be_permanently_deleted(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $course = Course::create([
            'course_code' => 'BATCH-HISTORY-101',
            'name' => 'Course with Batch History',
            'course_fee' => 3500,
            'admission_fee' => 500,
            'status' => 'active',
        ]);
        $batch = Batch::create([
            'batch_code' => 'BATCH-HISTORY-01',
            'course_id' => $course->id,
            'name' => 'Deleted Batch',
            'start_date' => now()->toDateString(),
            'capacity' => 5,
            'status' => 'closed',
        ]);
        $batch->delete();

        $this->actingAs($admin)->post("/training/courses/{$course->id}/archive")->assertRedirect();
        $this->delete("/training/courses/{$course->id}")->assertRedirect()->assertSessionHasErrors('course');

        $this->assertDatabaseHas('courses', ['id' => $course->id]);
    }

    public function test_admin_can_create_course_and_admission_preserves_fee_snapshot(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)->post('/training/courses', [
            'course_code' => 'TALLY-101',
            'name' => 'Computerized Accounting',
            'level' => 'beginner',
            'duration' => 3,
            'duration_unit' => 'months',
            'total_classes' => 36,
            'class_duration_minutes' => 90,
            'total_training_hours' => 54,
            'course_fee' => 25000,
            'admission_fee' => 500,
            'status' => 'active',
        ])->assertRedirect();

        $course = Course::where('course_code', 'TALLY-101')->firstOrFail();
        $this->actingAs($admin)->post("/training/courses/{$course->id}/duplicate")->assertRedirect();
        $this->assertDatabaseHas('courses', ['course_code' => 'TALLY-101-COPY']);

        $this->actingAs($admin)->post('/training/students', [
            'full_name' => 'Test Student',
            'mobile' => '9800000000',
            'email' => 'student@example.com',
            'status' => 'active',
        ])->assertRedirect();
        $student = Student::where('mobile', '9800000000')->firstOrFail();

        $this->actingAs($admin)->post('/training/admissions', [
            'student_id' => $student->id,
            'course_id' => $course->id,
            'enrollment_date' => now()->toDateString(),
        ])->assertRedirect();

        $enrollment = Enrollment::where('student_id', $student->id)->firstOrFail();
        $this->assertEquals('25000.00', $enrollment->course_fee_snapshot);

        $course->update(['course_fee' => 30000]);
        $enrollment->refresh();
        $this->assertEquals('25000.00', $enrollment->course_fee_snapshot);
    }

    public function test_partial_payment_updates_fee_balance(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $course = Course::create([
            'course_code' => 'WEB-101',
            'name' => 'Web Development',
            'course_fee' => 10000,
            'admission_fee' => 500,
            'duration' => 2,
            'duration_unit' => 'months',
            'status' => 'active',
        ]);
        $student = Student::create([
            'student_id' => 'GOS-STU-2026-00001',
            'full_name' => 'Fee Student',
            'mobile' => '9800000001',
            'status' => 'active',
            'registration_date' => now()->toDateString(),
        ]);

        $this->actingAs($admin)->post('/training/admissions', [
            'student_id' => $student->id,
            'course_id' => $course->id,
            'enrollment_date' => now()->toDateString(),
        ])->assertRedirect();

        $enrollment = Enrollment::where('student_id', $student->id)->firstOrFail();
        $paymentDate = now()->subDay()->toDateString();
        $this->actingAs($admin)->post("/training/enrollments/{$enrollment->id}/payments", [
            'amount' => 2500,
            'payment_date' => $paymentDate,
            'payment_method' => 'cash',
            'idempotency_key' => 'unique-payment-test',
        ])->assertRedirect();

        $account = $enrollment->feeAccount()->firstOrFail();
        $this->assertEquals('2500.00', $account->amount_paid);
        $this->assertEquals('8000.00', $account->remaining_balance);
        $payment = StudentPayment::where('enrollment_id', $enrollment->id)->firstOrFail();
        $this->assertSame($paymentDate, $payment->payment_date->toDateString());
    }

    public function test_certificate_issue_revocation_and_public_verification(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $course = Course::create([
            'course_code' => 'DESIGN-101',
            'name' => 'Graphic Design',
            'course_fee' => 15000,
            'admission_fee' => 500,
            'duration' => 2,
            'duration_unit' => 'months',
            'status' => 'active',
        ]);
        $student = Student::create([
            'student_id' => 'GOS-STU-2026-00002',
            'full_name' => 'Certificate Student',
            'mobile' => '9800000002',
            'status' => 'active',
            'registration_date' => now()->toDateString(),
        ]);
        $enrollment = Enrollment::create([
            'admission_number' => 'GOS-ADM-2026-00001',
            'student_id' => $student->id,
            'course_id' => $course->id,
            'enrollment_date' => now()->toDateString(),
            'course_fee_snapshot' => 15000,
            'admission_fee_snapshot' => 500,
            'duration_snapshot' => 2,
            'duration_unit_snapshot' => 'months',
            'status' => 'completed',
        ]);

        $this->actingAs($admin)->post('/training/certificates', [
            'enrollment_id' => $enrollment->id,
            'completion_date' => now()->toDateString(),
        ])->assertRedirect();

        $certificate = \App\Models\Certificate::where('enrollment_id', $enrollment->id)->firstOrFail();
        $this->get('/verify-certificate/'.$certificate->verification_code)
            ->assertOk()
            ->assertSee('issued');

        $this->actingAs($admin)->post("/training/certificates/{$certificate->id}/revoke", [
            'reason' => 'Issued in error',
        ])->assertRedirect();

        $this->get('/verify-certificate/'.$certificate->verification_code)
            ->assertOk()
            ->assertSee('revoked');
    }
}
