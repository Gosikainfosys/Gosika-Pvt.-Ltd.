<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Student;
use App\Models\StudentPayment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
