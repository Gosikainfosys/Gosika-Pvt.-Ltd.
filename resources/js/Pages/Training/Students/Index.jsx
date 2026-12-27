import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { Plus, Search } from 'lucide-react';

const initialStudent = {
    full_name: '', profile_photo: null, date_of_birth: '', gender: '', mobile: '', email: '',
    permanent_address: '', current_address: '', guardian_name: '', guardian_mobile: '',
    education_qualification: '', previous_experience: '', status: 'active', internal_notes: '',
    confirm_duplicate: false,
};

export default function Index({ students, filters = {} }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const form = useForm(initialStudent);

    const submit = (event) => {
        event.preventDefault();
        form.post('/training/students', {
            onSuccess: () => { form.reset(); setOpen(false); },
            preserveScroll: true,
        });
    };

    const applyFilters = (event) => {
        event.preventDefault();
        router.get('/training/students', { search, status }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AdminLayout title="Student Management">
            <Head title="Student Management" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Student Management</h1><p className="text-xs text-[#6B7280]">Central student directory and profiles</p></div>
                <button type="button" onClick={() => { form.reset(); form.clearErrors(); setOpen(true); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]"><Plus className="h-4 w-4" /> Register Student</button>
            </div>

            <div className="mb-6 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
                <form onSubmit={applyFilters} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px_auto]">
                    <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search student ID, name, phone or email..." className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" /></div>
                    <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">All statuses</option>{['active', 'inactive', 'completed', 'dropped'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
                    <button className="rounded-lg bg-[#202124] px-4 py-2 text-xs font-bold text-white transition hover:bg-black">Filter</button>
                </form>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Student ID', 'Student', 'Mobile', 'Email', 'Enrollments', 'Status'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{students.data.map((student) => (
                        <tr key={student.id} className="transition hover:bg-gray-50/70">
                            <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-gray-800">{student.student_id}</td>
                            <td className="px-5 py-3 font-bold text-gray-900">{student.full_name}</td>
                            <td className="whitespace-nowrap px-5 py-3 text-gray-600">{student.mobile}</td>
                            <td className="px-5 py-3 text-gray-600">{student.email || '—'}</td>
                            <td className="px-5 py-3 text-gray-700">{student.enrollments_count}</td>
                            <td className="px-5 py-3"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase text-gray-600">{student.status}</span></td>
                        </tr>
                    ))}{!students.data.length && <tr><td colSpan="6" className="py-10 text-center text-xs text-gray-400">No students found.</td></tr>}</tbody>
                </table></div>
                <Pagination links={students.links} />
            </div>

            <Modal isOpen={open} onClose={() => setOpen(false)} title="Register Student" maxWidth="max-w-4xl">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <Field label="Full Name *" name="full_name" form={form} required />
                        <Field label="Mobile Number *" name="mobile" form={form} required />
                        <Field label="Email" name="email" type="email" form={form} />
                        <Field label="Date of Birth" name="date_of_birth" type="date" form={form} />
                        <SelectField label="Gender" name="gender" form={form} options={['female', 'male', 'other', 'prefer_not_to_say']} />
                        <SelectField label="Status *" name="status" form={form} options={['active', 'inactive', 'completed', 'dropped']} />
                        <Field label="Profile Photograph" name="profile_photo" type="file" accept="image/*" form={form} />
                        <Field label="Education Qualification" name="education_qualification" form={form} />
                        <Field label="Previous Experience" name="previous_experience" form={form} />
                        <Field label="Parent / Guardian Name" name="guardian_name" form={form} />
                        <Field label="Guardian Mobile" name="guardian_mobile" form={form} />
                        <TextArea label="Permanent Address" name="permanent_address" form={form} />
                        <TextArea label="Current Address" name="current_address" form={form} />
                        <TextArea label="Internal Notes" name="internal_notes" form={form} />
                    </div>
                    {form.errors.mobile && <label className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800"><input type="checkbox" checked={form.data.confirm_duplicate} onChange={(event) => form.setData('confirm_duplicate', event.target.checked)} /><span>{form.errors.mobile} Tick to confirm and submit this registration.</span></label>}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                        <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button>
                        <button disabled={form.processing} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Saving…' : 'Register Student'}</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}

function Field({ label, name, form, type = 'text', ...props }) {
    const value = form.data[name] ?? '';
    return <label className="block text-xs font-bold text-gray-700">{label}<input type={type} {...props} value={type === 'file' ? undefined : value} onChange={(event) => form.setData(name, type === 'file' ? event.target.files[0] : event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{form.errors[name] && <span className="mt-1 block text-[10px] font-normal text-red-600">{form.errors[name]}</span>}</label>;
}

function SelectField({ label, name, form, options }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<select value={form.data[name]} onChange={(event) => form.setData(name, event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">Select...</option>{options.map((option) => <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>)}</select>{form.errors[name] && <span className="mt-1 block text-[10px] font-normal text-red-600">{form.errors[name]}</span>}</label>;
}

function TextArea({ label, name, form }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<textarea rows="2" value={form.data[name]} onChange={(event) => form.setData(name, event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{form.errors[name] && <span className="mt-1 block text-[10px] font-normal text-red-600">{form.errors[name]}</span>}</label>;
}
