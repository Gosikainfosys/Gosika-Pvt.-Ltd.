<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Department;
use App\Models\JobApplication;
use App\Models\JobPosting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class WebsiteCareerController extends Controller
{
    public function index()
    {
        $jobs = JobPosting::withCount('applications')->latest('id')->get();
        $applications = JobApplication::with('jobPosting:id,title')->latest('id')->paginate(15);
        $departments = Department::select('id', 'name')->orderBy('name')->get();

        return Inertia::render('WebsiteManagement/Careers', [
            'jobs' => $jobs,
            'applications' => $applications,
            'departments' => $departments,
        ]);
    }

    public function storeJob(Request $request)
    {
        $validated = $this->validateJob($request);
        $job = JobPosting::create($validated);
        AuditLog::log('create', 'job_postings', $job->id, "Posted job vacancy: {$job->title}");

        return back()->with('success', 'Job posting created.');
    }

    public function updateJob(Request $request, JobPosting $job)
    {
        $validated = $this->validateJob($request, $job->id);
        $job->update($validated);
        AuditLog::log('update', 'job_postings', $job->id, "Updated job vacancy: {$job->title}");

        return back()->with('success', 'Job posting updated.');
    }

    public function destroyJob(JobPosting $job)
    {
        $title = $job->title;
        $job->delete();
        AuditLog::log('delete', 'job_postings', null, "Deleted job vacancy: {$title}");

        return back()->with('success', 'Job posting deleted.');
    }

    public function updateApplication(Request $request, JobApplication $application)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:received,shortlisted,interview,offered,hired,rejected'],
            'internal_notes' => ['nullable', 'string', 'max:3000'],
        ]);

        $application->update($validated);
        AuditLog::log('update', 'job_applications', $application->id, "Updated application status for {$application->applicant_name} to {$application->status}");

        return back()->with('success', 'Application updated.');
    }

    public function downloadCv(JobApplication $application)
    {
        if (!$application->cv_path || !Storage::disk('local')->exists($application->cv_path)) {
            abort(404, 'CV file not found.');
        }

        return Storage::disk('local')->download(
            $application->cv_path,
            Str::slug($application->applicant_name) . '-cv.' . pathinfo($application->cv_path, PATHINFO_EXTENSION)
        );
    }

    private function validateJob(Request $request, ?int $ignoreId = null): array
    {
        $slug = $request->input('slug') ?: Str::slug($request->input('title', ''));
        $request->merge(['slug' => $slug]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('job_postings', 'slug')->ignore($ignoreId)],
            'department_id' => ['nullable', 'exists:departments,id'],
            'department_name' => ['nullable', 'string', 'max:150'],
            'employment_type' => ['required', 'in:full_time,part_time,contract,internship,remote'],
            'location' => ['required', 'string', 'max:255'],
            'salary_range' => ['nullable', 'string', 'max:150'],
            'description' => ['required', 'string'],
            'requirements' => ['nullable', 'string'],
            'application_deadline' => ['nullable', 'date'],
            'status' => ['required', 'in:draft,open,closed'],
        ]);

        if (!empty($validated['department_id']) && empty($validated['department_name'])) {
            $validated['department_name'] = Department::find($validated['department_id'])?->name;
        }

        return $validated;
    }
}
