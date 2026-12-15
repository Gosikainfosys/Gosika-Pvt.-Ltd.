<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\WebsiteSection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class WebsiteSectionController extends Controller
{
    public function homepage()
    {
        $sections = WebsiteSection::where('page', 'home')
            ->orderBy('display_order')
            ->get()
            ->keyBy('section_key');

        return Inertia::render('WebsiteManagement/Homepage', [
            'sections' => $sections,
        ]);
    }

    public function about()
    {
        $section = WebsiteSection::firstOrCreate(
            ['section_key' => 'about_story'],
            ['page' => 'about', 'title' => 'About Gosika Infosys', 'is_visible' => true]
        );

        return Inertia::render('WebsiteManagement/About', [
            'section' => $section,
        ]);
    }

    public function solutions()
    {
        $section = WebsiteSection::firstOrCreate(
            ['section_key' => 'solutions_overview'],
            ['page' => 'solutions', 'title' => 'Industry Solutions', 'is_visible' => true]
        );

        return Inertia::render('WebsiteManagement/Solutions', [
            'section' => $section,
        ]);
    }

    public function update(Request $request, WebsiteSection $section)
    {
        $validated = $request->validate([
            'badge_text' => ['nullable', 'string', 'max:255'],
            'title' => ['nullable', 'string', 'max:500'],
            'title_ne' => ['nullable', 'string', 'max:500'],
            'subtitle' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'primary_cta_text' => ['nullable', 'string', 'max:150'],
            'primary_cta_url' => ['nullable', 'string', 'max:255'],
            'secondary_cta_text' => ['nullable', 'string', 'max:150'],
            'secondary_cta_url' => ['nullable', 'string', 'max:255'],
            'is_visible' => ['boolean'],
            'display_order' => ['integer', 'min:0'],
            'content_json' => ['nullable', 'array'],
            'content_json.stats' => ['nullable', 'array', 'size:4'],
            'content_json.stats.*.label' => ['required', 'string', 'max:100'],
            'content_json.stats.*.value' => ['required', 'string', 'max:50'],
            'background_image' => ['nullable', 'string', 'max:500'],
            'mascot_image' => ['nullable', 'string', 'max:500'],
            'remove_background_image' => ['boolean'],
            'remove_mascot_image' => ['boolean'],
            'background_image_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:4096'],
            'mascot_image_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:4096'],
        ]);

        if ($request->boolean('remove_background_image')) {
            if ($section->background_image && !str_starts_with($section->background_image, '/') && Storage::disk('public')->exists($section->background_image)) {
                Storage::disk('public')->delete($section->background_image);
            }
            $validated['background_image'] = null;
        } elseif ($request->hasFile('background_image_file')) {
            if ($section->background_image && !str_starts_with($section->background_image, '/') && Storage::disk('public')->exists($section->background_image)) {
                Storage::disk('public')->delete($section->background_image);
            }
            $validated['background_image'] = $request->file('background_image_file')->store('website/sections', 'public');
        }

        if ($request->boolean('remove_mascot_image')) {
            if ($section->mascot_image && !str_starts_with($section->mascot_image, '/') && Storage::disk('public')->exists($section->mascot_image)) {
                Storage::disk('public')->delete($section->mascot_image);
            }
            $validated['mascot_image'] = null;
        } elseif ($request->hasFile('mascot_image_file')) {
            if ($section->mascot_image && !str_starts_with($section->mascot_image, '/') && Storage::disk('public')->exists($section->mascot_image)) {
                Storage::disk('public')->delete($section->mascot_image);
            }
            $validated['mascot_image'] = $request->file('mascot_image_file')->store('website/sections', 'public');
        }

        unset($validated['background_image_file'], $validated['mascot_image_file'], $validated['remove_background_image'], $validated['remove_mascot_image']);

        $section->update($validated);

        if ($section->section_key === 'hero') {
            $settingSync = [];
            if (array_key_exists('background_image', $validated)) {
                $settingSync['hero_background_path'] = $validated['background_image'];
            }
            if (array_key_exists('mascot_image', $validated)) {
                $settingSync['hero_mascot_path'] = $validated['mascot_image'];
            }
            if (!empty($settingSync)) {
                \App\Models\WebsiteSetting::current()->update($settingSync);
            }
        }

        AuditLog::log('update', 'website_sections', $section->id, "Updated website section: {$section->section_key}");

        return back()->with('success', 'Section updated successfully.');
    }
}
