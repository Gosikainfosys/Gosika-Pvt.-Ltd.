import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Save, ExternalLink } from 'lucide-react';

export default function About({ section }) {
    const form = useForm({
        badge_text: section?.badge_text ?? '',
        title: section?.title ?? '',
        subtitle: section?.subtitle ?? '',
        description: section?.description ?? '',
        is_visible: section?.is_visible ?? true,
        display_order: section?.display_order ?? 1,
        content_json: section?.content_json ?? { mission: '', vision: '', stats: [] },
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(`/website-management/sections/${section.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="About Us Management">
            <Head title="About Us Management" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124]">About Us Management</h1>
                    <p className="text-xs text-[#6B7280]">Update company story, mission, vision, and highlight counters</p>
                </div>
                <a href="/about" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-white border border-gray-200 rounded-lg">
                    <ExternalLink className="h-3.5 w-3.5 text-[#FF5500]" />
                    <span>View About Page</span>
                </a>
            </div>

            <form onSubmit={submit} className="bg-white rounded-xl border border-[#E5E7EB] p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Badge Text</label>
                        <input type="text" value={form.data.badge_text} onChange={(e) => form.setData('badge_text', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Headline</label>
                        <input type="text" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Company Story / Description</label>
                    <textarea rows={4} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Mission Statement</label>
                        <textarea rows={3} value={form.data.content_json?.mission ?? ''} onChange={(e) => form.setData('content_json', { ...form.data.content_json, mission: e.target.value })} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Vision Statement</label>
                        <textarea rows={3} value={form.data.content_json?.vision ?? ''} onChange={(e) => form.setData('content_json', { ...form.data.content_json, vision: e.target.value })} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end">
                    <button type="submit" disabled={form.processing} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#FF5500] text-white text-xs font-bold">
                        <Save className="h-4 w-4" />
                        <span>{form.processing ? 'Saving...' : 'Save About Page'}</span>
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
