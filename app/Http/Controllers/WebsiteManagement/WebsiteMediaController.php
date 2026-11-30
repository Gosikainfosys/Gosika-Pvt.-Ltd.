<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\WebsiteMedia;
use App\Services\ImageOptimizer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class WebsiteMediaController extends Controller
{
    public function index(Request $request)
    {
        $query = WebsiteMedia::with('uploader:id,name');

        if ($request->filled('folder')) {
            $query->where('folder', $request->input('folder'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', "%{$s}%")
                  ->orWhere('file_name', 'like', "%{$s}%")
                  ->orWhere('alt_text', 'like', "%{$s}%");
            });
        }
        // Filter by type: images, svg, documents
        if ($request->filled('type')) {
            match ($request->input('type')) {
                'images'    => $query->where('mime_type', 'like', 'image/%')->where('mime_type', '!=', 'image/svg+xml'),
                'svg'       => $query->where('mime_type', 'image/svg+xml'),
                'documents' => $query->whereNotIn('mime_type', [])->where('mime_type', 'not like', 'image/%'),
                default     => null,
            };
        }

        $media = $query->latest('id')->paginate(24)->withQueryString();
        $folders = ['general', 'hero', 'mascot', 'services', 'blog', 'portfolio', 'documents'];

        return Inertia::render('WebsiteManagement/MediaLibrary', [
            'media'   => $media,
            'folders' => $folders,
            'filters' => $request->only(['folder', 'search', 'type']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:jpeg,png,jpg,webp,svg,pdf,doc,docx', 'max:10240'],
            'title' => ['nullable', 'string', 'max:255'],
            'folder' => ['required', 'in:general,hero,mascot,services,blog,portfolio,documents'],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);

        $file = $request->file('file');
        $mime = $file->getMimeType();
        $isImage = str_starts_with($mime, 'image/') && $mime !== 'image/svg+xml';

        // Optimize images — 1920px wide max for media library uploads
        $storagePath = 'website/media/' . $validated['folder'];
        $path = $isImage
            ? ImageOptimizer::store($file, $storagePath, 'public', 1920, 85)
            : $file->store($storagePath, 'public');

        $media = WebsiteMedia::create([
            'title' => $validated['title'] ?: pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'disk' => 'public',
            'mime_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'folder' => $validated['folder'],
            'alt_text' => $validated['alt_text'] ?? null,
            'uploaded_by' => auth()->id(),
        ]);

        AuditLog::log('create', 'website_media', $media->id, "Uploaded media asset: {$media->file_name}");

        return back()->with('success', 'Media uploaded successfully.');
    }

    public function update(Request $request, WebsiteMedia $media)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'folder' => ['required', 'in:general,hero,mascot,services,blog,portfolio,documents'],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ]);

        $media->update($validated);
        AuditLog::log('update', 'website_media', $media->id, "Updated media metadata: {$media->title}");

        return back()->with('success', 'Media details updated.');
    }

    public function destroy(WebsiteMedia $media)
    {
        $name = $media->file_name;
        if ($media->file_path && Storage::disk($media->disk ?: 'public')->exists($media->file_path)) {
            Storage::disk($media->disk ?: 'public')->delete($media->file_path);
        }
        $media->delete();
        AuditLog::log('delete', 'website_media', null, "Deleted media asset: {$name}");

        return back()->with('success', 'Media file deleted.');
    }
}
