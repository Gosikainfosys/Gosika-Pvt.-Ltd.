import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Save, ExternalLink, Plus, Trash2 } from 'lucide-react';

export default function Solutions({ section }) {
    const form = useForm({
        badge_text: section?.badge_text ?? '',
        title: section?.title ?? '',
        description: section?.description ?? '',
        is_visible: section?.is_visible ?? true,
        display_order: section?.display_order ?? 1,
        content_json: section?.content_json ?? { solutions: [] },
    });

    const solutions = form.data.content_json?.solutions || [];

    const addSolution = () => {
        form.setData('content_json', {
            ...form.data.content_json,
            solutions: [...solutions, { title: '', tag: 'Enterprise', description: '', highlights: [] }],
        });
    };

    const updateSolution = (idx, field, val) => {
        const next = [...solutions];
        next[idx] = { ...next[idx], [field]: val };
        form.setData('content_json', { ...form.data.content_json, solutions: next });
    };

    const removeSolution = (idx) => {
        form.setData('content_json', {
            ...form.data.content_json,
            solutions: solutions.filter((_, i) => i !== idx),
        });
    };

    const submit = (e) => {
        e.preventDefault();
        form.post(`/website-management/sections/${section.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Solutions Management">
            <Head title="Solutions Management" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124]">Solutions Management</h1>
                    <p className="text-xs text-[#6B7280]">Configure industry platforms showcased on the Solutions page</p>
                </div>
                <a href="/solutions" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-white border border-gray-200 rounded-lg">
                    <ExternalLink className="h-3.5 w-3.5 text-[#FF5500]" />
                    <span>View Solutions Page</span>
                </a>
            </div>

            <form onSubmit={submit} className="bg-white rounded-xl border border-[#E5E7EB] p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Badge</label>
                        <input type="text" value={form.data.badge_text} onChange={(e) => form.setData('badge_text', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Page Title</label>
                        <input type="text" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                    <textarea rows={2} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold text-gray-700 uppercase">Solution Cards</h3>
                        <button type="button" onClick={addSolution} className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5500]">
                            <Plus className="h-3.5 w-3.5" /> Add Solution
                        </button>
                    </div>
                    {solutions.map((sol, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                                    <input type="text" placeholder="Solution Title" value={sol.title} onChange={(e) => updateSolution(idx, 'title', e.target.value)} className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg" />
                                    <input type="text" placeholder="Tag (e.g. Enterprise)" value={sol.tag} onChange={(e) => updateSolution(idx, 'tag', e.target.value)} className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg" />
                                </div>
                                <button type="button" onClick={() => removeSolution(idx)} className="p-1.5 text-red-500 hover:bg-red-50 rounded">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                            <textarea rows={2} placeholder="Description" value={sol.description} onChange={(e) => updateSolution(idx, 'description', e.target.value)} className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg" />
                            <input
                                type="text"
                                placeholder="Highlights (comma-separated)"
                                value={(sol.highlights || []).join(', ')}
                                onChange={(e) => updateSolution(idx, 'highlights', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                                className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg"
                            />
                        </div>
                    ))}
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end">
                    <button type="submit" disabled={form.processing} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#FF5500] text-white text-xs font-bold">
                        <Save className="h-4 w-4" />
                        <span>{form.processing ? 'Saving...' : 'Save Solutions'}</span>
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
