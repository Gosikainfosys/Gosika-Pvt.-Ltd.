<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\WebsiteTestimonial;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class WebsiteTestimonialController extends Controller
{
    public function index()
    {
        $testimonials = WebsiteTestimonial::orderBy('display_order')->orderByDesc('id')->get();

        return Inertia::render('WebsiteManagement/Testimonials', [
            'testimonials' => $testimonials,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $this->validateTestimonial($request);
        if ($request->hasFile('client_photo_file')) {
            $validated['client_photo'] = $request->file('client_photo_file')->store('website/testimonials', 'public');
        }
        unset($validated['client_photo_file']);

        $testimonial = WebsiteTestimonial::create($validated);
        AuditLog::log('create', 'website_testimonials', $testimonial->id, "Added testimonial from: {$testimonial->client_name}");

        return back()->with('success', 'Testimonial added successfully.');
    }

    public function update(Request $request, WebsiteTestimonial $testimonial)
    {
        $validated = $this->validateTestimonial($request);
        if ($request->hasFile('client_photo_file')) {
            if ($testimonial->client_photo && Storage::disk('public')->exists($testimonial->client_photo)) {
                Storage::disk('public')->delete($testimonial->client_photo);
            }
            $validated['client_photo'] = $request->file('client_photo_file')->store('website/testimonials', 'public');
        }
        unset($validated['client_photo_file']);

        $testimonial->update($validated);
        AuditLog::log('update', 'website_testimonials', $testimonial->id, "Updated testimonial from: {$testimonial->client_name}");

        return back()->with('success', 'Testimonial updated successfully.');
    }

    public function destroy(WebsiteTestimonial $testimonial)
    {
        $name = $testimonial->client_name;
        if ($testimonial->client_photo && Storage::disk('public')->exists($testimonial->client_photo)) {
            Storage::disk('public')->delete($testimonial->client_photo);
        }
        $testimonial->delete();
        AuditLog::log('delete', 'website_testimonials', null, "Deleted testimonial from: {$name}");

        return back()->with('success', 'Testimonial deleted successfully.');
    }

    private function validateTestimonial(Request $request): array
    {
        return $request->validate([
            'client_name' => ['required', 'string', 'max:150'],
            'designation' => ['nullable', 'string', 'max:150'],
            'company' => ['nullable', 'string', 'max:150'],
            'content' => ['required', 'string', 'max:2000'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'is_published' => ['boolean'],
            'permission_confirmed' => ['boolean'],
            'display_order' => ['integer', 'min:0'],
            'client_photo_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
        ]);
    }
}
