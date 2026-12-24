import React, { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Save, Eye, ExternalLink, Plus, Trash2, Upload } from 'lucide-react';

function ImageUploadField({ label, imageUrl, file, isRemoved, objectFit, error, onUpload, onRemove }) {
    const [filePreview, setFilePreview] = useState(null);

    useEffect(() => {
        if (!file) {
            setFilePreview(null);
            return undefined;
        }

        const previewUrl = URL.createObjectURL(file);
        setFilePreview(previewUrl);

        return () => URL.revokeObjectURL(previewUrl);
    }, [file]);

    const previewUrl = filePreview || (isRemoved ? null : imageUrl);

    return (
        <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-4">
            <label className="block text-xs font-semibold text-gray-700">{label}</label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white sm:w-48">
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt={label}
                            className={`h-full w-full ${objectFit === 'cover' ? 'object-cover' : 'object-contain p-2'}`}
                        />
                    ) : (
                        <span className="px-3 text-center text-xs text-gray-400">
                            {isRemoved ? 'Image will be removed when saved' : 'No image selected'}
                        </span>
                    )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
                        <Upload className="h-3.5 w-3.5 text-[#FF5500]" />
                        {previewUrl ? 'Replace image' : 'Upload image'}
                        <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(event) => {
                                const fileToUpload = event.target.files?.[0];
                                event.target.value = '';
                                if (fileToUpload) onUpload(fileToUpload);
                            }}
                        />
                    </label>
                    {previewUrl && (
                        <button
                            type="button"
                            onClick={onRemove}
                            aria-label={`Delete ${label.toLowerCase()}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                        </button>
                    )}
                </div>
            </div>
            {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
        </div>
    );
}

function SectionEditor({ section, titleLabel, children }) {
    const form = useForm({
        badge_text: section?.badge_text ?? '',
        title: section?.title ?? '',
        title_ne: section?.title_ne ?? '',
        subtitle: section?.subtitle ?? '',
        description: section?.description ?? '',
        primary_cta_text: section?.primary_cta_text ?? '',
        primary_cta_url: section?.primary_cta_url ?? '',
        secondary_cta_text: section?.secondary_cta_text ?? '',
        secondary_cta_url: section?.secondary_cta_url ?? '',
        is_visible: section?.is_visible ?? true,
        display_order: section?.display_order ?? 0,
        content_json: section?.content_json ?? {},
        background_image_file: null,
        mascot_image_file: null,
        remove_background_image: false,
        remove_mascot_image: false,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(`/website-management/sections/${section.id}`, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <form onSubmit={submit} className="bg-white rounded-xl border border-[#E5E7EB] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div>
                    <h2 className="text-base font-bold text-[#202124]">{titleLabel}</h2>
                    <p className="text-xs text-gray-500">Section key: <code className="text-[#FF5500]">{section.section_key}</code></p>
                </div>
                <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.data.is_visible}
                            onChange={(e) => form.setData('is_visible', e.target.checked)}
                            className="rounded border-gray-300 text-[#FF5500] focus:ring-[#FF5500]"
                        />
                        Visible on Public Homepage
                    </label>
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-500 font-semibold">Order:</span>
                        <input
                            type="number"
                            value={form.data.display_order}
                            onChange={(e) => form.setData('display_order', e.target.value)}
                            className="w-16 px-2 py-1 text-xs border border-gray-200 rounded-lg"
                        />
                    </div>
                </div>
            </div>

            {children(form)}

            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-[#FF5500]">
                    <Eye className="h-4 w-4" />
                    <span>Preview on Live Homepage</span>
                </a>
                <button
                    type="submit"
                    disabled={form.processing}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#FF5500] hover:bg-[#E04B00] text-white text-xs font-bold transition disabled:opacity-60"
                >
                    <Save className="h-4 w-4" />
                    <span>{form.processing ? 'Saving...' : 'Save Changes'}</span>
                </button>
            </div>
        </form>
    );
}

export default function Homepage({ sections = {} }) {
    const [activeTab, setActiveTab] = useState('hero');

    const tabs = [
        { key: 'hero', label: 'Hero Section' },
        { key: 'services_header', label: 'Services Header' },
        { key: 'how_we_work', label: 'How We Work' },
        { key: 'testimonials_header', label: 'Testimonials Header' },
        { key: 'blogs_header', label: 'Latest & Popular Blogs' },
        { key: 'connect_with_us', label: 'Connect With Us' },
    ];

    const currentSection = sections[activeTab];

    return (
        <AdminLayout title="Homepage Management">
            <Head title="Homepage Management" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124]">Homepage Management</h1>
                    <p className="text-xs text-[#6B7280]">Manage every section, Nepali & English copy, imagery, and visibility</p>
                </div>
                <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                    <ExternalLink className="h-3.5 w-3.5 text-[#FF5500]" />
                    <span>Open Public Homepage</span>
                </a>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => setActiveTab(t.key)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                            activeTab === t.key
                                ? 'bg-[#FF5500] text-white shadow-xs'
                                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {currentSection && (
                <SectionEditor
                    key={currentSection.id}
                    section={currentSection}
                    titleLabel={tabs.find((t) => t.key === activeTab)?.label}
                >
                    {(form) => (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Badge / Eyebrow Text</label>
                                    <input type="text" value={form.data.badge_text} onChange={(e) => form.setData('badge_text', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Main Heading (English)</label>
                                    <input type="text" value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                </div>
                            </div>

                            {activeTab === 'hero' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Main Heading (Nepali)</label>
                                        <input type="text" value={form.data.title_ne} onChange={(e) => form.setData('title_ne', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Subtitle (English)</label>
                                        <input type="text" value={form.data.subtitle} onChange={(e) => form.setData('subtitle', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
                                <textarea rows={3} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                            </div>

                            {(activeTab === 'hero' || activeTab === 'how_we_work' || activeTab === 'connect_with_us') && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Primary CTA Text</label>
                                        <input type="text" value={form.data.primary_cta_text} onChange={(e) => form.setData('primary_cta_text', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Primary CTA URL</label>
                                        <input type="text" value={form.data.primary_cta_url} onChange={(e) => form.setData('primary_cta_url', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                    </div>
                                </div>
                            )}

                            {activeTab === 'hero' && (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-1">Secondary CTA Text</label>
                                            <input type="text" value={form.data.secondary_cta_text} onChange={(e) => form.setData('secondary_cta_text', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-700 mb-1">Secondary CTA URL</label>
                                            <input type="text" value={form.data.secondary_cta_url} onChange={(e) => form.setData('secondary_cta_url', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <ImageUploadField
                                            label="Hero Background Image"
                                            imageUrl={currentSection.background_image_url}
                                            file={form.data.background_image_file}
                                            isRemoved={form.data.remove_background_image}
                                            objectFit="cover"
                                            error={form.errors.background_image_file}
                                            onUpload={(file) => form.setData((previous) => ({
                                                ...previous,
                                                background_image_file: file,
                                                remove_background_image: false,
                                            }))}
                                            onRemove={() => form.setData((previous) => ({
                                                ...previous,
                                                background_image_file: null,
                                                remove_background_image: true,
                                            }))}
                                        />
                                        <ImageUploadField
                                            label="Mascot / Character Image"
                                            imageUrl={currentSection.mascot_image_url}
                                            file={form.data.mascot_image_file}
                                            isRemoved={form.data.remove_mascot_image}
                                            objectFit="contain"
                                            error={form.errors.mascot_image_file}
                                            onUpload={(file) => form.setData((previous) => ({
                                                ...previous,
                                                mascot_image_file: file,
                                                remove_mascot_image: false,
                                            }))}
                                            onRemove={() => form.setData((previous) => ({
                                                ...previous,
                                                mascot_image_file: null,
                                                remove_mascot_image: true,
                                            }))}
                                        />
                                    </div>
                                </>
                            )}

                            {activeTab === 'how_we_work' && (
                                <div className="space-y-3 pt-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-gray-700">Workflow Steps</label>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const steps = [...(form.data.content_json?.steps || [])];
                                                steps.push({ step_number: String(steps.length + 1), title: '', description: '', icon: 'Rocket' });
                                                form.setData('content_json', { ...form.data.content_json, steps });
                                            }}
                                            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5500]"
                                        >
                                            <Plus className="h-3.5 w-3.5" /> Add Step
                                        </button>
                                    </div>
                                    {(form.data.content_json?.steps || []).map((step, idx) => (
                                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <input
                                                type="text"
                                                placeholder="Step Title"
                                                value={step.title}
                                                onChange={(e) => {
                                                    const steps = [...form.data.content_json.steps];
                                                    steps[idx].title = e.target.value;
                                                    form.setData('content_json', { ...form.data.content_json, steps });
                                                }}
                                                className="px-2.5 py-1.5 text-xs bg-white border border-gray-200 rounded"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Description"
                                                value={step.description}
                                                onChange={(e) => {
                                                    const steps = [...form.data.content_json.steps];
                                                    steps[idx].description = e.target.value;
                                                    form.setData('content_json', { ...form.data.content_json, steps });
                                                }}
                                                className="sm:col-span-2 px-2.5 py-1.5 text-xs bg-white border border-gray-200 rounded"
                                            />
                                            <div className="flex gap-1">
                                                <input
                                                    type="text"
                                                    placeholder="Icon (e.g. Rocket)"
                                                    value={step.icon}
                                                    onChange={(e) => {
                                                        const steps = [...form.data.content_json.steps];
                                                        steps[idx].icon = e.target.value;
                                                        form.setData('content_json', { ...form.data.content_json, steps });
                                                    }}
                                                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-gray-200 rounded"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const steps = form.data.content_json.steps.filter((_, i) => i !== idx);
                                                        form.setData('content_json', { ...form.data.content_json, steps });
                                                    }}
                                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'blogs_header' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Number of Displayed Posts</label>
                                        <input
                                            type="number"
                                            min="1"
                                            max="12"
                                            value={form.data.content_json?.post_count ?? 3}
                                            onChange={(e) => form.setData('content_json', { ...form.data.content_json, post_count: Number(e.target.value) })}
                                            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Sorting Order</label>
                                        <select
                                            value={form.data.content_json?.sort_order ?? 'latest'}
                                            onChange={(e) => form.setData('content_json', { ...form.data.content_json, sort_order: e.target.value })}
                                            className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white"
                                        >
                                            <option value="latest">Latest Published</option>
                                            <option value="popular">Most Popular</option>
                                            <option value="featured">Featured First</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </SectionEditor>
            )}
        </AdminLayout>
    );
}
