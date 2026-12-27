import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import { Plus } from 'lucide-react';

export default function Index({ categories }) {
    const [open, setOpen] = useState(false);
    const form = useForm({ name: '', slug: '', description: '', display_order: 0, is_active: true });

    const submit = (event) => {
        event.preventDefault();
        form.post('/training/categories', {
            onSuccess: () => { form.reset(); setOpen(false); },
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Course Categories">
            <Head title="Course Categories" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Course Categories</h1><p className="text-xs text-[#6B7280]">Configure dynamic course classifications</p></div>
                <button type="button" onClick={() => { form.reset(); form.clearErrors(); setOpen((value) => !value); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]"><Plus className="h-4 w-4" /> Add Category</button>
            </div>
            {open && <form onSubmit={submit} className="mb-6 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Category Name *" value={form.data.name} error={form.errors.name} onChange={(value) => form.setData('name', value)} required />
                    <Field label="Slug (optional)" value={form.data.slug} error={form.errors.slug} onChange={(value) => form.setData('slug', value)} />
                    <Field label="Display Order" type="number" min="0" value={form.data.display_order} error={form.errors.display_order} onChange={(value) => form.setData('display_order', value)} />
                    <label className="flex items-center gap-2 self-end pb-2 text-xs font-bold text-gray-700"><input type="checkbox" checked={form.data.is_active} onChange={(event) => form.setData('is_active', event.target.checked)} className="accent-[#FF5500]" /> Active</label>
                    <label className="block text-xs font-bold text-gray-700 sm:col-span-2">Description<textarea rows="2" value={form.data.description} onChange={(event) => form.setData('description', event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{form.errors.description && <span className="mt-1 block text-[10px] font-normal text-red-600">{form.errors.description}</span>}</label>
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={form.processing} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Saving…' : 'Save Category'}</button></div>
            </form>}

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Category', 'Slug', 'Courses', 'Display Order', 'Status'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{categories.data.map((category) => (
                        <tr key={category.id} className="transition hover:bg-gray-50/70">
                            <td className="px-5 py-3 font-bold text-gray-900">{category.name}</td>
                            <td className="px-5 py-3 font-mono text-gray-600">{category.slug}</td>
                            <td className="px-5 py-3 text-gray-700">{category.courses_count}</td>
                            <td className="px-5 py-3 text-gray-700">{category.display_order}</td>
                            <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${category.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{category.is_active ? 'Active' : 'Inactive'}</span></td>
                        </tr>
                    ))}{!categories.data.length && <tr><td colSpan="5" className="py-10 text-center text-xs text-gray-400">No course categories created yet.</td></tr>}</tbody>
                </table></div>
                <Pagination links={categories.links} />
            </div>
        </AdminLayout>
    );
}

function Field({ label, value, onChange, error, ...props }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<input {...props} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}
