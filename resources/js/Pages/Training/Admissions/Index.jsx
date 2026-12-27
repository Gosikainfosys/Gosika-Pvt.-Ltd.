import React, { useMemo, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { Plus } from 'lucide-react';

const today = () => new Date().toISOString().slice(0, 10);

export default function Index({ enrollments, students = [], courses = [], batches = [] }) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        student_id: '', course_id: '', batch_id: '', enrollment_date: today(),
        course_fee: '', admission_fee: '', additional_charges: 0, discount: 0,
        initial_payment: 0, payment_method: 'cash', override_closed_batch: false,
    });

    const selectedCourse = courses.find((course) => String(course.id) === String(form.data.course_id));
    const payable = useMemo(() => Math.max(
        0,
        Number(form.data.course_fee || 0) + Number(form.data.admission_fee || 0)
            + Number(form.data.additional_charges || 0) - Number(form.data.discount || 0),
    ), [form.data.course_fee, form.data.admission_fee, form.data.additional_charges, form.data.discount]);

    const openForm = () => {
        form.reset();
        form.clearErrors();
        form.setData({ ...form.data, student_id: '', course_id: '', batch_id: '', enrollment_date: today(), course_fee: '', admission_fee: '', additional_charges: 0, discount: 0, initial_payment: 0, payment_method: 'cash', override_closed_batch: false });
        setOpen(true);
    };

    const submit = (event) => {
        event.preventDefault();
        form.post('/training/admissions', {
            onSuccess: () => { form.reset(); setOpen(false); },
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Admissions & Enrollment">
            <Head title="Admissions & Enrollment" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Admissions & Enrollment</h1><p className="text-xs text-[#6B7280]">Enroll students into courses and batches</p></div>
                <button type="button" onClick={openForm} className="inline-flex items-center justify-center gap-1.5 rounded-lg border-0 bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs outline-none transition hover:bg-[#E04B00] focus-visible:ring-2 focus-visible:ring-[#FF5500] focus-visible:ring-offset-2"><Plus className="h-4 w-4" /> New Admission</button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Admission Number', 'Student', 'Course', 'Batch', 'Enrollment Date', 'Total Payable', 'Status'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{enrollments.data.map((enrollment) => (
                        <tr key={enrollment.id} className="transition hover:bg-gray-50/70">
                            <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-gray-800">{enrollment.admission_number}</td>
                            <td className="px-5 py-3"><p className="font-bold text-gray-900">{enrollment.student?.full_name}</p><p className="text-[10px] text-gray-500">{enrollment.student?.student_id}</p></td>
                            <td className="px-5 py-3 text-gray-700">{enrollment.course_snapshot?.name || enrollment.course?.name}</td>
                            <td className="px-5 py-3 text-gray-600">{enrollment.batch?.name || '—'}</td>
                            <td className="whitespace-nowrap px-5 py-3 text-gray-600">{enrollment.enrollment_date}</td>
                            <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-gray-800">NPR {Number(enrollment.fee_account?.net_payable || Number(enrollment.course_fee_snapshot) + Number(enrollment.admission_fee_snapshot)).toLocaleString()}</td>
                            <td className="px-5 py-3"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase text-gray-600">{enrollment.status}</span></td>
                        </tr>
                    ))}{!enrollments.data.length && <tr><td colSpan="7" className="py-10 text-center text-xs text-gray-400">No admissions yet.</td></tr>}</tbody>
                </table></div>
                <Pagination links={enrollments.links} />
            </div>

            <Modal isOpen={open} onClose={() => setOpen(false)} title="Create Admission" maxWidth="max-w-3xl">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <SelectField label="Student *" value={form.data.student_id} error={form.errors.student_id} onChange={(value) => form.setData('student_id', value)} options={students.map((student) => [student.id, `${student.full_name} — ${student.student_id}`])} />
                        <SelectField label="Course *" value={form.data.course_id} error={form.errors.course_id} onChange={(value) => {
                            const course = courses.find((item) => String(item.id) === String(value));
                            form.setData((data) => ({ ...data, course_id: value, batch_id: '', course_fee: course?.course_fee ?? '', admission_fee: course?.admission_fee ?? '' }));
                        }} options={courses.map((course) => [course.id, `${course.name} (${course.course_code})`])} />
                        <SelectField label="Batch" value={form.data.batch_id} error={form.errors.batch_id} onChange={(value) => form.setData('batch_id', value)} options={batches.filter((batch) => String(batch.course_id) === String(form.data.course_id)).map((batch) => [batch.id, `${batch.name} — ${batch.batch_code}`])} />
                        <Field label="Enrollment Date *" type="date" value={form.data.enrollment_date} error={form.errors.enrollment_date} onChange={(value) => form.setData('enrollment_date', value)} required />
                    </div>
                    {selectedCourse && <p className="rounded-lg bg-[#FFF0E8] px-3 py-2 text-xs text-gray-700">Selected course: <b>{selectedCourse.name}</b> · {selectedCourse.duration} {selectedCourse.duration_unit}</p>}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <Field label="Course Fee (NPR) *" type="number" min="0" step="0.01" value={form.data.course_fee} error={form.errors.course_fee} onChange={(value) => form.setData('course_fee', value)} required />
                        <Field label="Admission Fee (NPR) *" type="number" min="0" step="0.01" value={form.data.admission_fee} error={form.errors.admission_fee} onChange={(value) => form.setData('admission_fee', value)} required />
                        <Field label="Additional Charges (NPR)" type="number" min="0" step="0.01" value={form.data.additional_charges} error={form.errors.additional_charges} onChange={(value) => form.setData('additional_charges', value)} />
                        <Field label="Discount / Scholarship (NPR)" type="number" min="0" step="0.01" value={form.data.discount} error={form.errors.discount} onChange={(value) => form.setData('discount', value)} />
                        <Field label="Initial Payment (NPR)" type="number" min="0" step="0.01" value={form.data.initial_payment} error={form.errors.initial_payment} onChange={(value) => form.setData('initial_payment', value)} />
                        <SelectField label="Payment Method" value={form.data.payment_method} onChange={(value) => form.setData('payment_method', value)} options={['cash', 'bank_transfer', 'digital_wallet', 'other'].map((item) => [item, item.replaceAll('_', ' ')])} />
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-gray-100 bg-[#F7F8FA] px-4 py-3 text-sm"><span className="font-bold text-gray-700">Total Payable</span><span className="font-mono font-black text-[#FF5500]">NPR {payable.toLocaleString()}</span></div>
                    {form.errors.override_closed_batch && <p className="text-xs text-red-600">{form.errors.override_closed_batch}</p>}
                    {form.errors.admission && <p className="text-xs text-red-600">{form.errors.admission}</p>}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                        <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button>
                        <button disabled={form.processing || !students.length || !courses.length} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Processing…' : 'Confirm Enrollment'}</button>
                    </div>
                    {(!students.length || !courses.length) && <p className="text-right text-[10px] text-amber-700">Register a student and create an active course before admitting.</p>}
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
