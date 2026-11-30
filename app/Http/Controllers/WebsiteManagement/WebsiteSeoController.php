<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\WebsiteSeoPage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class WebsiteSeoController extends Controller
{
    public function index()
    {
        $pages = WebsiteSeoPage::orderBy('id')->get();

        return Inertia::render('WebsiteManagement/Seo', [
            'pages' => $pages,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'page_key'        => ['required', 'string', 'max:100', 'unique:website_seo_pages,page_key'],
            'page_title'      => ['required', 'string', 'max:255'],
            'seo_title'       => ['nullable', 'string', 'max:255'],
            'meta_description'=> ['nullable', 'string', 'max:500'],
            'keywords'        => ['nullable', 'string', 'max:500'],
            'canonical_url'   => ['nullable', 'string', 'max:255'],
            'og_title'        => ['nullable', 'string', 'max:255'],
            'og_description'  => ['nullable', 'string', 'max:500'],
            'robots_index'    => ['boolean'],
        ]);

        $page = WebsiteSeoPage::create($validated);
        AuditLog::log('create', 'website_seo', $page->id, "Added SEO page: {$page->page_key}");

        return back()->with('success', 'SEO page added.');
    }

    public function update(Request $request, WebsiteSeoPage $seoPage)
    {
        $validated = $request->validate([
            'seo_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
            'keywords' => ['nullable', 'string', 'max:500'],
            'canonical_url' => ['nullable', 'string', 'max:255'],
            'og_title' => ['nullable', 'string', 'max:255'],
            'og_description' => ['nullable', 'string', 'max:500'],
            'robots_index' => ['boolean'],
            'og_image_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
        ]);

        if ($request->hasFile('og_image_file')) {
            if ($seoPage->og_image && Storage::disk('public')->exists($seoPage->og_image)) {
                Storage::disk('public')->delete($seoPage->og_image);
            }
            $validated['og_image'] = $request->file('og_image_file')->store('website/seo', 'public');
        }
        unset($validated['og_image_file']);

        $seoPage->update($validated);
        AuditLog::log('update', 'website_seo', $seoPage->id, "Updated SEO metadata for page: {$seoPage->page_key}");

        return back()->with('success', 'SEO settings updated.');
    }
}
