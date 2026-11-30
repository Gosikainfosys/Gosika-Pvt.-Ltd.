<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\WebsiteService;
use App\Services\ImageOptimizer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class WebsiteServiceController extends Controller
{
    public function index()
    {
        $services = WebsiteService::orderBy('display_order')->orderBy('id')->get();

        return Inertia::render('WebsiteManagement/Services', [
            'services' => $services,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateService($request);
        $validated['created_by'] = auth()->id();

        if ($request->hasFile('image_file')) {
            $validated['image'] = ImageOptimizer::store($request->file('image_file'), 'website/services', 'public', 1200, 85);
        }
        if ($request->hasFile('icon_file')) {
            $validated['icon'] = ImageOptimizer::store($request->file('icon_file'), 'website/services/icons', 'public', 400, 90);
        }

        unset($validated['image_file'], $validated['icon_file']);

        $service = WebsiteService::create($validated);
        AuditLog::log('create', 'website_services', $service->id, "Created website service: {$service->title}");

        return back()->with('success', 'Service created successfully.');
    }

    public function update(Request $request, WebsiteService $service)
    {
        $validated = $this->validateService($request, $service->id);

        if ($request->hasFile('image_file')) {
            if ($service->image && Storage::disk('public')->exists($service->image)) {
                Storage::disk('public')->delete($service->image);
            }
            $validated['image'] = ImageOptimizer::store($request->file('image_file'), 'website/services', 'public', 1200, 85);
        }
        if ($request->hasFile('icon_file')) {
            if ($service->icon && str_contains($service->icon, '/') && Storage::disk('public')->exists($service->icon)) {
                Storage::disk('public')->delete($service->icon);
            }
            $validated['icon'] = ImageOptimizer::store($request->file('icon_file'), 'website/services/icons', 'public', 400, 90);
        }

        unset($validated['image_file'], $validated['icon_file']);

        $service->update($validated);
        AuditLog::log('update', 'website_services', $service->id, "Updated website service: {$service->title}");

        return back()->with('success', 'Service updated successfully.');
    }

    public function destroy(WebsiteService $service)
    {
        $title = $service->title;
        if ($service->image && Storage::disk('public')->exists($service->image)) {
            Storage::disk('public')->delete($service->image);
        }
        $service->delete();
        AuditLog::log('delete', 'website_services', null, "Deleted website service: {$title}");

        return back()->with('success', 'Service deleted successfully.');
    }

    private function validateService(Request $request, ?int $ignoreId = null): array
    {
        $slugInput = $request->input('slug') ?: Str::slug($request->input('title', ''));
        $request->merge(['slug' => $slugInput]);

        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('website_services', 'slug')->ignore($ignoreId)],
            'short_description' => ['nullable', 'string', 'max:1000'],
            'detailed_description' => ['nullable', 'string'],
            'features' => ['nullable', 'array'],
            'benefits' => ['nullable', 'array'],
            'icon' => ['nullable', 'string', 'max:255'],
            'icon_bg' => ['nullable', 'string', 'max:30'],
            'icon_color' => ['nullable', 'string', 'max:30'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:500'],
            'is_featured' => ['boolean'],
            'status' => ['required', 'in:draft,published,archived'],
            'display_order' => ['integer', 'min:0'],
            'image_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:4096'],
            'icon_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:2048'],
        ]);
    }
}
