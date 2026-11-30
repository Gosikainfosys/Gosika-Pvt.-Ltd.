<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\WebsiteMedia;
use App\Models\WebsiteSection;
use App\Models\WebsiteSetting;
use App\Services\ImageOptimizer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class WebsiteSettingController extends Controller
{
    public function contactInfo()
    {
        return Inertia::render('WebsiteManagement/ContactInfo', [
            'settings' => WebsiteSetting::current(),
        ]);
    }

    public function settings()
    {
        $mediaImages = WebsiteMedia::where('mime_type', 'like', 'image/%')
            ->latest('id')
            ->limit(60)
            ->get(['id', 'title', 'file_name', 'file_path', 'folder']);

        return Inertia::render('WebsiteManagement/Settings', [
            'settings' => WebsiteSetting::current(),
            'mediaImages' => $mediaImages,
        ]);
    }

    public function update(Request $request)
    {
        $setting = WebsiteSetting::current();

        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:255'],
            'tagline' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'secondary_phone' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:150'],
            'support_email' => ['nullable', 'email', 'max:150'],
            'website_url' => ['nullable', 'string', 'max:255'],
            'google_maps_embed' => ['nullable', 'string'],
            'google_maps_link' => ['nullable', 'string', 'max:500'],
            'business_hours' => ['nullable', 'string', 'max:255'],
            'footer_description' => ['nullable', 'string', 'max:1000'],
            'copyright_text' => ['nullable', 'string', 'max:255'],
            'social_links' => ['nullable', 'array'],
            'header_cta_text' => ['nullable', 'string', 'max:100'],
            'header_cta_url' => ['nullable', 'string', 'max:255'],
            'default_seo_title' => ['nullable', 'string', 'max:255'],
            'default_seo_description' => ['nullable', 'string', 'max:500'],
            'robots_txt_custom' => ['nullable', 'string'],
            'maintenance_mode' => ['boolean'],
            'logo_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg,ico', 'max:4096'],
            'footer_logo_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:4096'],
            'favicon_file' => ['nullable', 'file', 'mimes:jpeg,png,jpg,webp,svg,ico', 'max:2048'],
            'hero_background_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:6144'],
            'hero_mascot_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:4096'],
            'default_og_image_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
            'logo_path' => ['nullable', 'string', 'max:500'],
            'footer_logo_path' => ['nullable', 'string', 'max:500'],
            'favicon_path' => ['nullable', 'string', 'max:500'],
            'hero_background_path' => ['nullable', 'string', 'max:500'],
            'hero_mascot_path' => ['nullable', 'string', 'max:500'],
            'default_og_image_path' => ['nullable', 'string', 'max:500'],
            'remove_logo' => ['boolean'],
            'remove_footer_logo' => ['boolean'],
            'remove_favicon' => ['boolean'],
            'remove_hero_background' => ['boolean'],
            'remove_hero_mascot' => ['boolean'],
            'remove_default_og_image' => ['boolean'],
        ]);

        $imageFields = [
            ['col' => 'logo_path', 'file' => 'logo_file', 'remove' => 'remove_logo', 'folder' => 'website/branding', 'maxWidth' => 800],
            ['col' => 'footer_logo_path', 'file' => 'footer_logo_file', 'remove' => 'remove_footer_logo', 'folder' => 'website/branding', 'maxWidth' => 800],
            ['col' => 'favicon_path', 'file' => 'favicon_file', 'remove' => 'remove_favicon', 'folder' => 'website/branding', 'maxWidth' => 256],
            ['col' => 'hero_background_path', 'file' => 'hero_background_file', 'remove' => 'remove_hero_background', 'folder' => 'website/sections', 'maxWidth' => 1920],
            ['col' => 'hero_mascot_path', 'file' => 'hero_mascot_file', 'remove' => 'remove_hero_mascot', 'folder' => 'website/sections', 'maxWidth' => 1000],
            ['col' => 'default_og_image_path', 'file' => 'default_og_image_file', 'remove' => 'remove_default_og_image', 'folder' => 'website/seo', 'maxWidth' => 1200],
        ];

        foreach ($imageFields as $cfg) {
            $col = $cfg['col'];
            $fileKey = $cfg['file'];
            $removeKey = $cfg['remove'];

            if ($request->boolean($removeKey)) {
                $this->deleteStoredFile($setting->{$col});
                $validated[$col] = null;
            } elseif ($request->hasFile($fileKey)) {
                $this->deleteStoredFile($setting->{$col});
                $file = $request->file($fileKey);
                $mime = $file->getMimeType();
                $shouldOptimize = str_starts_with((string) $mime, 'image/') && $mime !== 'image/svg+xml' && !str_contains((string) $mime, 'icon');
                $validated[$col] = $shouldOptimize
                    ? ImageOptimizer::store($file, $cfg['folder'], 'public', $cfg['maxWidth'], 85)
                    : $file->store($cfg['folder'], 'public');
            }

            unset($validated[$fileKey], $validated[$removeKey]);
        }

        $setting->update($validated);

        // Keep Hero section synchronized when hero images are updated from Website Settings
        $heroSync = [];
        foreach (['hero_background_path' => 'background_image', 'hero_mascot_path' => 'mascot_image'] as $settingCol => $sectionCol) {
            if (array_key_exists($settingCol, $validated)) {
                $heroSync[$sectionCol] = $validated[$settingCol];
            }
        }
        if (!empty($heroSync)) {
            WebsiteSection::where('section_key', 'hero')->update($heroSync);
        }

        AuditLog::log('update', 'website_settings', $setting->id, 'Updated public website contact & settings');

        return back()->with('success', 'Website settings saved and synchronized.');
    }

    private function deleteStoredFile(?string $path): void
    {
        if ($path && !str_starts_with($path, '/') && !str_starts_with($path, 'http') && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
