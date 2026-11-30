<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Employee;
use App\Models\EnquiryNote;
use App\Models\Project;
use App\Models\WebsiteEnquiry;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class WebsiteEnquiryController extends Controller
{
    public function index(Request $request)
    {
        $query = WebsiteEnquiry::with(['assignedEmployee:id,full_name,employee_code', 'convertedProject:id,code,name', 'notes.user:id,name']);

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('service')) {
            $query->where('interested_service', $request->input('service'));
        }
        if ($request->filled('employee_id')) {
            $query->where('assigned_to', $request->input('employee_id'));
        }
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->input('date_from'));
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->input('date_to'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('email', 'like', "%{$s}%")
                  ->orWhere('phone', 'like', "%{$s}%")
                  ->orWhere('company', 'like', "%{$s}%");
            });
        }

        $enquiries = $query->latest('id')->paginate(15)->withQueryString();
        $employees = Employee::where('status', 'active')->select('id', 'full_name', 'employee_code')->get();
        $services = WebsiteEnquiry::whereNotNull('interested_service')->distinct()->pluck('interested_service');

        $stats = [
            'total' => WebsiteEnquiry::count(),
            'new' => WebsiteEnquiry::where('status', 'new')->count(),
            'in_discussion' => WebsiteEnquiry::whereIn('status', ['contacted', 'in_discussion', 'proposal_sent'])->count(),
            'converted' => WebsiteEnquiry::where('status', 'converted')->count(),
        ];

        return Inertia::render('WebsiteManagement/Enquiries', [
            'enquiries' => $enquiries,
            'employees' => $employees,
            'services' => $services,
            'stats' => $stats,
            'filters' => $request->only(['status', 'service', 'employee_id', 'date_from', 'date_to', 'search']),
        ]);
    }

    public function update(Request $request, WebsiteEnquiry $enquiry)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:new,contacted,in_discussion,proposal_sent,converted,rejected,closed'],
            'assigned_to' => ['nullable', 'exists:employees,id'],
            'follow_up_date' => ['nullable', 'date'],
        ]);

        $oldStatus = $enquiry->status;
        $enquiry->update($validated);

        if ($oldStatus !== $enquiry->status) {
            EnquiryNote::create([
                'website_enquiry_id' => $enquiry->id,
                'user_id' => auth()->id(),
                'type' => 'status_change',
                'note' => "Status changed from {$oldStatus} to {$enquiry->status}",
            ]);
        }

        AuditLog::log('update', 'website_enquiries', $enquiry->id, "Updated enquiry #{$enquiry->id} ({$enquiry->name})");

        return back()->with('success', 'Enquiry updated.');
    }

    public function addNote(Request $request, WebsiteEnquiry $enquiry)
    {
        $validated = $request->validate([
            'note' => ['required', 'string', 'max:3000'],
            'type' => ['required', 'in:note,call,email,meeting'],
        ]);

        EnquiryNote::create([
            'website_enquiry_id' => $enquiry->id,
            'user_id' => auth()->id(),
            'note' => $validated['note'],
            'type' => $validated['type'],
        ]);

        return back()->with('success', 'Note recorded.');
    }

    public function convertToProject(Request $request, WebsiteEnquiry $enquiry)
    {
        if ($enquiry->converted_project_id) {
            return back()->with('info', 'This enquiry has already been converted to an OMS project.');
        }

        $validated = $request->validate([
            'project_name' => ['required', 'string', 'max:255'],
            'budget' => ['required', 'numeric', 'min:0'],
            'start_date' => ['required', 'date'],
        ]);

        $lastId = Project::max('id') ?? 0;
        $project = Project::create([
            'code' => 'GSK-PRJ-' . str_pad($lastId + 1, 2, '0', STR_PAD_LEFT),
            'name' => $validated['project_name'],
            'client_name' => $enquiry->company ?: $enquiry->name,
            'description' => "Converted from Website Enquiry #{$enquiry->id}\nService: {$enquiry->interested_service}\nMessage: {$enquiry->message}",
            'start_date' => $validated['start_date'],
            'budget' => $validated['budget'],
            'priority' => 'medium',
            'status' => 'planning',
            'created_by' => auth()->id(),
        ]);

        $enquiry->update([
            'status' => 'converted',
            'converted_project_id' => $project->id,
        ]);

        EnquiryNote::create([
            'website_enquiry_id' => $enquiry->id,
            'user_id' => auth()->id(),
            'type' => 'status_change',
            'note' => "Converted into OMS Project {$project->code}: {$project->name}",
        ]);

        AuditLog::log('create', 'projects', $project->id, "Converted website enquiry #{$enquiry->id} to project {$project->code}");

        return back()->with('success', "Converted into OMS Project {$project->code}!");
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $enquiries = WebsiteEnquiry::with('assignedEmployee:id,full_name')->latest('id')->get();

        return response()->streamDownload(function () use ($enquiries) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['ID', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Form Type', 'Status', 'Assigned To', 'Follow Up', 'Submitted At']);
            foreach ($enquiries as $e) {
                fputcsv($out, [
                    $e->id,
                    $e->name,
                    $e->email,
                    $e->phone,
                    $e->company,
                    $e->interested_service,
                    $e->project_budget,
                    $e->form_type,
                    $e->status,
                    $e->assignedEmployee?->full_name ?? 'Unassigned',
                    $e->follow_up_date?->toDateString() ?? '',
                    $e->created_at?->toDateTimeString(),
                ]);
            }
            fclose($out);
        }, 'website-enquiries-' . date('Y-m-d') . '.csv');
    }
}
