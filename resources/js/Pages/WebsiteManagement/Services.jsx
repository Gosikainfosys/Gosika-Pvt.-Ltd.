import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Modal from '@/Components/Modal';
import Badge from '@/Components/Badge';
import PublicIcon from '@/Components/PublicIcon';
import RichTextEditor from '@/Components/RichTextEditor';
import { Plus, Pencil, Trash2, ExternalLink, Eye } from 'lucide-react';

export default function Services({ services = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        title: '',
        slug: '',
        short_description: '',
        detailed_description: '',
        features: [],
        benefits: [],
        icon: 'Code2',
        icon_bg: '#FFF0E8',
        icon_color: '#FF5500',
        seo_title: '',
        seo_description: '',
        is_featured: false,
        status: 'published',
        display_order: 0,
        image_file: null,
        icon_file: null,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.setData({
            title: '',
            slug: '',
            short_description: '',
            detailed_description: '',
            features: [],
            benefits: [],
            icon: 'Code2',
            icon_bg: '#FFF0E8',
            icon_color: '#FF5500',
            seo_title: '',
            seo_description: '',
            is_featured: false,
            status: 'published',
            display_order: services.length + 1,
            image_file: null,
            icon_file: null,
        });
        setModalOpen(true);
    };

    const openEdit = (srv) => {
        setEditing(srv);
        form.setData({
            title: srv.title || '',
            slug: srv.slug || '',
            short_description: srv.short_description || '',
            detailed_description: srv.detailed_description || '',
            features: srv.features || [],
            benefits: srv.benefits || [],
            icon: srv.icon || 'Code2',
            icon_bg: srv.icon_bg || '#FFF0E8',
            icon_color: srv.icon_color || '#FF5500',
            seo_title: srv.seo_title || '',
            seo_description: srv.seo_description || '',
            is_featured: !!srv.is_featured,
            status: srv.status || 'published',
            display_order: srv.display_order || 0,
            image_file: null,
            icon_file: null,
        });
        setModalOpen(true);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = editing ? `/website-management/services/${editing.id}` : '/website-management/services';
        form.post(url, {
            forceFormData: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    const handleDelete = (srv) => {
        if (!confirm(`Delete service "${srv.title}"?`)) return;
        router.delete(`/website-management/services/${srv.id}`);
    };

    return (
        <AdminLayout title="Services Management">
            <Head title="Services Management" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124]">Services Management</h1>
                    <p className="text-xs text-[#6B7280]">Published services automatically appear on the public website</p>
                </div>
                <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#FF5500] hover:bg-[#E04B00] rounded-lg">
                    <Plus className="h-4 w-4" /> New Service
                </button>
            </div>

            <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase">
                            <th className="px-4 py-3">Order</th>
                            <th className="px-4 py-3">Service</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Featured</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                        {services.map((srv) => (
                            <tr key={srv.id} className="hover:bg-gray-50/50">
                                <td className="px-4 py-3 font-mono text-gray-500">{srv.display_order}</td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: srv.icon_bg || '#FFF0E8' }}>
                                            <PublicIcon icon={srv.icon} iconUrl={srv.icon_url} className="h-4 w-4" color={srv.icon_color || '#FF5500'} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-[#202124]">{srv.title}</p>
                                            <p className="text-[11px] text-gray-400">/{srv.slug}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <Badge variant={srv.status === 'published' ? 'success' : srv.status === 'draft' ? 'warning' : 'default'}>
                                        {srv.status}
                                    </Badge>
                                </td>
                                <td className="px-4 py-3">{srv.is_featured ? 'Yes' : 'No'}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    {srv.status === 'published' && (
                                        <a href={`/services/${srv.slug}`} target="_blank" rel="noreferrer" className="inline-flex p-1.5 text-gray-400 hover:text-[#FF5500]" title="View Live">
                                            <ExternalLink className="h-4 w-4" />
                                        </a>
                                    )}
                                    {srv.status === 'draft' && (
                                        <a href={`/services/${srv.slug}?preview=1`} target="_blank" rel="noreferrer" className="inline-flex p-1.5 text-gray-400 hover:text-blue-500" title="Preview Draft">
                                            <Eye className="h-4 w-4" />
                                        </a>
                                    )}
                                    <button type="button" onClick={() => openEdit(srv)} className="inline-flex p-1.5 text-gray-500 hover:text-blue-600"><Pencil className="h-4 w-4" /></button>
                                    <button type="button" onClick={() => handleDelete(srv)} className="inline-flex p-1.5 text-gray-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Service' : 'Create Service'} maxWidth="max-w-3xl">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Service Title *</label>
                            <input type="text" required value={form.data.title} onChange={(e) => form.setData('title', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">URL Slug (auto if blank)</label>
                            <input type="text" value={form.data.slug} onChange={(e) => form.setData('slug', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold mb-1">Short Description</label>
                        <textarea rows={2} value={form.data.short_description} onChange={(e) => form.setData('short_description', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold mb-1">Detailed Description</label>
                        <RichTextEditor
                            value={form.data.detailed_description}
                            onChange={(html) => form.setData('detailed_description', html)}
                            placeholder="Describe this service in detail…"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Features (one per line)</label>
                            <textarea
                                rows={3}
                                value={(form.data.features || []).join('\n')}
                                onChange={(e) => form.setData('features', e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))}
                                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Benefits (one per line)</label>
                            <textarea
                                rows={3}
                                value={(form.data.benefits || []).join('\n')}
                                onChange={(e) => form.setData('benefits', e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))}
                                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Lucide Icon</label>
                            <input type="text" value={form.data.icon} onChange={(e) => form.setData('icon', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Icon Bg Color</label>
                            <input type="color" value={form.data.icon_bg} onChange={(e) => form.setData('icon_bg', e.target.value)} className="w-full h-9 border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Status</label>
                            <select value={form.data.status} onChange={(e) => form.setData('status', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white">
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Display Order</label>
                            <input type="number" value={form.data.display_order} onChange={(e) => form.setData('display_order', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Service Image</label>
                            <input type="file" accept="image/*" onChange={(e) => form.setData('image_file', e.target.files[0])} className="text-xs" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Custom Icon Upload (Optional)</label>
                            <input type="file" accept="image/*" onChange={(e) => form.setData('icon_file', e.target.files[0])} className="text-xs" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">SEO Title</label>
                            <input type="text" value={form.data.seo_title} onChange={(e) => form.setData('seo_title', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">SEO Description</label>
                            <input type="text" value={form.data.seo_description} onChange={(e) => form.setData('seo_description', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-semibold">
                        <input type="checkbox" checked={form.data.is_featured} onChange={(e) => form.setData('is_featured', e.target.checked)} className="rounded text-[#FF5500]" />
                        Featured Service
                    </label>

                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                        <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" disabled={form.processing} className="px-5 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">
                            {form.processing ? 'Saving...' : 'Save Service'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
