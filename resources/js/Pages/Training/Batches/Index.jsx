import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { Plus } from 'lucide-react';

const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function Index({ batches, courses = [], instructors = [] }) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        course_id: '', name: '', batch_code: '', primary_instructor_id: '',
        start_date: '', end_date: '', weekly_schedule: [], class_start_time: '',
        class_end_time: '', classroom: '', capacity: 30, status: 'planned',
    });

    const submit = (event) => {
        event.preventDefault();
        form.post('/training/batches', {
            onSuccess: () => { form.reset(); setOpen(false); },
            preserveScroll: true,
        });
    };

    const toggleWeekday = (day) => {
        const selected = form.data.weekly_schedule.includes(day)
            ? form.data.weekly_schedule.filter((item) => item !== day)
            : [...form.data.weekly_schedule, day];
        form.setData('weekly_schedule', selected);
    };

    return (
        <AdminLayout title="Batch Management">
            <Head title="Batch Management" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Batch Management</h1><p className="text-xs text-[#6B7280]">Manage course batches, schedules and capacity</p></div>
                <button type="button" onClick={() => { form.reset(); form.clearErrors(); setOpen(true); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]"><Plus className="h-4 w-4" /> Create Batch</button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Batch Code', 'Batch Name', 'Course', 'Instructor', 'Schedule', 'Students', 'Status'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{batches.data.map((batch) => (
                        <tr key={batch.id} className="transition hover:bg-gray-50/70">
                            <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-gray-800">{batch.batch_code}</td>
                            <td className="px-5 py-3 font-bold text-gray-900">{batch.name}</td>
                            <td className="px-5 py-3 text-gray-700">{batch.course?.name}</td>
                            <td className="px-5 py-3 text-gray-600">{batch.primary_instructor?.name || '—'}</td>
                            <td className="px-5 py-3 text-gray-600">{(batch.weekly_schedule || []).map((day) => day.slice(0, 3)).join(', ') || '—'}{batch.class_start_time ? ` · ${batch.class_start_time.slice(0, 5)}` : ''}</td>
                            <td className="whitespace-nowrap px-5 py-3 text-gray-700">{batch.students_count} / {batch.capacity}</td>
                            <td className="px-5 py-3"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase text-gray-600">{batch.status}</span></td>
                        </tr>
                    ))}{!batches.data.length && <tr><td colSpan="7" className="py-10 text-center text-xs text-gray-400">No batches created yet.</td></tr>}</tbody>
                </table></div>
                <Pagination links={batches.links} />
            </div>

            <Modal isOpen={open} onClose={() => setOpen(false)} title="Create Batch" maxWidth="max-w-3xl">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <SelectField label="Course *" value={form.data.course_id} error={form.errors.course_id} onChange={(value) => form.setData('course_id', value)} options={courses.map((course) => [course.id, course.name])} />
                        <Field label="Batch Name *" value={form.data.name} error={form.errors.name} onChange={(value) => form.setData('name', value)} required />
                        <Field label="Batch Code *" value={form.data.batch_code} error={form.errors.batch_code} onChange={(value) => form.setData('batch_code', value)} required />
                        <SelectField label="Primary Instructor" value={form.data.primary_instructor_id} error={form.errors.primary_instructor_id} onChange={(value) => form.setData('primary_instructor_id', value)} options={instructors.map((instructor) => [instructor.id, instructor.name])} />
                        <Field label="Start Date *" type="date" value={form.data.start_date} error={form.errors.start_date} onChange={(value) => form.setData('start_date', value)} required />
                        <Field label="End Date" type="date" value={form.data.end_date} error={form.errors.end_date} onChange={(value) => form.setData('end_date', value)} />
                        <Field label="Class Start Time" type="time" value={form.data.class_start_time} error={form.errors.class_start_time} onChange={(value) => form.setData('class_start_time', value)} />
                        <Field label="Class End Time" type="time" value={form.data.class_end_time} error={form.errors.class_end_time} onChange={(value) => form.setData('class_end_time', value)} />
                        <Field label="Classroom / Lab" value={form.data.classroom} error={form.errors.classroom} onChange={(value) => form.setData('classroom', value)} />
                        <Field label="Maximum Capacity *" type="number" min="1" value={form.data.capacity} error={form.errors.capacity} onChange={(value) => form.setData('capacity', value)} required />
                        <SelectField label="Batch Status *" value={form.data.status} error={form.errors.status} onChange={(value) => form.setData('status', value)} options={['planned', 'active', 'completed', 'closed', 'cancelled'].map((status) => [status, status])} />
                    </div>
                    <fieldset><legend className="text-xs font-bold text-gray-700">Weekly Timetable</legend><div className="mt-2 flex flex-wrap gap-2">{weekdays.map((day) => <label key={day} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs capitalize ${form.data.weekly_schedule.includes(day) ? 'border-[#FF5500] bg-[#FFF0E8] text-[#D94700]' : 'border-gray-200 text-gray-600'}`}><input type="checkbox" checked={form.data.weekly_schedule.includes(day)} onChange={() => toggleWeekday(day)} className="accent-[#FF5500]" />{day}</label>)}</div>{form.errors.weekly_schedule && <p className="mt-1 text-[10px] text-red-600">{form.errors.weekly_schedule}</p>}</fieldset>
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                        <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button>
                        <button disabled={form.processing || !courses.length} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Saving…' : 'Create Batch'}</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}

function Field({ label, value, onChange, error, ...props }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<input {...props} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}

function SelectField({ label, value, onChange, options, error }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<select value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">Select...</option>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select>{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}
