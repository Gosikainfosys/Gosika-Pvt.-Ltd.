<?php

namespace App\Http\Controllers;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\AuditLog;
use App\Models\Batch;
use App\Models\BatchStudent;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\EnrollmentFeeAccount;
use App\Models\JobApplication;
use App\Models\JobPosting;
use App\Models\NewsletterSubscriber;
use App\Models\Notification;
use App\Models\PortfolioProject;
use App\Models\Student;
use App\Models\WebsiteEnquiry;
use App\Models\WebsiteNavItem;
use App\Models\WebsiteSection;
use App\Models\WebsiteSeoPage;
use App\Models\WebsiteService;
use App\Models\WebsiteSetting;
use App\Models\WebsiteTestimonial;
use App\Services\TrainingNumberGenerator;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PublicWebsiteController extends Controller
{
    private function sharedData(string $pageKey, array $overrides = []): array
    {
        $settings = WebsiteSetting::current();
        $seoPage = WebsiteSeoPage::where('page_key', $pageKey)->first();
        $canonicalUrl = $overrides['canonical_url']
            ?? $seoPage?->canonical_url
            ?? request()->url();

        $navItems = WebsiteNavItem::where('location', 'header')
            ->whereNull('parent_id')
            ->where('is_active', true)
            ->with(['children' => fn ($q) => $q->where('is_active', true)->orderBy('display_order')])
            ->orderBy('display_order')
            ->get();

        $footerServices = WebsiteService::published()
            ->orderBy('display_order')
            ->limit(5)
            ->get(['id', 'title', 'slug']);

        $seoTitle = $overrides['seo_title']
            ?? $seoPage?->seo_title
            ?? $settings->default_seo_title
            ?? $settings->company_name;

        $metaDescription = $overrides['meta_description']
            ?? $seoPage?->meta_description
            ?? $settings->default_seo_description;

        return [
            'site' => $settings,
            'navItems' => $navItems,
            'footerServices' => $footerServices,
            'seo' => [
                'title' => $seoTitle,
                'description' => $metaDescription,
                'keywords' => $overrides['keywords'] ?? $seoPage?->keywords,
                'canonical_url' => $canonicalUrl,
                'og_title' => $overrides['og_title'] ?? $seoPage?->og_title ?? $seoTitle,
                'og_description' => $overrides['og_description'] ?? $seoPage?->og_description ?? $metaDescription,
                'og_image' => $overrides['og_image'] ?? $seoPage?->og_image_url ?? $settings->default_og_image_url ?? $settings->logo_url,
                'robots_index' => $seoPage ? $seoPage->robots_index : true,
                'structured_data' => $overrides['structured_data'] ?? $seoPage?->structured_data_json,
            ],
        ];
    }

    public function home()
    {
        $sections = WebsiteSection::where('page', 'home')
            ->orderBy('display_order')
            ->get()
            ->keyBy('section_key');

        $services = WebsiteService::published()
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        $testimonials = WebsiteTestimonial::published()
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        $blogsHeader = $sections->get('blogs_header');
        $postCount = (int) ($blogsHeader?->content_json['post_count'] ?? 3);
        $sortOrder = $blogsHeader?->content_json['sort_order'] ?? 'latest';

        $blogsQuery = BlogPost::published()->with(['category', 'author:id,name']);
        if ($sortOrder === 'popular') {
            $blogsQuery->orderByDesc('is_popular')->orderByDesc('views_count')->orderByDesc('published_at');
        } elseif ($sortOrder === 'featured') {
            $blogsQuery->orderByDesc('is_featured')->orderByDesc('published_at');
        } else {
            $blogsQuery->orderByDesc('published_at')->orderByDesc('id');
        }

        $blogs = $blogsQuery->limit(max(1, min(12, $postCount)))->get();
        $featuredProjects = PortfolioProject::published()
            ->where('is_featured', true)
            ->orderBy('display_order')
            ->orderByDesc('completion_date')
            ->limit(3)
            ->get();

        return Inertia::render('Public/Home', [
            ...$this->sharedData('home'),
            'sections' => $sections,
            'services' => $services,
            'featuredProjects' => $featuredProjects,
            'testimonials' => $testimonials,
            'blogs' => $blogs,
        ]);
    }

    public function about()
    {
        $aboutSection = WebsiteSection::where('section_key', 'about_story')->first();
        $servicesCount = WebsiteService::published()->count();
        $portfolioCount = PortfolioProject::published()->count();

        return Inertia::render('Public/About', [
            ...$this->sharedData('about'),
            'aboutSection' => $aboutSection,
            'servicesCount' => $servicesCount,
            'portfolioCount' => $portfolioCount,
        ]);
    }

    public function services()
    {
        $services = WebsiteService::published()
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        $header = WebsiteSection::where('section_key', 'services_header')->first();

        return Inertia::render('Public/Services', [
            ...$this->sharedData('services'),
            'services' => $services,
            'header' => $header,
        ]);
    }

    public function serviceShow(string $slug)
    {
        $isPreview = request()->boolean('preview') && optional(request()->user())->role === 'admin';
        $query = $isPreview ? WebsiteService::where('slug', $slug) : WebsiteService::published()->where('slug', $slug);
        $service = $query->firstOrFail();

        $otherServices = WebsiteService::published()
            ->where('id', '!=', $service->id)
            ->orderBy('display_order')
            ->limit(5)
            ->get();

        return Inertia::render('Public/ServiceDetail', [
            ...$this->sharedData('services', [
                'seo_title'       => $service->seo_title ?: ($service->title . ' | Gosika Infosys'),
                'meta_description'=> $service->seo_description ?: $service->short_description,
                'og_image'        => $service->image_url,
                'structured_data' => [
                    '@context' => 'https://schema.org',
                    '@type' => 'Service',
                    '@id' => url('/services/' . $service->slug) . '#service',
                    'name' => $service->title,
                    'description' => $service->short_description ?: strip_tags($service->detailed_description ?? ''),
                    'provider' => ['@id' => 'https://gosikainfosys.com.np/#organization'],
                    'areaServed' => ['@type' => 'Country', 'name' => 'Nepal'],
                    'url' => url('/services/' . $service->slug),
                ],
            ]),
            'service'       => $service,
            'otherServices' => $otherServices,
            'isPreview'     => $isPreview,
        ]);
    }

    public function solutions()
    {
        $solutionsSection = WebsiteSection::where('section_key', 'solutions_overview')->first();
        $services = WebsiteService::published()->orderBy('display_order')->get();

        return Inertia::render('Public/Solutions', [
            ...$this->sharedData('solutions'),
            'solutionsSection' => $solutionsSection,
            'services' => $services,
        ]);
    }

    public function portfolio(Request $request)
    {
        $category = $request->input('category');
        $query = PortfolioProject::published()->orderBy('display_order')->orderByDesc('completion_date');

        if ($category) {
            $query->where('category', $category);
        }

        $projects = $query->paginate(9)->withQueryString();
        $categories = PortfolioProject::published()
            ->whereNotNull('category')
            ->distinct()
            ->pluck('category');

        return Inertia::render('Public/Portfolio', [
            ...$this->sharedData('portfolio'),
            'projects' => $projects,
            'categories' => $categories,
            'activeCategory' => $category,
        ]);
    }

    public function portfolioShow(string $slug)
    {
        $project = PortfolioProject::published()->where('slug', $slug)->firstOrFail();

        return Inertia::render('Public/PortfolioDetail', [
            ...$this->sharedData('portfolio', [
                'seo_title' => $project->project_name . ' | Gosika Portfolio',
                'meta_description' => str(strip_tags($project->description ?? ''))->limit(155)->toString(),
                'og_image' => $project->thumbnail_url,
            ]),
            'project' => $project,
        ]);
    }

    public function blog(Request $request)
    {
        $categorySlug = $request->input('category');
        $search = $request->input('search');

        $query = BlogPost::published()->with(['category', 'author:id,name']);

        if ($categorySlug) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        $posts = $query->orderByDesc('published_at')->orderByDesc('id')->paginate(9)->withQueryString();
        $categories = BlogCategory::withCount(['posts' => fn ($q) => $q->published()])->get();

        return Inertia::render('Public/Blog', [
            ...$this->sharedData('blog'),
            'posts' => $posts,
            'categories' => $categories,
            'filters' => $request->only(['category', 'search']),
        ]);
    }

    public function blogShow(string $slug)
    {
        $isPreview = request()->boolean('preview') && optional(request()->user())->role === 'admin';
        $query = $isPreview
            ? BlogPost::with(['category', 'author:id,name'])->where('slug', $slug)
            : BlogPost::published()->with(['category', 'author:id,name'])->where('slug', $slug);
        $post = $query->firstOrFail();

        // Don't count views on preview
        if (!$isPreview) {
            $post->increment('views_count');
        }

        $related = BlogPost::published()
            ->with('category')
            ->where('id', '!=', $post->id)
            ->when($post->blog_category_id, fn ($q) => $q->where('blog_category_id', $post->blog_category_id))
            ->orderByDesc('published_at')
            ->limit(3)
            ->get();

        return Inertia::render('Public/BlogDetail', [
            ...$this->sharedData('blog', [
                'seo_title'       => $post->seo_title ?: ($post->title . ' | Gosika Blog'),
                'meta_description'=> $post->seo_description ?: $post->excerpt,
                'og_image'        => $post->og_image_url,
                'structured_data' => [
                    '@context' => 'https://schema.org',
                    '@type' => 'Article',
                    '@id' => url('/blog/' . $post->slug) . '#article',
                    'headline' => $post->title,
                    'description' => $post->excerpt,
                    'image' => $post->featured_image_url ? [$post->featured_image_url] : [],
                    'datePublished' => optional($post->published_at)?->toAtomString(),
                    'dateModified' => optional($post->updated_at)?->toAtomString(),
                    'author' => $post->author ? ['@type' => 'Person', 'name' => $post->author->name] : null,
                    'publisher' => ['@id' => 'https://gosikainfosys.com.np/#organization'],
                    'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => url('/blog/' . $post->slug)],
                ],
            ]),
            'post'         => $post,
            'relatedPosts' => $related,
            'isPreview'    => $isPreview,
        ]);
    }

    public function careers()
    {
        $jobs = JobPosting::open()->orderByDesc('id')->get();

        return Inertia::render('Public/Careers', [
            ...$this->sharedData('careers'),
            'jobs' => $jobs,
        ]);
    }

    public function careerShow(string $slug)
    {
        $job = JobPosting::open()->where('slug', $slug)->firstOrFail();

        return Inertia::render('Public/CareerDetail', [
            ...$this->sharedData('careers', [
                'seo_title' => $job->title . ' | Careers at Gosika Infosys',
                'meta_description' => str(strip_tags($job->description))->limit(155)->toString(),
            ]),
            'job' => $job,
        ]);
    }

    public function contact(Request $request)
    {
        $services = WebsiteService::published()->orderBy('display_order')->get(['id', 'title', 'slug']);

        return Inertia::render('Public/Contact', [
            ...$this->sharedData('contact'),
            'servicesList' => $services,
            'initialFormType' => $request->input('type', 'contact_us'),
            'initialService' => $request->input('service', ''),
        ]);
    }

    public function training(Request $request)
    {
        $courses = Course::with('category')
            ->where('status', 'active')
            ->orderBy('name')
            ->get();

        $batches = Batch::query()
            ->whereIn('status', ['planned', 'active'])
            ->withCount(['students as enrolled_students_count' => fn ($query) => $query->where('status', 'active')])
            ->orderBy('start_date')
            ->get(['id', 'course_id', 'name', 'start_date', 'capacity', 'status']);

        return Inertia::render('Public/Training', [
            ...$this->sharedData('training', [
                'seo_title' => 'Training Courses | Gosika Infosys',
                'meta_description' => 'Explore professional training courses and enroll online with Gosika Infosys.',
            ]),
            'courses' => $courses,
            'batches' => $batches,
            'selectedCourseId' => $request->query('course'),
        ]);
    }

    public function trainingCourse(Course $course)
    {
        abort_unless($course->status === 'active', 404);
        $course->load('category');

        return Inertia::render('Public/TrainingCourse', [
            ...$this->sharedData('training', [
                'seo_title' => $course->name.' | Training Courses',
                'meta_description' => str(strip_tags($course->description ?? 'Explore course details and enroll online with Gosika Infosys.'))
                    ->limit(155)
                    ->toString(),
            ]),
            'course' => $course,
        ]);
    }

    public function trainingCourseCover(Course $course)
    {
        $path = $course->cover_image;
        abort_unless($path && !str_contains($path, '..') && !str_contains($path, '\\'), 404);
        abort_unless(Storage::disk('public')->exists($path), 404);

        return Storage::disk('public')->response($path);
    }

    public function submitTrainingEnrollment(
        Request $request,
        Course $course,
        TrainingNumberGenerator $numberGenerator
    ) {
        abort_unless($course->status === 'active', 404);

        $validated = $request->validate([
            'full_name' => ['required', 'string', 'max:255'],
            'mobile' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'gender' => ['nullable', 'string', 'max:30'],
            'permanent_address' => ['nullable', 'string', 'max:2000'],
            'current_address' => ['nullable', 'string', 'max:2000'],
            'guardian_name' => ['nullable', 'string', 'max:255'],
            'guardian_mobile' => ['nullable', 'string', 'max:30'],
            'education_qualification' => ['nullable', 'string', 'max:255'],
            'previous_experience' => ['nullable', 'string', 'max:2000'],
            'batch_id' => [
                'nullable',
                'integer',
                Rule::exists('batches', 'id')->where('course_id', $course->id)->whereIn('status', ['planned', 'active']),
            ],
        ]);

        $enrollment = DB::transaction(function () use ($validated, $course, $numberGenerator, $request) {
            $course = Course::query()->where('status', 'active')->lockForUpdate()->findOrFail($course->id);

            $existingStudent = Student::query()
                ->where('mobile', $validated['mobile'])
                ->when($validated['email'] ?? null, fn ($query, $email) => $query->orWhere('email', $email))
                ->exists();
            if ($existingStudent) {
                throw ValidationException::withMessages([
                    'mobile' => 'A student with this phone number or email already exists. Please contact the training office to enroll.',
                ]);
            }

            $batch = null;
            if (!empty($validated['batch_id'])) {
                $batch = Batch::query()->lockForUpdate()->findOrFail($validated['batch_id']);
                if ($batch->course_id !== $course->id || !in_array($batch->status, ['planned', 'active'], true)) {
                    throw ValidationException::withMessages(['batch_id' => 'This batch is no longer available for the selected course.']);
                }

                $enrolledCount = BatchStudent::where('batch_id', $batch->id)->where('status', 'active')->count();
                if ($enrolledCount >= $batch->capacity) {
                    throw ValidationException::withMessages(['batch_id' => 'This batch is full. Please select another batch.']);
                }
            }

            $today = now()->toDateString();
            $student = Student::create([
                'student_id' => $numberGenerator->generateConfigured(
                    'student_id_format',
                    'GOS-STU-{YEAR}-{NUMBER}',
                    'students',
                    'student_id'
                ),
                ...collect($validated)->only([
                    'full_name', 'mobile', 'email', 'date_of_birth', 'gender',
                    'permanent_address', 'current_address', 'guardian_name', 'guardian_mobile',
                    'education_qualification', 'previous_experience',
                ])->all(),
                'registration_date' => $today,
                'status' => 'active',
            ]);

            $syllabus = $course->syllabusVersions()->where('status', 'published')->latest('version')->first();
            $admissionNumber = $numberGenerator->generateConfigured(
                'admission_number_format',
                'GOS-ADM-{YEAR}-{NUMBER}',
                'enrollments',
                'admission_number'
            );
            $enrollment = Enrollment::create([
                'admission_number' => $admissionNumber,
                'student_id' => $student->id,
                'course_id' => $course->id,
                'batch_id' => $batch?->id,
                'syllabus_version_id' => $syllabus?->id,
                'enrollment_date' => $today,
                'course_fee_snapshot' => $course->course_fee,
                'admission_fee_snapshot' => $course->admission_fee,
                'duration_snapshot' => $course->duration,
                'duration_unit_snapshot' => $course->duration_unit,
                'course_snapshot' => $course->only([
                    'name', 'course_code', 'duration', 'duration_unit', 'course_fee',
                    'admission_fee', 'total_classes', 'total_training_hours',
                ]),
                'status' => 'active',
            ]);

            $netPayable = (float) $course->course_fee + (float) $course->admission_fee;
            EnrollmentFeeAccount::create([
                'enrollment_id' => $enrollment->id,
                'gross_course_fee' => $course->course_fee,
                'admission_fee' => $course->admission_fee,
                'additional_charges' => 0,
                'discount' => 0,
                'net_payable' => $netPayable,
                'amount_paid' => 0,
                'remaining_balance' => $netPayable,
                'status' => $netPayable > 0 ? 'pending' : 'paid',
            ]);

            if ($batch) {
                BatchStudent::create([
                    'batch_id' => $batch->id,
                    'student_id' => $student->id,
                    'assigned_at' => $today,
                    'status' => 'active',
                ]);
            }

            AuditLog::create([
                'user_name' => 'Public enrollment form',
                'action' => 'create',
                'module' => 'training_admission',
                'record_id' => $enrollment->id,
                'description' => 'Public enrollment created admission '.$enrollment->admission_number,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'details' => ['course_id' => $course->id, 'student_id' => $student->id],
            ]);

            Notification::create([
                'type' => 'training_enrollment',
                'title' => 'New Public Training Enrollment',
                'message' => $student->full_name.' enrolled in '.$course->name.' ('.$enrollment->admission_number.').',
                'link' => '/training/admissions',
            ]);

            return $enrollment;
        });

        return redirect()->route('public.training')
            ->with('success', 'Enrollment confirmed. Your admission number is '.$enrollment->admission_number.'.');
    }

    public function submitEnquiry(Request $request)
    {
        // Honeypot check against automated bots
        if ($request->filled('website_url_hp')) {
            return back()->with('success', 'Thank you! Your enquiry has been received.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:40'],
            'company' => ['nullable', 'string', 'max:150'],
            'interested_service' => [
                \Illuminate\Validation\Rule::requiredIf($request->input('form_type') === 'get_quote'),
                'nullable',
                'string',
                'max:150',
            ],
            'project_budget' => ['nullable', 'string', 'max:100'],
            'project_timeline' => ['nullable', 'string', 'max:100'],
            'message' => ['required', 'string', 'min:5', 'max:5000'],
            'source_page' => ['nullable', 'string', 'max:255'],
            'form_type' => ['nullable', 'in:quick_enquiry,contact_us,get_quote,start_project,service_enquiry'],
        ]);

        $enquiry = WebsiteEnquiry::create([
            'name' => strip_tags($validated['name']),
            'email' => $validated['email'],
            'phone' => !empty($validated['phone']) ? strip_tags($validated['phone']) : null,
            'company' => !empty($validated['company']) ? strip_tags($validated['company']) : null,
            'interested_service' => $validated['interested_service'] ?? null,
            'project_budget' => $validated['project_budget'] ?? null,
            'project_timeline' => $validated['project_timeline'] ?? null,
            'message' => strip_tags($validated['message']),
            'source_page' => $validated['source_page'] ?? url()->previous(),
            'form_type' => $validated['form_type'] ?? 'contact_us',
            'status' => 'new',
            'ip_address' => $request->ip(),
        ]);

        Notification::create([
            'type' => 'website_enquiry',
            'title' => 'New Website Enquiry: ' . $enquiry->name,
            'message' => ($enquiry->interested_service ? "[{$enquiry->interested_service}] " : '') . str($enquiry->message)->limit(90),
            'link' => '/website-management/enquiries',
        ]);

        return back()->with('success', 'Thank you for reaching out! Our team will contact you shortly.');
    }

    public function submitJobApplication(Request $request, string $slug)
    {
        if ($request->filled('website_url_hp')) {
            return back()->with('success', 'Application submitted successfully.');
        }

        $job = JobPosting::open()->where('slug', $slug)->firstOrFail();

        $validated = $request->validate([
            'applicant_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['required', 'string', 'max:40'],
            'cv' => ['required', 'file', 'mimes:pdf,doc,docx', 'max:5120'],
            'cover_letter' => ['nullable', 'string', 'max:5000'],
        ]);

        $cvPath = $request->file('cv')->store('careers/cvs', 'local');

        $application = JobApplication::create([
            'job_posting_id' => $job->id,
            'applicant_name' => strip_tags($validated['applicant_name']),
            'email' => $validated['email'],
            'phone' => strip_tags($validated['phone']),
            'cv_path' => $cvPath,
            'cover_letter' => $validated['cover_letter'] ? strip_tags($validated['cover_letter']) : null,
            'status' => 'received',
        ]);

        Notification::create([
            'type' => 'job_application',
            'title' => 'New Job Application: ' . $application->applicant_name,
            'message' => 'Applied for ' . $job->title,
            'link' => '/website-management/careers',
        ]);

        return back()->with('success', 'Your application has been submitted! We will review your CV and get in touch.');
    }

    public function subscribeNewsletter(Request $request)
    {
        if ($request->filled('website_url_hp')) {
            return back()->with('success', 'Subscribed successfully.');
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:150'],
            'source_page' => ['nullable', 'string', 'max:255'],
        ]);

        $existing = NewsletterSubscriber::where('email', strtolower($validated['email']))->first();

        if ($existing && $existing->status === 'active') {
            return back()->with('info', 'You are already subscribed to our newsletter.');
        }

        if ($existing) {
            $existing->update([
                'status' => 'active',
                'consent_given' => true,
                'subscribed_at' => now(),
                'unsubscribed_at' => null,
            ]);
        } else {
            NewsletterSubscriber::create([
                'email' => strtolower($validated['email']),
                'status' => 'active',
                'source_page' => $validated['source_page'] ?? url()->previous(),
                'consent_given' => true,
                'ip_address' => $request->ip(),
                'subscribed_at' => now(),
            ]);
        }

        return back()->with('success', 'Thank you for subscribing to Gosika Infosys updates!');
    }

    public function sitemap(): Response
    {
        $urls = [
            ['loc' => url('/'), 'lastmod' => null],
            ['loc' => url('/about'), 'lastmod' => null],
            ['loc' => url('/services'), 'lastmod' => null],
            ['loc' => url('/solutions'), 'lastmod' => null],
            ['loc' => url('/portfolio'), 'lastmod' => null],
            ['loc' => url('/blog'), 'lastmod' => null],
            ['loc' => url('/careers'), 'lastmod' => null],
            ['loc' => url('/contact'), 'lastmod' => null],
            ['loc' => url('/training'), 'lastmod' => null],
        ];

        foreach (WebsiteService::published()->get(['slug', 'updated_at']) as $service) {
            $urls[] = ['loc' => url('/services/' . $service->slug), 'lastmod' => $service->updated_at];
        }
        foreach (BlogPost::published()->get(['slug', 'updated_at']) as $post) {
            $urls[] = ['loc' => url('/blog/' . $post->slug), 'lastmod' => $post->updated_at];
        }
        foreach (PortfolioProject::published()->get(['slug', 'updated_at']) as $project) {
            $urls[] = ['loc' => url('/portfolio/' . $project->slug), 'lastmod' => $project->updated_at];
        }
        foreach (JobPosting::open()->get(['slug', 'updated_at']) as $job) {
            $urls[] = ['loc' => url('/careers/' . $job->slug), 'lastmod' => $job->updated_at];
        }
        foreach (Course::where('status', 'active')->get(['id', 'updated_at']) as $course) {
            $urls[] = ['loc' => url('/training/courses/'.$course->id), 'lastmod' => $course->updated_at];
        }

        $xml = view('seo.sitemap', ['urls' => $urls])->render();

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    public function robots(): Response
    {
        $settings = WebsiteSetting::current();
        if ($settings->robots_txt_custom) {
            $content = rtrim($settings->robots_txt_custom) . "\n" . implode("\n", [
                'Disallow: /dashboard',
                'Disallow: /login',
                'Disallow: /forgot-password',
                'Disallow: /reset-password',
                'Disallow: /verify-email',
                'Disallow: /verify-id/',
                'Disallow: /website-management',
                'Disallow: /api/',
                'Disallow: /employees',
                'Disallow: /departments',
                'Disallow: /attendance',
                'Disallow: /leave-management',
                'Disallow: /holidays',
                'Disallow: /payroll',
                'Disallow: /employee-id-cards',
                'Disallow: /projects',
                'Disallow: /tasks',
                'Disallow: /meetings',
                'Disallow: /calendar',
                'Disallow: /announcements',
                'Disallow: /finance',
                'Disallow: /assets',
                'Disallow: /inventory',
                'Disallow: /suppliers',
                'Disallow: /documents',
                'Disallow: /employee-documents',
                'Disallow: /document-templates',
                'Disallow: /reports',
                'Disallow: /company-settings',
                'Disallow: /audit-logs',
                'Disallow: /profile',
                'Disallow: /notifications',
                'Sitemap: ' . url('/sitemap.xml'),
            ]);
            return response($content, 200, ['Content-Type' => 'text/plain']);
        }

        $content = implode("\n", [
            'User-agent: *',
            'Allow: /',
            'Disallow: /dashboard',
            'Disallow: /login',
            'Disallow: /forgot-password',
            'Disallow: /reset-password',
            'Disallow: /verify-email',
            'Disallow: /verify-id/',
            'Disallow: /website-management',
            'Disallow: /api/',
            'Disallow: /employees',
            'Disallow: /departments',
            'Disallow: /attendance',
            'Disallow: /leave-management',
            'Disallow: /holidays',
            'Disallow: /payroll',
            'Disallow: /employee-id-cards',
            'Disallow: /projects',
            'Disallow: /tasks',
            'Disallow: /meetings',
            'Disallow: /calendar',
            'Disallow: /announcements',
            'Disallow: /finance',
            'Disallow: /assets',
            'Disallow: /inventory',
            'Disallow: /suppliers',
            'Disallow: /documents',
            'Disallow: /employee-documents',
            'Disallow: /document-templates',
            'Disallow: /reports',
            'Disallow: /company-settings',
            'Disallow: /audit-logs',
            'Disallow: /profile',
            'Disallow: /notifications',
            'Sitemap: ' . url('/sitemap.xml'),
        ]);

        return response($content, 200, ['Content-Type' => 'text/plain']);
    }

    public function apiSummary()
    {
        $settings = WebsiteSetting::current();

        return response()->json([
            'company' => [
                'company_name' => $settings->company_name,
                'tagline' => $settings->tagline,
                'address' => $settings->address,
                'phone' => $settings->phone,
                'email' => $settings->email,
                'website_url' => $settings->website_url,
                'business_hours' => $settings->business_hours,
                'social_links' => $settings->social_links,
                'logo_url' => $settings->logo_url,
            ],
            'sections' => WebsiteSection::where('is_visible', true)->orderBy('display_order')->get(),
            'services' => WebsiteService::published()->orderBy('display_order')->get(),
            'testimonials' => WebsiteTestimonial::published()->orderBy('display_order')->get(),
            'blogs' => BlogPost::published()->with('category:id,name,slug')->orderByDesc('published_at')->limit(6)->get(),
            'portfolio' => PortfolioProject::published()->orderBy('display_order')->limit(6)->get(),
        ]);
    }
}
