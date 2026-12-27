import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import { Plus, Search } from 'lucide-react';

const statuses = ['new', 'contacted', 'interested', 'follow_up', 'converted', 'not_interested'];
const sources = ['walk-in', 'phone', 'facebook', 'website', 'referral', 'other'];

export default function Index({ inquiries, courses = [], employees = [], filters = {} }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const form = useForm({
        student_name: '', contact_number: '', course_id: '', inquiry_date: new Date().toISOString().slice(0, 10),
        source: 'walk-in', follow_up_date: '', assigned_employee_id: '', status: 'new', notes: '',
    });

    const submit = (event) => {
        event.preventDefault();
        form.post('/training/inquiries', {
            onSuccess: () => { form.reset(); setOpen(false); },
            preserveScroll: true,
        });
    };

    const applyFilters = (event) => {
        event.preventDefault();
        router.get('/training/inquiries', { search, status: statusFilter }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AdminLayout title="Student Inquiries">
            <Head title="Student Inquiries" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Student Inquiries</h1><p className="text-xs text-[#6B7280]">Track prospective students and follow-up dates</p></div>
                <button type="button" onClick={() => { form.reset(); form.clearErrors(); setOpen((value) => !value); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]"><Plus className="h-4 w-4" /> Add Inquiry</button>
            </div>

            {open && <form onSubmit={submit} className="mb-6 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Field label="Student Name *" value={form.data.student_name} error={form.errors.student_name} onChange={(value) => form.setData('student_name', value)} required />
                    <Field label="Contact Number *" value={form.data.contact_number} error={form.errors.contact_number} onChange={(value) => form.setData('contact_number', value)} required />
                    <SelectField label="Interested Course" value={form.data.course_id} error={form.errors.course_id} onChange={(value) => form.setData('course_id', value)} options={courses.map((course) => [course.id, course.name])} />
                    <Field label="Inquiry Date *" type="date" value={form.data.inquiry_date} error={form.errors.inquiry_date} onChange={(value) => form.setData('inquiry_date', value)} required />
                    <SelectField label="Inquiry Source *" value={form.data.source} error={form.errors.source} onChange={(value) => form.setData('source', value)} options={sources.map((source) => [source, source.replaceAll('-', ' ')])} />
                    <Field label="Follow-up Date" type="date" value={form.data.follow_up_date} error={form.errors.follow_up_date} onChange={(value) => form.setData('follow_up_date', value)} />
                    <SelectField label="Assigned Employee" value={form.data.assigned_employee_id} error={form.errors.assigned_employee_id} onChange={(value) => form.setData('assigned_employee_id', value)} options={employees.map((employee) => [employee.id, employee.full_name])} />
                    <SelectField label="Status *" value={form.data.status} error={form.errors.status} onChange={(value) => form.setData('status', value)} options={statuses.map((value) => [value, value.replaceAll('_', ' ')])} />
                    <label className="block text-xs font-bold text-gray-700 sm:col-span-2 lg:col-span-3">Notes<textarea rows="2" value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{form.errors.notes && <span className="mt-1 block text-[10px] font-normal text-red-600">{form.errors.notes}</span>}</label>
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={form.processing} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Saving…' : 'Save Inquiry'}</button></div>
            </form>}

            <div className="mb-6 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
                <form onSubmit={applyFilters} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px_auto]">
                    <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search inquiry, student or phone..." className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" /></div>
                    <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select>
                    <button className="rounded-lg bg-[#202124] px-4 py-2 text-xs font-bold text-white transition hover:bg-black">Filter</button>
                </form>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Inquiry Number', 'Prospective Student', 'Course', 'Source', 'Follow-up', 'Assigned To', 'Status'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{inquiries.data.map((inquiry) => (
                        <tr key={inquiry.id} className="transition hover:bg-gray-50/70">
                            <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-gray-800">{inquiry.inquiry_number}</td>
                            <td className="px-5 py-3"><p className="font-bold text-gray-900">{inquiry.student_name}</p><p className="text-[10px] text-gray-500">{inquiry.contact_number}</p></td>
                            <td className="px-5 py-3 text-gray-700">{inquiry.course?.name || '—'}</td>
                            <td className="px-5 py-3 capitalize text-gray-600">{inquiry.source?.replaceAll('-', ' ')}</td>
                            <td className="whitespace-nowrap px-5 py-3 text-gray-600">{inquiry.follow_up_date || '—'}</td>
                            <td className="px-5 py-3 text-gray-600">{inquiry.assigned_employee?.full_name || '—'}</td>
                            <td className="px-5 py-3"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase text-gray-600">{inquiry.status?.replaceAll('_', ' ')}</span></td>
                        </tr>
                    ))}{!inquiries.data.length && <tr><td colSpan="7" className="py-10 text-center text-xs text-gray-400">No student inquiries found.</td></tr>}</tbody>
                </table></div>
                <Pagination links={inquiries.links} />
            </div>
        </AdminLayout>
    );
}

function Field({ label, value, onChange, error, ...props }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<input {...props} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}

function SelectField({ label, value, onChange, options, error }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<select value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">Select...</option>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select>{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}
