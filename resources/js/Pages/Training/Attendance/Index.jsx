import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { CalendarPlus, ClipboardCheck } from 'lucide-react';

const attendanceStatuses = ['present', 'absent', 'late', 'leave'];

export default function Index({ sessions, batches = [], instructors = [] }) {
    const [scheduleOpen, setScheduleOpen] = useState(false);
    const [attendanceSession, setAttendanceSession] = useState(null);
    const scheduleForm = useForm({ batch_id: '', instructor_id: '', session_date: '', start_time: '09:00', end_time: '10:00', topic: '' });
    const attendanceForm = useForm({ attendance: [] });

    const createSession = (event) => {
        event.preventDefault();
        scheduleForm.post('/training/sessions', {
            onSuccess: () => { scheduleForm.reset(); setScheduleOpen(false); },
            preserveScroll: true,
        });
    };

    const openAttendance = (session) => {
        const activeStudents = (session.batch?.students || []).filter((row) => row.status === 'active').map((row) => row.student).filter(Boolean);
        const existing = new Map((session.attendance_records || []).map((record) => [record.student_id, record]));
        attendanceForm.setData('attendance', activeStudents.map((student) => ({
            student_id: student.id,
            status: existing.get(student.id)?.status || '',
            remarks: existing.get(student.id)?.remarks || '',
        })));
        attendanceForm.clearErrors();
        setAttendanceSession(session);
    };

    const saveAttendance = (event) => {
        event.preventDefault();
        attendanceForm.post(`/training/sessions/${attendanceSession.id}/attendance`, {
            onSuccess: () => setAttendanceSession(null),
            preserveScroll: true,
        });
    };

    const updateAttendance = (index, key, value) => {
        attendanceForm.setData('attendance', attendanceForm.data.attendance.map((entry, entryIndex) => (
            entryIndex === index ? { ...entry, [key]: value } : entry
        )));
    };

    return (
        <AdminLayout title="Attendance Management">
            <Head title="Attendance Management" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Attendance Management</h1><p className="text-xs text-[#6B7280]">Schedule class sessions and record batch attendance</p></div>
                <button type="button" onClick={() => { scheduleForm.reset(); scheduleForm.clearErrors(); setScheduleOpen(true); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]"><CalendarPlus className="h-4 w-4" /> Schedule Class</button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Date & Time', 'Batch / Course', 'Instructor', 'Topic', 'Attendance', 'Actions'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{sessions.data.map((session) => {
                        const students = (session.batch?.students || []).filter((row) => row.status === 'active');
                        return <tr key={session.id} className="transition hover:bg-gray-50/70">
                            <td className="whitespace-nowrap px-5 py-3 font-bold text-gray-800">{session.session_date}<p className="text-[10px] font-normal text-gray-500">{session.start_time?.slice(0, 5)}–{session.end_time?.slice(0, 5)}</p></td>
                            <td className="px-5 py-3"><p className="font-bold text-gray-900">{session.batch?.name}</p><p className="text-[10px] text-gray-500">{session.batch?.course?.name}</p></td>
                            <td className="px-5 py-3 text-gray-600">{session.instructor?.name || '—'}</td>
                            <td className="px-5 py-3 text-gray-600">{session.topic || '—'}</td>
                            <td className="px-5 py-3 text-gray-700">{session.attendance_records?.length || 0} / {students.length} marked</td>
                            <td className="px-5 py-3"><button type="button" onClick={() => openAttendance(session)} disabled={!students.length} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-[10px] font-bold text-gray-700 transition hover:border-[#FF5500] hover:text-[#FF5500] disabled:cursor-not-allowed disabled:opacity-50"><ClipboardCheck className="h-3.5 w-3.5" /> Mark Attendance</button></td>
                        </tr>;
                    })}{!sessions.data.length && <tr><td colSpan="6" className="py-10 text-center text-xs text-gray-400">No class sessions scheduled yet.</td></tr>}</tbody>
                </table></div>
                <Pagination links={sessions.links} />
            </div>

            <Modal isOpen={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule Class Session">
                <form onSubmit={createSession} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <SelectField label="Batch *" value={scheduleForm.data.batch_id} error={scheduleForm.errors.batch_id} onChange={(value) => scheduleForm.setData('batch_id', value)} options={batches.map((batch) => [batch.id, batch.name])} />
                        <SelectField label="Instructor" value={scheduleForm.data.instructor_id} error={scheduleForm.errors.instructor_id} onChange={(value) => scheduleForm.setData('instructor_id', value)} options={instructors.map((instructor) => [instructor.id, instructor.name])} />
                        <Field label="Session Date *" type="date" value={scheduleForm.data.session_date} error={scheduleForm.errors.session_date} onChange={(value) => scheduleForm.setData('session_date', value)} required />
                        <Field label="Topic" value={scheduleForm.data.topic} error={scheduleForm.errors.topic} onChange={(value) => scheduleForm.setData('topic', value)} />
                        <Field label="Start Time *" type="time" value={scheduleForm.data.start_time} error={scheduleForm.errors.start_time} onChange={(value) => scheduleForm.setData('start_time', value)} required />
                        <Field label="End Time *" type="time" value={scheduleForm.data.end_time} error={scheduleForm.errors.end_time} onChange={(value) => scheduleForm.setData('end_time', value)} required />
                    </div>
                    {scheduleForm.errors.session && <p className="text-xs text-red-600">{scheduleForm.errors.session}</p>}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setScheduleOpen(false)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={scheduleForm.processing || !batches.length} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{scheduleForm.processing ? 'Saving…' : 'Schedule Session'}</button></div>
                </form>
            </Modal>

            <Modal isOpen={Boolean(attendanceSession)} onClose={() => setAttendanceSession(null)} title={attendanceSession ? `Attendance · ${attendanceSession.batch?.name}` : 'Mark Attendance'} maxWidth="max-w-3xl">
                {attendanceSession && <form onSubmit={saveAttendance} className="space-y-4">
                    <p className="text-xs text-gray-500">{attendanceSession.session_date} · {attendanceSession.start_time?.slice(0, 5)}–{attendanceSession.end_time?.slice(0, 5)}</p>
                    <div className="overflow-x-auto rounded-xl border border-gray-200"><table className="min-w-full text-xs"><thead className="bg-[#F7F8FA]"><tr><th className="px-4 py-3 text-left font-bold uppercase text-gray-500">Student</th><th className="px-4 py-3 text-left font-bold uppercase text-gray-500">Status</th><th className="px-4 py-3 text-left font-bold uppercase text-gray-500">Remarks</th></tr></thead><tbody className="divide-y divide-gray-100">{attendanceForm.data.attendance.map((entry, index) => {
                        const student = attendanceSession.batch.students.find((row) => row.student_id === entry.student_id)?.student;
                        return <tr key={entry.student_id}><td className="px-4 py-3"><b>{student?.full_name}</b><p className="text-[10px] text-gray-500">{student?.student_id}</p></td><td className="px-4 py-3"><select required value={entry.status} onChange={(event) => updateAttendance(index, 'status', event.target.value)} className="rounded-lg border border-gray-200 px-2 py-1.5 text-xs"><option value="">Choose status</option>{attendanceStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></td><td className="px-4 py-3"><input value={entry.remarks} onChange={(event) => updateAttendance(index, 'remarks', event.target.value)} className="w-full rounded-lg border border-gray-200 px-2 py-1.5 text-xs" /></td></tr>;
                    })}{!attendanceForm.data.attendance.length && <tr><td colSpan="3" className="p-6 text-center text-gray-400">No active students are assigned to this batch.</td></tr>}</tbody></table></div>
                    {attendanceForm.errors.attendance && <p className="text-xs text-red-600">{attendanceForm.errors.attendance}</p>}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setAttendanceSession(null)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={attendanceForm.processing || !attendanceForm.data.attendance.length} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{attendanceForm.processing ? 'Saving…' : 'Save Attendance'}</button></div>
                </form>}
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
