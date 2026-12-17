import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Modal from '@/Components/Modal';
import Badge from '@/Components/Badge';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';

export default function Testimonials({ testimonials = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        client_name: '',
        designation: '',
        company: '',
        content: '',
        rating: 5,
        is_published: false,
        permission_confirmed: false,
        display_order: 0,
        client_photo_file: null,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.setData({ client_name: '', designation: '', company: '', content: '', rating: 5, is_published: false, permission_confirmed: false, display_order: testimonials.length + 1, client_photo_file: null });
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setEditing(item);
        form.setData({
            client_name: item.client_name || '',
            designation: item.designation || '',
            company: item.company || '',
            content: item.content || '',
            rating: item.rating || 5,
            is_published: !!item.is_published && !!item.permission_confirmed,
            permission_confirmed: !!item.permission_confirmed,
            display_order: item.display_order || 0,
            client_photo_file: null,
        });
        setModalOpen(true);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = editing ? `/website-management/testimonials/${editing.id}` : '/website-management/testimonials';
        form.post(url, { forceFormData: true, onSuccess: () => setModalOpen(false) });
    };

    const handleDelete = (item) => {
        if (!confirm(`Delete testimonial from ${item.client_name}?`)) return;
        router.delete(`/website-management/testimonials/${item.id}`);
    };

    return (
        <AdminLayout title="Testimonials">
            <Head title="Testimonials Management" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124]">Testimonials</h1>
                    <p className="text-xs text-[#6B7280]">Manage client reviews displayed on the public website</p>
                </div>
                <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">
                    <Plus className="h-4 w-4" /> Add Testimonial
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {testimonials.map((t) => (
                    <div key={t.id} className="bg-white rounded-xl border border-[#E5E7EB] p-5 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <Badge variant={t.is_published && t.permission_confirmed ? 'success' : 'warning'}>
                                    {t.is_published && t.permission_confirmed ? 'Published' : t.permission_confirmed ? 'Unpublished' : 'Consent not recorded'}
                                </Badge>
                                <div className="flex items-center gap-0.5">
                                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                                        <Star key={i} className="h-3.5 w-3.5 fill-[#FF8A00] text-[#FF8A00]" />
                                    ))}
                                </div>
                            </div>
                            <p className="text-xs text-gray-600 italic mb-4">"{t.content}"</p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                            <div className="flex items-center gap-2.5">
                                {t.client_photo_url ? (
                                    <img src={t.client_photo_url} alt={t.client_name} className="h-8 w-8 rounded-full object-cover" />
                                ) : (
                                    <div className="h-8 w-8 rounded-full bg-[#FFF0E8] text-[#FF5500] font-bold flex items-center justify-center text-xs">{t.client_name?.charAt(0)}</div>
                                )}
                                <div>
                                    <p className="text-xs font-bold text-[#202124]">{t.client_name}</p>
                                    <p className="text-[10px] text-gray-500">{[t.designation, t.company].filter(Boolean).join(', ')}</p>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <button type="button" onClick={() => openEdit(t)} className="p-1.5 text-gray-400 hover:text-blue-600"><Pencil className="h-3.5 w-3.5" /></button>
                                <button type="button" onClick={() => handleDelete(t)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Testimonial' : 'Add Testimonial'}>
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Client Name *</label>
                            <input type="text" required value={form.data.client_name} onChange={(e) => form.setData('client_name', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Designation</label>
                            <input type="text" value={form.data.designation} onChange={(e) => form.setData('designation', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Company</label>
                            <input type="text" value={form.data.company} onChange={(e) => form.setData('company', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold mb-1">Testimonial Content *</label>
                        <textarea rows={3} required value={form.data.content} onChange={(e) => form.setData('content', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Rating (1-5)</label>
                            <input type="number" min="1" max="5" value={form.data.rating} onChange={(e) => form.setData('rating', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Client Photo</label>
                            <input type="file" accept="image/*" onChange={(e) => form.setData('client_photo_file', e.target.files[0])} className="text-xs" />
                        </div>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4">
                            <input type="checkbox" checked={form.data.permission_confirmed} onChange={(e) => {
                                form.setData('permission_confirmed', e.target.checked);
                                if (!e.target.checked) form.setData('is_published', false);
                            }} className="rounded text-[#FF5500]" />
                            Permission to publish confirmed
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4">
                            <input type="checkbox" checked={form.data.is_published} disabled={!form.data.permission_confirmed} onChange={(e) => form.setData('is_published', e.target.checked)} className="rounded text-[#FF5500] disabled:opacity-50" />
                            Published
                        </label>
                    </div>
                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                        <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" disabled={form.processing} className="px-5 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">Save</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
