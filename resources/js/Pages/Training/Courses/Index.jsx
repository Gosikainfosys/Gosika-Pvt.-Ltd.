import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { Copy, Download, Plus, Search, Archive, Pencil, Trash2 } from 'lucide-react';

const emptyCourse = (admissionFee) => ({
    course_code: '',
    name: '',
    course_category_id: '',
    level: 'beginner',
    description: '',
    objectives: '',
    duration: 1,
    duration_unit: 'months',
    total_classes: 0,
    class_duration_minutes: 60,
    total_training_hours: 0,
    course_fee: 0,
    admission_fee: admissionFee,
    minimum_enrollment_requirements: '',
    prerequisites: '',
    practical_requirements: '',
    assessment_configuration: {},
    certificate_eligibility_rules: {},
    status: 'active',
    cover_image: null,
});

export default function Index({ courses, categories = [], filters = {}, defaultAdmissionFee = 0 }) {
    const { errors = {} } = usePage().props;
    const [open, setOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [assessmentText, setAssessmentText] = useState('{}');
    const [eligibilityText, setEligibilityText] = useState('{}');
    const form = useForm(emptyCourse(defaultAdmissionFee));

    const openCreate = () => {
        setEditingCourse(null);
        form.reset();
        form.setData(emptyCourse(defaultAdmissionFee));
        setAssessmentText('{}');
        setEligibilityText('{}');
        setOpen(true);
    };

    const openEdit = (course) => {
        setEditingCourse(course);
        form.setData({ ...emptyCourse(defaultAdmissionFee), ...course, cover_image: null });
        setAssessmentText(JSON.stringify(course.assessment_configuration || {}, null, 2));
        setEligibilityText(JSON.stringify(course.certificate_eligibility_rules || {}, null, 2));
        setOpen(true);
    };

    const submit = (event) => {
        event.preventDefault();
        let assessment;
        let eligibility;
        try {
            assessment = JSON.parse(assessmentText || '{}');
            eligibility = JSON.parse(eligibilityText || '{}');
            if (!assessment || Array.isArray(assessment) || typeof assessment !== 'object') throw new Error();
            if (!eligibility || Array.isArray(eligibility) || typeof eligibility !== 'object') throw new Error();
        } catch {
            form.setError('assessment_configuration', 'Assessment and eligibility settings must be valid JSON objects.');
            return;
        }

        form.setData('assessment_configuration', assessment);
        form.setData('certificate_eligibility_rules', eligibility);
        form.transform((data) => ({
            ...data,
            assessment_configuration: assessment,
            certificate_eligibility_rules: eligibility,
            ...(editingCourse ? { _method: 'put' } : {}),
        }));
        const options = { forceFormData: true, onSuccess: () => { form.reset(); setOpen(false); setEditingCourse(null); } };
        if (editingCourse) {
            form.post(`/training/courses/${editingCourse.id}`, options);
        } else {
            form.post('/training/courses', options);
        }
    };

    const applyFilters = (event) => {
        event.preventDefault();
        router.get('/training/courses', { search, status }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AdminLayout title="Course Management">
            <Head title="Course Management" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Course Management</h1>
                    <p className="text-xs text-[#6B7280]">Create and maintain dynamic training courses</p>
                </div>
                <button type="button" onClick={openCreate} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]">
                    <Plus className="h-4 w-4" /> New Course
                </button>
            </div>
            {errors.course && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{errors.course}</div>}

            <div className="mb-6 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
                <form onSubmit={applyFilters} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px_auto]">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search course name or code..." className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />
                    </div>
                    <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-gray-200 px-3 py-2 text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]">
                        <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="archived">Archived</option>
                    </select>
                    <button className="rounded-lg bg-[#202124] px-4 py-2 text-xs font-bold text-white transition hover:bg-black">Filter</button>
                </form>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 text-xs">
                        <thead className="bg-[#F7F8FA]"><tr>
                            {['Course Code', 'Course Name', 'Category', 'Duration', 'Course Fee', 'Status', 'Actions'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}
                        </tr></thead>
                        <tbody className="divide-y divide-gray-100">
                            {courses.data.map((course) => (
                                <tr key={course.id} className="transition hover:bg-gray-50/70">
                                    <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-gray-800">{course.course_code}</td>
                                    <td className="px-5 py-3 font-bold text-gray-900">
                                        <div className="flex items-center gap-3">
                                            {course.cover_image_url ? <img src={course.cover_image_url} alt="" className="h-10 w-14 shrink-0 rounded-md border border-gray-100 object-cover" /> : <div className="h-10 w-14 shrink-0 rounded-md bg-gray-100" />}
                                            <span>{course.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3 text-gray-600">{course.category?.name || '—'}</td>
                                    <td className="whitespace-nowrap px-5 py-3 text-gray-700">{course.duration} {course.duration_unit}</td>
                                    <td className="whitespace-nowrap px-5 py-3 font-mono font-bold text-gray-800">NPR {Number(course.course_fee).toLocaleString()}</td>
                                    <td className="px-5 py-3"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase text-gray-600">{course.status}</span></td>
                                    <td className="px-5 py-3"><div className="flex items-center gap-1">
                                        <button type="button" title="Edit course" onClick={() => openEdit(course)} className="rounded-md p-2 text-gray-500 hover:bg-orange-50 hover:text-[#FF5500]"><Pencil className="h-3.5 w-3.5" /></button>
                                        <button type="button" title="Duplicate course" onClick={() => router.post(`/training/courses/${course.id}/duplicate`)} className="rounded-md p-2 text-gray-500 hover:bg-orange-50 hover:text-[#FF5500]"><Copy className="h-3.5 w-3.5" /></button>
                                        {course.status !== 'archived' && <button type="button" title="Archive course" onClick={() => { if (window.confirm(`Archive ${course.name}?`)) router.post(`/training/courses/${course.id}/archive`); }} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Archive className="h-3.5 w-3.5" /></button>}
                                        {course.status === 'archived' && <button type="button" title="Permanently delete course" onClick={() => { if (window.confirm(`Permanently delete ${course.name}? This cannot be undone. Courses with training history cannot be deleted.`)) router.delete(`/training/courses/${course.id}`); }} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>}
                                    </div></td>
                                </tr>
                            ))}
                            {!courses.data.length && <tr><td colSpan="7" className="py-10 text-center text-xs text-gray-400">No courses found.</td></tr>}
                        </tbody>
                    </table>
                </div>
                <Pagination links={courses.links} />
            </div>

            <Modal isOpen={open} onClose={() => setOpen(false)} title={editingCourse ? 'Edit Course' : 'Create Course'} maxWidth="max-w-4xl">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <Field label="Course Code *" value={form.data.course_code} onChange={(value) => form.setData('course_code', value)} error={form.errors.course_code} required />
                        <Field label="Course Name *" value={form.data.name} onChange={(value) => form.setData('name', value)} error={form.errors.name} required />
                        <SelectField label="Category" value={form.data.course_category_id} onChange={(value) => form.setData('course_category_id', value)} options={categories.map((category) => [category.id, category.name])} />
                        <SelectField label="Level *" value={form.data.level} onChange={(value) => form.setData('level', value)} options={['beginner', 'intermediate', 'advanced'].map((level) => [level, level])} />
                        <Field label="Duration *" type="number" min="0.01" step="0.01" value={form.data.duration} onChange={(value) => form.setData('duration', value)} error={form.errors.duration} required />
                        <SelectField label="Duration Unit *" value={form.data.duration_unit} onChange={(value) => form.setData('duration_unit', value)} options={['days', 'weeks', 'months'].map((unit) => [unit, unit])} />
                        <Field label="Total Classes *" type="number" min="0" value={form.data.total_classes} onChange={(value) => form.setData('total_classes', value)} error={form.errors.total_classes} required />
                        <Field label="Class Duration (minutes) *" type="number" min="1" value={form.data.class_duration_minutes} onChange={(value) => form.setData('class_duration_minutes', value)} error={form.errors.class_duration_minutes} required />
                        <Field label="Training Hours *" type="number" min="0" step="0.25" value={form.data.total_training_hours} onChange={(value) => form.setData('total_training_hours', value)} error={form.errors.total_training_hours} required />
                        <Field label="Course Fee (NPR) *" type="number" min="0" step="0.01" value={form.data.course_fee} onChange={(value) => form.setData('course_fee', value)} error={form.errors.course_fee} required />
                        <Field label="Admission Fee (NPR)" type="number" min="0" step="0.01" value={form.data.admission_fee} onChange={(value) => form.setData('admission_fee', value)} error={form.errors.admission_fee} />
                        <SelectField label="Status *" value={form.data.status} onChange={(value) => form.setData('status', value)} options={['active', 'inactive', 'archived'].map((item) => [item, item])} />
                        <Field label="Course Cover Image" type="file" accept="image/*" onChange={(value) => form.setData('cover_image', value)} error={form.errors.cover_image} />
                        <TextField label="Minimum Enrollment Requirements" value={form.data.minimum_enrollment_requirements} onChange={(value) => form.setData('minimum_enrollment_requirements', value)} />
                        <TextField label="Prerequisites" value={form.data.prerequisites} onChange={(value) => form.setData('prerequisites', value)} />
                        <TextField label="Practical Requirements" value={form.data.practical_requirements} onChange={(value) => form.setData('practical_requirements', value)} />
                        <TextField label="Description" value={form.data.description} onChange={(value) => form.setData('description', value)} wide />
                        <TextField label="Course Objectives" value={form.data.objectives} onChange={(value) => form.setData('objectives', value)} wide />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <JsonField label="Assessment Configuration (JSON)" value={assessmentText} onChange={setAssessmentText} error={form.errors.assessment_configuration} />
                        <JsonField label="Certificate Eligibility Rules (JSON)" value={eligibilityText} onChange={setEligibilityText} />
                    </div>
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                        <button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button>
                        <button disabled={form.processing} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Saving…' : editingCourse ? 'Save Changes' : 'Create Course'}</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}

function Field({ label, value, onChange, error, type = 'text', ...props }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<input type={type} {...props} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" value={type === 'file' ? undefined : value ?? ''} onChange={(event) => onChange(type === 'file' ? event.target.files[0] : event.target.value)} />{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}

function SelectField({ label, value, onChange, options }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<select value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">Select...</option>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select></label>;
}

function TextField({ label, value, onChange, wide = false }) {
    return <label className={`block text-xs font-bold text-gray-700 ${wide ? 'sm:col-span-2 lg:col-span-3' : ''}`}>{label}<textarea rows="2" value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" /></label>;
}

function JsonField({ label, value, onChange, error }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<textarea rows="4" value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 font-mono text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}
