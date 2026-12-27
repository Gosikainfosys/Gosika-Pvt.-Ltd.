import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { Award, ExternalLink, Plus, Ban } from 'lucide-react';

export default function Index({ certificates, templates = [], enrollments = [] }) {
    const [issueOpen, setIssueOpen] = useState(false);
    const [revokeCertificate, setRevokeCertificate] = useState(null);
    const issueForm = useForm({ enrollment_id: '', template_id: '', completion_date: '' });
    const revokeForm = useForm({ reason: '' });

    const issue = (event) => {
        event.preventDefault();
        issueForm.post('/training/certificates', {
            onSuccess: () => { issueForm.reset(); setIssueOpen(false); },
            preserveScroll: true,
        });
    };

    const openRevoke = (certificate) => {
        revokeForm.reset();
        revokeForm.clearErrors();
        setRevokeCertificate(certificate);
    };

    const revoke = (event) => {
        event.preventDefault();
        revokeForm.post(`/training/certificates/${revokeCertificate.id}/revoke`, {
            onSuccess: () => { revokeForm.reset(); setRevokeCertificate(null); },
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Certificate Management">
            <Head title="Certificate Management" />
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Certificate Management</h1><p className="text-xs text-[#6B7280]">Issue certificates and verify certificate status</p></div>
                <button type="button" onClick={() => { issueForm.reset(); issueForm.clearErrors(); setIssueOpen(true); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00]"><Plus className="h-4 w-4" /> Issue Certificate</button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Certificate Number', 'Student', 'Course', 'Completion Date', 'Issue Date', 'Status', 'Actions'].map((heading) => <th key={heading} className="px-4 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{certificates.data.map((certificate) => (
                        <tr key={certificate.id} className="transition hover:bg-gray-50/70">
                            <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-gray-800">{certificate.certificate_number}</td>
                            <td className="px-4 py-3 font-bold text-gray-900">{certificate.student?.full_name}</td>
                            <td className="px-4 py-3 text-gray-700">{certificate.enrollment?.course_snapshot?.name || certificate.enrollment?.course?.name}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-gray-600">{certificate.completion_date}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-gray-600">{certificate.issue_date}</td>
                            <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${certificate.status === 'issued' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{certificate.status}</span></td>
                            <td className="px-4 py-3"><div className="flex gap-1">
                                <a href={`/verify-certificate/${certificate.verification_code}`} target="_blank" rel="noreferrer" title="Public verification page" className="rounded-md p-2 text-gray-500 hover:bg-orange-50 hover:text-[#FF5500]"><ExternalLink className="h-3.5 w-3.5" /></a>
                                {certificate.status === 'issued' && <button type="button" onClick={() => openRevoke(certificate)} title="Revoke certificate" className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Ban className="h-3.5 w-3.5" /></button>}
                            </div></td>
                        </tr>
                    ))}{!certificates.data.length && <tr><td colSpan="7" className="py-10 text-center text-xs text-gray-400">No certificates issued yet.</td></tr>}</tbody>
                </table></div>
                <Pagination links={certificates.links} />
            </div>

            <Modal isOpen={issueOpen} onClose={() => setIssueOpen(false)} title="Issue Course Completion Certificate">
                <form onSubmit={issue} className="space-y-4">
                    <p className="rounded-lg bg-[#FFF0E8] p-3 text-xs text-gray-700"><Award className="mr-1 inline h-4 w-4 text-[#FF5500]" />Only completed enrollments are eligible. Attendance and configured fee requirements are checked by the server.</p>
                    <SelectField label="Completed Enrollment *" value={issueForm.data.enrollment_id} error={issueForm.errors.enrollment_id} onChange={(value) => issueForm.setData('enrollment_id', value)} options={enrollments.map((enrollment) => [enrollment.id, `${enrollment.admission_number} — ${enrollment.student?.full_name} — ${enrollment.course_snapshot?.name || enrollment.course?.name}`])} />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field label="Completion Date *" type="date" value={issueForm.data.completion_date} error={issueForm.errors.completion_date} onChange={(value) => issueForm.setData('completion_date', value)} required />
                        <SelectField label="Certificate Template" value={issueForm.data.template_id} error={issueForm.errors.template_id} onChange={(value) => issueForm.setData('template_id', value)} options={templates.map((template) => [template.id, template.name])} />
                    </div>
                    {issueForm.errors.eligibility && <p className="text-xs text-red-600">{issueForm.errors.eligibility}</p>}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setIssueOpen(false)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={issueForm.processing || !enrollments.length} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{issueForm.processing ? 'Issuing…' : 'Issue Certificate'}</button></div>
                    {!enrollments.length && <p className="text-right text-[10px] text-amber-700">Complete a student enrollment before issuing a certificate.</p>}
                </form>
            </Modal>

            <Modal isOpen={Boolean(revokeCertificate)} onClose={() => setRevokeCertificate(null)} title="Revoke Certificate">
                {revokeCertificate && <form onSubmit={revoke} className="space-y-4">
                    <p className="text-xs text-gray-600">Revoking certificate <b>{revokeCertificate.certificate_number}</b> preserves its record and updates public verification.</p>
                    <label className="block text-xs font-bold text-gray-700">Reason for revocation *<textarea required rows="3" value={revokeForm.data.reason} onChange={(event) => revokeForm.setData('reason', event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{revokeForm.errors.reason && <span className="mt-1 block text-[10px] font-normal text-red-600">{revokeForm.errors.reason}</span>}</label>
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setRevokeCertificate(null)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={revokeForm.processing} className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-60">{revokeForm.processing ? 'Revoking…' : 'Revoke Certificate'}</button></div>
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
