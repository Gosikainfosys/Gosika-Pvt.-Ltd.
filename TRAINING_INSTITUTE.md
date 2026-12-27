# Training Institute Module

## Architecture

The module is integrated into the existing Laravel 12, Inertia, React 19 and MySQL application. It reuses:

- `AdminLayout`, shared components, Inertia forms and the existing orange/charcoal design tokens.
- The existing authenticated session and `permission` middleware.
- `AuditLog` for important administrative actions.
- Public certificate verification through the existing Inertia public rendering path.
- Existing employee records for future instructor and inquiry links.

The repository has custom array-based permissions rather than the optional Spatie package. Training permissions are added to `User::TRAINING_PERMISSIONS` and the shared Inertia authentication props.

## Database

The main migration is `2026_12_27_000001_create_training_institute_tables.php`.

Core relationship groups:

- `courses` belong to `course_categories`; syllabus versions belong to courses; modules and lessons belong to syllabus versions/modules.
- `students` belong to many `batches` through `batch_students` and have `enrollments` per course.
- `batches` belong to courses and have class sessions.
- `class_sessions` have one attendance status per student in `attendance_records`.
- `enrollments` own a `enrollment_fee_accounts` row, installments and immutable payment records.
- `examinations` have `student_results`.
- `certificates` belong to a student and enrollment and retain issued/revoke history.

Course fee, admission fee, duration and course identity are copied into each enrollment snapshot. Subsequent course updates do not mutate these records.
Course duration supports fractional values such as 1.5 months.

## Permissions

- `training.view`
- `training.courses.manage`
- `training.students.manage`
- `training.admissions.manage`
- `training.batches.manage`
- `training.attendance.manage`
- `training.fees.manage`
- `training.exams.manage`
- `training.certificates.manage`
- `training.reports.view`
- `training.settings.manage`

Administrators receive all permissions. Navigation and routes check the same permissions; route middleware remains the authorization boundary.

## Primary Routes

- `/training/dashboard`
- `/training/courses`
- `/training/categories`
- `/training/students`
- `/training/inquiries`
- `/training/admissions`
- `/training/batches`
- `/training/attendance`
- `/training/fees`
- `/training/examinations`
- `/training/certificates`
- `/training/settings`
- `/training` (public course catalog and direct enrollment)
- `/training/courses/{course}` (public course details)
- `/verify-certificate/{verificationCode}` (public, rate-limited)

Course cover uploads are stored on the public disk and displayed in the admin course list, public catalog cards and public course details.

## Financial Controls

Public enrollment creates a student, admission and fee account without collecting online payment; the remaining balance is recorded for staff follow-up. Existing-student contact details are rejected to prevent duplicate records, and batch selection is optional and capacity-checked.
Archived courses can be permanently deleted only when they have no enrollment, batch, inquiry or examination history; courses with history should remain archived.

Payments are recorded in database transactions. The backend recalculates paid and remaining balances, rejects overpayments, honors the entered payment date, and supports an idempotency key for duplicate submissions. Payments remain distinguishable from existing OMS income records.

Class scheduling rejects overlapping sessions for the same batch, instructor or classroom. Attendance and examination results are restricted to students assigned to the selected batch, and exam weights must total 100%.

## Certificate Controls

Certificates use configurable number formats and unpredictable 16-byte verification codes. Issuance verifies course completion and configurable minimum attendance; it also supports fee-clearance rules. Revocation preserves the certificate record and changes public verification status.

## Validation and Known Limitations

The core admission-to-payment and certificate workflows are implemented, and the training management pages use the shared OMS layout, modal and pagination components. Syllabus editing, assignment submissions, detailed PDF documents, full reporting exports and advanced role-scoped instructor APIs are represented in navigation and database foundations but require additional phase-specific UI and workflow implementation before they should be considered complete.
