<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class WebsiteNewsletterController extends Controller
{
    public function index(Request $request)
    {
        $query = NewsletterSubscriber::query();
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('search')) {
            $query->where('email', 'like', '%' . $request->input('search') . '%');
        }

        $subscribers = $query->latest('id')->paginate(20)->withQueryString();
        $stats = [
            'total' => NewsletterSubscriber::count(),
            'active' => NewsletterSubscriber::where('status', 'active')->count(),
            'unsubscribed' => NewsletterSubscriber::where('status', 'unsubscribed')->count(),
        ];

        return Inertia::render('WebsiteManagement/Newsletter', [
            'subscribers' => $subscribers,
            'stats' => $stats,
            'filters' => $request->only(['status', 'search']),
        ]);
    }

    public function toggleStatus(NewsletterSubscriber $subscriber)
    {
        $newStatus = $subscriber->status === 'active' ? 'unsubscribed' : 'active';
        $subscriber->update([
            'status' => $newStatus,
            'unsubscribed_at' => $newStatus === 'unsubscribed' ? now() : null,
            'subscribed_at' => $newStatus === 'active' ? ($subscriber->subscribed_at ?? now()) : $subscriber->subscribed_at,
        ]);

        AuditLog::log('update', 'newsletter_subscribers', $subscriber->id, "Changed subscriber {$subscriber->email} status to {$newStatus}");

        return back()->with('success', 'Subscriber status updated.');
    }

    public function destroy(NewsletterSubscriber $subscriber)
    {
        $email = $subscriber->email;
        $subscriber->delete();
        AuditLog::log('delete', 'newsletter_subscribers', null, "Removed subscriber {$email}");

        return back()->with('success', 'Subscriber removed.');
    }

    public function bulkDelete(Request $request)
    {
        $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer']]);
        $count = NewsletterSubscriber::whereIn('id', $request->input('ids'))->delete();
        AuditLog::log('delete', 'newsletter_subscribers', null, "Bulk deleted {$count} subscribers");

        return back()->with('success', "{$count} subscriber(s) deleted.");
    }

    public function exportCsv(): StreamedResponse
    {
        $subscribers = NewsletterSubscriber::orderBy('id')->get();

        return response()->streamDownload(function () use ($subscribers) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['ID', 'Email', 'Status', 'Source Page', 'Consent Given', 'Subscribed At']);
            foreach ($subscribers as $sub) {
                fputcsv($out, [
                    $sub->id,
                    $sub->email,
                    $sub->status,
                    $sub->source_page,
                    $sub->consent_given ? 'Yes' : 'No',
                    $sub->subscribed_at?->toDateTimeString() ?? $sub->created_at?->toDateTimeString(),
                ]);
            }
            fclose($out);
        }, 'newsletter-subscribers-' . date('Y-m-d') . '.csv');
    }
}
