import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Save, ExternalLink } from 'lucide-react';

const DEFAULT_STATS = [
    { label: 'Projects Delivered', value: '120+' },
    { label: 'Active Enterprise Clients', value: '65+' },
    { label: 'Years of Excellence', value: '6+' },
    { label: 'Support Availability', value: '24/7' },
];

export default function About({ section }) {
    const storedContent = section?.content_json ?? {};
    const storedStats = Array.isArray(storedContent.stats) ? storedContent.stats : [];
    const form = useForm({
        badge_text: section?.badge_text ?? '',
        title: section?.title ?? '',
        subtitle: section?.subtitle ?? '',
        description: section?.description ?? '',
        is_visible: section?.is_visible ?? true,
        display_order: section?.display_order ?? 1,
        content_json: {
            ...storedContent,
            mission: storedContent.mission ?? '',
            vision: storedContent.vision ?? '',
            stats: DEFAULT_STATS.map((stat, index) => ({
                label: storedStats[index]?.label ?? stat.label,
                value: storedStats[index]?.value ?? stat.value,
            })),
        },
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(`/website-management/sections/${section.id}`, { preserveScroll: true });
    };

    const updateStat = (index, field, value) => {
        const stats = form.data.content_json.stats.map((stat, statIndex) => (
            statIndex === index ? { ...stat, [field]: value } : stat
        ));
        form.setData('content_json', { ...form.data.content_json, stats });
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

                <div className="space-y-3">
                    <div>
                        <h2 className="text-sm font-bold text-gray-800">About Page Highlights</h2>
                        <p className="text-xs text-gray-500">Edit the four counters shown on the public About page.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {form.data.content_json.stats.map((stat, index) => (
                            <div key={index} className="p-4 border border-gray-100 rounded-lg space-y-3">
                                <p className="text-xs font-semibold text-gray-700">Highlight {index + 1}</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Value</label>
                                        <input
                                            type="text"
                                            value={stat.value}
                                            onChange={(e) => updateStat(index, 'value', e.target.value)}
                                            maxLength={50}
                                            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Label</label>
                                        <input
                                            type="text"
                                            value={stat.label}
                                            onChange={(e) => updateStat(index, 'label', e.target.value)}
                                            maxLength={100}
                                            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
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
