<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\JobApplication;
use App\Models\JobPosting;
use App\Models\NewsletterSubscriber;
use App\Models\PortfolioProject;
use App\Models\WebsiteEnquiry;
use App\Models\WebsiteService;
use Inertia\Inertia;

class WebsiteDashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'total_enquiries' => WebsiteEnquiry::count(),
            'new_enquiries' => WebsiteEnquiry::where('status', 'new')->count(),
            'published_blogs' => BlogPost::published()->count(),
            'published_services' => WebsiteService::published()->count(),
            'active_vacancies' => JobPosting::open()->count(),
            'pending_applications' => JobApplication::where('status', 'received')->count(),
            'newsletter_subscribers' => NewsletterSubscriber::where('status', 'active')->count(),
            'published_portfolio' => PortfolioProject::published()->count(),
        ];

        $recentEnquiries = WebsiteEnquiry::with('assignedEmployee:id,full_name')
            ->latest()
            ->limit(6)
            ->get();

        $recentArticles = BlogPost::with(['category:id,name', 'author:id,name'])
            ->latest('published_at')
            ->latest('id')
            ->limit(5)
            ->get();

        return Inertia::render('WebsiteManagement/Dashboard', [
            'stats' => $stats,
            'recentEnquiries' => $recentEnquiries,
            'recentArticles' => $recentArticles,
        ]);
    }
}
