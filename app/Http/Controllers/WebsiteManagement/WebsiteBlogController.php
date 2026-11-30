<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class WebsiteBlogController extends Controller
{
    public function index(Request $request)
    {
        $status = $request->input('status');
        $search = $request->input('search');

        $query = BlogPost::with(['category:id,name', 'author:id,name']);
        if ($status) {
            $query->where('status', $status);
        }
        if ($search) {
            $query->where('title', 'like', "%{$search}%");
        }

        $posts = $query->latest('id')->paginate(12)->withQueryString();
        $categories = BlogCategory::withCount('posts')->orderBy('name')->get();

        return Inertia::render('WebsiteManagement/Blog', [
            'posts' => $posts,
            'categories' => $categories,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    public function storePost(Request $request)
    {
        $validated = $this->validatePost($request);
        $validated['author_id'] = auth()->id();

        if ($validated['status'] === 'published' && empty($validated['published_at'])) {
            $validated['published_at'] = now();
        }

        if ($request->hasFile('featured_image_file')) {
            $validated['featured_image'] = $request->file('featured_image_file')->store('website/blog', 'public');
        }
        if ($request->hasFile('og_image_file')) {
            $validated['og_image'] = $request->file('og_image_file')->store('website/blog/og', 'public');
        }

        unset($validated['featured_image_file'], $validated['og_image_file']);

        $post = BlogPost::create($validated);
        AuditLog::log('create', 'blog_posts', $post->id, "Created blog post: {$post->title}");

        return back()->with('success', 'Blog post saved successfully.');
    }

    public function updatePost(Request $request, BlogPost $post)
    {
        $validated = $this->validatePost($request, $post->id);

        if ($validated['status'] === 'published' && empty($validated['published_at']) && !$post->published_at) {
            $validated['published_at'] = now();
        }

        if ($request->hasFile('featured_image_file')) {
            if ($post->featured_image && Storage::disk('public')->exists($post->featured_image)) {
                Storage::disk('public')->delete($post->featured_image);
            }
            $validated['featured_image'] = $request->file('featured_image_file')->store('website/blog', 'public');
        }
        if ($request->hasFile('og_image_file')) {
            if ($post->og_image && Storage::disk('public')->exists($post->og_image)) {
                Storage::disk('public')->delete($post->og_image);
            }
            $validated['og_image'] = $request->file('og_image_file')->store('website/blog/og', 'public');
        }

        unset($validated['featured_image_file'], $validated['og_image_file']);

        $post->update($validated);
        AuditLog::log('update', 'blog_posts', $post->id, "Updated blog post: {$post->title}");

        return back()->with('success', 'Blog post updated successfully.');
    }

    public function destroyPost(BlogPost $post)
    {
        $title = $post->title;
        if ($post->featured_image && Storage::disk('public')->exists($post->featured_image)) {
            Storage::disk('public')->delete($post->featured_image);
        }
        $post->delete();
        AuditLog::log('delete', 'blog_posts', null, "Deleted blog post: {$title}");

        return back()->with('success', 'Blog post deleted.');
    }

    public function storeCategory(Request $request)
    {
        $slug = $request->input('slug') ?: Str::slug($request->input('name', ''));
        $request->merge(['slug' => $slug]);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'string', 'max:120', 'unique:blog_categories,slug'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $category = BlogCategory::create($validated);
        AuditLog::log('create', 'blog_categories', $category->id, "Created blog category: {$category->name}");

        return back()->with('success', 'Category created.');
    }

    public function destroyCategory(BlogCategory $category)
    {
        $category->delete();
        return back()->with('success', 'Category deleted.');
    }

    private function validatePost(Request $request, ?int $ignoreId = null): array
    {
        $slug = $request->input('slug') ?: Str::slug($request->input('title', ''));
        $request->merge(['slug' => $slug]);

        return $request->validate([
            'blog_category_id' => ['nullable', 'exists:blog_categories,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('blog_posts', 'slug')->ignore($ignoreId)],
            'excerpt' => ['nullable', 'string', 'max:1000'],
            'content' => ['required', 'string'],
            'tags' => ['nullable', 'array'],
            'status' => ['required', 'in:draft,published,scheduled'],
            'published_at' => ['nullable', 'date'],
            'is_featured' => ['boolean'],
            'is_popular' => ['boolean'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:500'],
            'featured_image_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
            'og_image_file' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
        ]);
    }
}
