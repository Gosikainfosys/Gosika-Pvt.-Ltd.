<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\PortfolioProject;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class WebsitePortfolioController extends Controller
{
    public function index()
    {
        $projects = PortfolioProject::with('omsProject:id,code,name')
            ->orderBy('display_order')
            ->orderByDesc('id')
            ->get();

        $omsProjects = Project::select('id', 'code', 'name')->orderByDesc('id')->get();

        return Inertia::render('WebsiteManagement/Portfolio', [
            'projects' => $projects,
            'omsProjects' => $omsProjects,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validatePortfolio($request);
        if ($request->hasFile('thumbnail_file')) {
            $validated['thumbnail'] = $request->file('thumbnail_file')->store('website/portfolio', 'public');
        }
        unset($validated['thumbnail_file']);

        $project = PortfolioProject::create($validated);
        AuditLog::log('create', 'portfolio_projects', $project->id, "Created portfolio project: {$project->project_name}");

        return back()->with('success', 'Portfolio project added.');
    }

    public function update(Request $request, PortfolioProject $portfolioProject)
    {
        $validated = $this->validatePortfolio($request, $portfolioProject->id);
        if ($request->hasFile('thumbnail_file')) {
            if ($portfolioProject->thumbnail && Storage::disk('public')->exists($portfolioProject->thumbnail)) {
                Storage::disk('public')->delete($portfolioProject->thumbnail);
            }
            $validated['thumbnail'] = $request->file('thumbnail_file')->store('website/portfolio', 'public');
        }
        unset($validated['thumbnail_file']);

        $portfolioProject->update($validated);
        AuditLog::log('update', 'portfolio_projects', $portfolioProject->id, "Updated portfolio project: {$portfolioProject->project_name}");

        return back()->with('success', 'Portfolio project updated.');
    }

    public function destroy(PortfolioProject $portfolioProject)
    {
        $name = $portfolioProject->project_name;
        if ($portfolioProject->thumbnail && Storage::disk('public')->exists($portfolioProject->thumbnail)) {
            Storage::disk('public')->delete($portfolioProject->thumbnail);
        }
        $portfolioProject->delete();
        AuditLog::log('delete', 'portfolio_projects', null, "Deleted portfolio project: {$name}");

        return back()->with('success', 'Portfolio project deleted.');
    }

    private function validatePortfolio(Request $request, ?int $ignoreId = null): array
    {
        $slug = $request->input('slug') ?: Str::slug($request->input('project_name', ''));
        $request->merge(['slug' => $slug]);

        return $request->validate([
            'project_name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('portfolio_projects', 'slug')->ignore($ignoreId)],
            'client_name' => ['nullable', 'string', 'max:255'],
            'project_type' => ['nullable', 'in:company_product,demonstration,client_project'],
            'category' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'technologies' => ['nullable', 'array'],
            'project_url' => ['nullable', 'string', 'max:255'],
            'completion_date' => ['nullable', 'date'],
            'is_featured' => ['boolean'],
            'status' => ['required', 'in:draft,published'],
            'display_order' => ['integer', 'min:0'],
            'oms_project_id' => ['nullable', 'exists:projects,id'],
            'thumbnail_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
        ]);
    }
}
