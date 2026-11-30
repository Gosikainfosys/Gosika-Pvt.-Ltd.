import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Badge from '@/Components/Badge';
import {
    Inbox,
    Newspaper,
    Wrench,
    BriefcaseBusiness,
    MailCheck,
    FolderKanban,
    ExternalLink,
    Plus,
    ArrowRight,
    Sparkles,
} from 'lucide-react';

export default function Dashboard({ stats, recentEnquiries = [], recentArticles = [] }) {
    const cards = [
        { label: 'Total Enquiries', value: stats.total_enquiries, icon: Inbox, color: 'text-[#FF5500]', bg: 'bg-[#FFF0E8]', href: '/website-management/enquiries' },
        { label: 'New Enquiries', value: stats.new_enquiries, icon: Sparkles, color: 'text-amber-600', bg: 'bg-amber-50', href: '/website-management/enquiries?status=new' },
        { label: 'Published Blogs', value: stats.published_blogs, icon: Newspaper, color: 'text-blue-600', bg: 'bg-blue-50', href: '/website-management/blog' },
        { label: 'Published Services', value: stats.published_services, icon: Wrench, color: 'text-emerald-600', bg: 'bg-emerald-50', href: '/website-management/services' },
        { label: 'Active Job Vacancies', value: stats.active_vacancies, icon: BriefcaseBusiness, color: 'text-purple-600', bg: 'bg-purple-50', href: '/website-management/careers' },
        { label: 'Newsletter Subscribers', value: stats.newsletter_subscribers, icon: MailCheck, color: 'text-cyan-600', bg: 'bg-cyan-50', href: '/website-management/newsletter' },
    ];

    return (
        <AdminLayout title="Website Dashboard">
            <Head title="Website Management Dashboard" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124] tracking-tight">Website Management Dashboard</h1>
                    <p className="text-xs text-[#6B7280]">Centralized control for the Gosika Infosys public website</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#202124] bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition"
                    >
                        <ExternalLink className="h-3.5 w-3.5 text-[#FF5500]" />
                        <span>View Live Website</span>
                    </a>
                    <Link
                        href="/website-management/blog"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#FF5500] hover:bg-[#E04B00] rounded-lg transition"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Publish Article</span>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <Link key={c.label} href={c.href} className="bg-white rounded-xl border border-[#E5E7EB] p-4 hover:border-[#FFD6C0] transition shadow-2xs">
                            <div className={`h-9 w-9 rounded-lg ${c.bg} ${c.color} flex items-center justify-center mb-3`}>
                                <Icon className="h-4 w-4" />
                            </div>
                            <p className="text-2xl font-black text-[#202124]">{c.value}</p>
                            <p className="text-[11px] font-semibold text-gray-500 mt-0.5">{c.label}</p>
                        </Link>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 mb-6 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase mr-2">Quick Actions:</span>
                <Link href="/website-management/homepage" className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-[#FFF0E8] hover:text-[#FF5500] text-xs font-semibold text-gray-700 transition">Edit Hero & Sections</Link>
                <Link href="/website-management/services" className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-[#FFF0E8] hover:text-[#FF5500] text-xs font-semibold text-gray-700 transition">Manage Services</Link>
                <Link href="/website-management/portfolio" className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-[#FFF0E8] hover:text-[#FF5500] text-xs font-semibold text-gray-700 transition">Portfolio ({stats.published_portfolio})</Link>
                <Link href="/website-management/enquiries" className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-[#FFF0E8] hover:text-[#FF5500] text-xs font-semibold text-gray-700 transition">Review Enquiries</Link>
                <Link href="/website-management/careers" className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-[#FFF0E8] hover:text-[#FF5500] text-xs font-semibold text-gray-700 transition">Job Applications ({stats.pending_applications} new)</Link>
                <Link href="/website-management/seo" className="px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-[#FFF0E8] hover:text-[#FF5500] text-xs font-semibold text-gray-700 transition">SEO & Sitemap</Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Enquiries */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-[#202124]">Recent Website Enquiries</h2>
                        <Link href="/website-management/enquiries" className="text-xs font-bold text-[#FF5500] inline-flex items-center gap-1">
                            View All <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {recentEnquiries.length === 0 ? (
                            <p className="p-6 text-xs text-gray-400 text-center">No enquiries received yet.</p>
                        ) : (
                            recentEnquiries.map((e) => (
                                <div key={e.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-[#202124] truncate">{e.name} {e.company ? `(${e.company})` : ''}</p>
                                        <p className="text-[11px] text-gray-500 truncate">{e.interested_service || e.form_type} • {e.email}</p>
                                    </div>
                                    <Badge variant={e.status === 'new' ? 'primary' : e.status === 'converted' ? 'success' : 'info'}>
                                        {e.status.replace('_', ' ')}
                                    </Badge>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Recent Published Articles */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-sm font-bold text-[#202124]">Recent Blog Articles</h2>
                        <Link href="/website-management/blog" className="text-xs font-bold text-[#FF5500] inline-flex items-center gap-1">
                            Manage Blog <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {recentArticles.length === 0 ? (
                            <p className="p-6 text-xs text-gray-400 text-center">No articles created yet.</p>
                        ) : (
                            recentArticles.map((post) => (
                                <div key={post.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-[#202124] truncate">{post.title}</p>
                                        <p className="text-[11px] text-gray-500 truncate">
                                            {post.category?.name || 'Uncategorized'} • {post.views_count} views
                                        </p>
                                    </div>
                                    <Badge variant={post.status === 'published' ? 'success' : post.status === 'scheduled' ? 'info' : 'warning'}>
                                        {post.status}
                                    </Badge>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
