import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { Plus, Pencil, Send } from 'lucide-react';

export default function Index({ examinations, courses = [], batches = [], students = [] }) {
    const { errors = {} } = usePage().props;
    const [createOpen, setCreateOpen] = useState(false);
    const [selectedExam, setSelectedExam] = useState(null);
    const examForm = useForm({
        name: '', course_id: '', batch_id: '', exam_type: 'theory', exam_date: '',
        maximum_marks: 100, pass_marks: 40, theory_weight: 100, practical_weight: 0,
    });
    const resultForm = useForm({ student_id: '', theory_marks: 0, practical_marks: 0, remarks: '' });

    const createExam = (event) => {
        event.preventDefault();
        examForm.post('/training/examinations', {
            onSuccess: () => { examForm.reset(); setCreateOpen(false); },
            preserveScroll: true,
        });
    };

    const openResult = (exam) => {
        resultForm.reset();
        resultForm.clearErrors();
        setSelectedExam(exam);
    };

    const saveResult = (event) => {
        event.preventDefault();
        resultForm.post(`/training/examinations/${selectedExam.id}/results`, {
            onSuccess: () => { resultForm.reset(); setSelectedExam(null); },
            preserveScroll: true,
        });
    };

    const examBatches = batches.filter((batch) => String(batch.course_id) === String(examForm.data.course_id));
    const eligibleStudents = selectedExam?.batch_id
        ? students.filter((student) => selectedExam.batch?.students?.some((row) => row.student_id === student.id))
        : students;

    return (
        <AdminLayout title="Examination Management">
            <Head title="Examination Management" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Examination Management</h1><p className="text-xs text-[#6B7280]">Configure examinations, enter marks and publish results</p></div>
                <button type="button" onClick={() => { examForm.reset(); examForm.clearErrors(); setCreateOpen(true); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]"><Plus className="h-4 w-4" /> Create Examination</button>
            </div>
            {errors.results && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{errors.results}</div>}

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Examination', 'Course / Batch', 'Date', 'Type', 'Marks', 'Results', 'Status', 'Actions'].map((heading) => <th key={heading} className="px-4 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{examinations.data.map((exam) => (
                        <React.Fragment key={exam.id}>
                            <tr className="transition hover:bg-gray-50/70">
                                <td className="px-4 py-3 font-bold text-gray-900">{exam.name}</td>
                                <td className="px-4 py-3 text-gray-700">{exam.course?.name}<p className="text-[10px] text-gray-500">{exam.batch?.name || 'All batches'}</p></td>
                                <td className="whitespace-nowrap px-4 py-3 text-gray-600">{exam.exam_date}</td>
                                <td className="px-4 py-3 capitalize text-gray-600">{exam.exam_type?.replaceAll('_', ' ')}</td>
                                <td className="whitespace-nowrap px-4 py-3">{exam.pass_marks} / {exam.maximum_marks} to pass</td>
                                <td className="px-4 py-3">{exam.results?.length || 0}</td>
                                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${exam.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{exam.status}</span></td>
                                <td className="px-4 py-3"><div className="flex gap-1">
                                    {exam.status !== 'published' && <button type="button" onClick={() => openResult(exam)} title="Enter or update result" className="rounded-md p-2 text-gray-500 hover:bg-orange-50 hover:text-[#FF5500]"><Pencil className="h-3.5 w-3.5" /></button>}
                                    {exam.status !== 'published' && <button type="button" onClick={() => { if (window.confirm(`Publish results for ${exam.name}?`)) router.post(`/training/examinations/${exam.id}/publish`, {}, { preserveScroll: true }); }} title="Publish results" className="rounded-md p-2 text-gray-500 hover:bg-emerald-50 hover:text-emerald-700"><Send className="h-3.5 w-3.5" /></button>}
                                </div></td>
                            </tr>
                            {exam.results?.length > 0 && <tr><td colSpan="8" className="bg-[#F7F8FA] px-5 py-3"><div className="space-y-2">{exam.results.map((result) => <div key={result.id} className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-600"><span className="font-bold text-gray-800">{result.student?.full_name}</span><span>Theory {result.theory_marks} · Practical {result.practical_marks} · Obtained {result.obtained_marks}/{result.total_marks}</span><span>{result.percentage}% · Grade {result.grade || '—'} · {result.result}</span></div>)}</div></td></tr>}
                        </React.Fragment>
                    ))}{!examinations.data.length && <tr><td colSpan="8" className="py-10 text-center text-xs text-gray-400">No examinations created yet.</td></tr>}</tbody>
                </table></div>
                <Pagination links={examinations.links} />
            </div>

            <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Examination" maxWidth="max-w-3xl">
                <form onSubmit={createExam} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field label="Examination Name *" value={examForm.data.name} error={examForm.errors.name} onChange={(value) => examForm.setData('name', value)} required wide />
                        <SelectField label="Course *" value={examForm.data.course_id} error={examForm.errors.course_id} onChange={(value) => examForm.setData((data) => ({ ...data, course_id: value, batch_id: '' }))} options={courses.map((course) => [course.id, course.name])} />
                        <SelectField label="Batch" value={examForm.data.batch_id} error={examForm.errors.batch_id} onChange={(value) => examForm.setData('batch_id', value)} options={examBatches.map((batch) => [batch.id, batch.name])} />
                        <SelectField label="Examination Type *" value={examForm.data.exam_type} error={examForm.errors.exam_type} onChange={(value) => examForm.setData('exam_type', value)} options={['theory', 'practical', 'assignment', 'project', 'final'].map((type) => [type, type.replaceAll('_', ' ')])} />
                        <Field label="Exam Date *" type="date" value={examForm.data.exam_date} error={examForm.errors.exam_date} onChange={(value) => examForm.setData('exam_date', value)} required />
                        <Field label="Maximum Marks *" type="number" min="0.01" step="0.01" value={examForm.data.maximum_marks} error={examForm.errors.maximum_marks} onChange={(value) => examForm.setData('maximum_marks', value)} required />
                        <Field label="Pass Marks *" type="number" min="0" step="0.01" value={examForm.data.pass_marks} error={examForm.errors.pass_marks} onChange={(value) => examForm.setData('pass_marks', value)} required />
                        <Field label="Theory Weight (%) *" type="number" min="0" max="100" step="0.01" value={examForm.data.theory_weight} error={examForm.errors.theory_weight} onChange={(value) => examForm.setData('theory_weight', value)} required />
                        <Field label="Practical Weight (%) *" type="number" min="0" max="100" step="0.01" value={examForm.data.practical_weight} error={examForm.errors.practical_weight} onChange={(value) => examForm.setData('practical_weight', value)} required />
                    </div>
                    {examForm.errors.weights && <p className="text-xs text-red-600">{examForm.errors.weights}</p>}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={examForm.processing || !courses.length} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{examForm.processing ? 'Saving…' : 'Create Examination'}</button></div>
                </form>
            </Modal>

            <Modal isOpen={Boolean(selectedExam)} onClose={() => setSelectedExam(null)} title={selectedExam ? `Enter Results · ${selectedExam.name}` : 'Enter Results'}>
                {selectedExam && <form onSubmit={saveResult} className="space-y-4">
                    <SelectField label="Student *" value={resultForm.data.student_id} error={resultForm.errors.student_id} onChange={(value) => resultForm.setData('student_id', value)} options={eligibleStudents.map((student) => [student.id, `${student.full_name} — ${student.student_id}`])} />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Field label="Theory Marks" type="number" min="0" step="0.01" value={resultForm.data.theory_marks} error={resultForm.errors.theory_marks} onChange={(value) => resultForm.setData('theory_marks', value)} /><Field label="Practical Marks" type="number" min="0" step="0.01" value={resultForm.data.practical_marks} error={resultForm.errors.practical_marks} onChange={(value) => resultForm.setData('practical_marks', value)} /></div>
                    <label className="block text-xs font-bold text-gray-700">Remarks<textarea rows="2" value={resultForm.data.remarks} onChange={(event) => resultForm.setData('remarks', event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" /></label>
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setSelectedExam(null)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={resultForm.processing || !eligibleStudents.length} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{resultForm.processing ? 'Saving…' : 'Save Result'}</button></div>
                </form>}
            </Modal>
        </AdminLayout>
    );
}

function Field({ label, value, onChange, error, wide = false, ...props }) {
    return <label className={`block text-xs font-bold text-gray-700 ${wide ? 'sm:col-span-2' : ''}`}>{label}<input {...props} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}

function SelectField({ label, value, onChange, options, error }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<select value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">Select...</option>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select>{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}
