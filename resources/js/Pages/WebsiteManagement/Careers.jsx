import { useState } from 'react';
import { Head, useForm, router, usePage, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Plus,
    Edit2,
    Trash2,
    X,
    Briefcase,
    Users,
    Download,
    CheckCircle2,
    AlertCircle,
    Eye,
} from 'lucide-react';

const JOB_STATUS_BADGE = {
    open: 'bg-emerald-100 text-emerald-700',
    closed: 'bg-red-100 text-red-700',
    draft: 'bg-gray-100 text-gray-600',
};

const APP_STATUS_BADGE = {
    received: 'bg-blue-100 text-blue-700',
    shortlisted: 'bg-purple-100 text-purple-700',
    interview: 'bg-indigo-100 text-indigo-700',
    offered: 'bg-amber-100 text-amber-700',
    hired: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
};

export default function Careers({ jobs = [], applications = {}, departments = [] }) {
    const { flash } = usePage().props;
    const [activeTab, setActiveTab] = useState('jobs');
    const [jobModalOpen, setJobModalOpen] = useState(false);
    const [editingJob, setEditingJob] = useState(null);
    const [selectedApp, setSelectedApp] = useState(null);

    const jobForm = useForm({
        title: '',
        department_id: '',
        department_name: '',
        employment_type: 'full_time',
        location: 'Biratnagar / Hybrid',
        salary_range: '',
        description: '',
        requirements: '',
        application_deadline: '',
        status: 'open',
    });

    const appForm = useForm({
        status: 'received',
        internal_notes: '',
    });

    const openCreateJob = () => {
        setEditingJob(null);
        jobForm.setData({
            title: '',
            department_id: '',
            department_name: '',
            employment_type: 'full_time',
            location: 'Biratnagar / Hybrid',
            salary_range: '',
            description: '',
            requirements: '',
            application_deadline: '',
            status: 'open',
        });
        setJobModalOpen(true);
    };

    const openEditJob = (job) => {
        setEditingJob(job);
        jobForm.setData({
            title: job.title || '',
            department_id: job.department_id || '',
            department_name: job.department_name || '',
            employment_type: job.employment_type || 'full_time',
            location: job.location || '',
            salary_range: job.salary_range || '',
            description: job.description || '',
            requirements: job.requirements || '',
            application_deadline: job.application_deadline ? job.application_deadline.slice(0, 10) : '',
            status: job.status || 'open',
        });
        setJobModalOpen(true);
    };

    const handleJobSubmit = (e) => {
        e.preventDefault();
        if (editingJob) {
            jobForm.put(`/website-management/careers/jobs/${editingJob.id}`, {
                onSuccess: () => setJobModalOpen(false),
            });
        } else {
            jobForm.post('/website-management/careers/jobs', {
                onSuccess: () => setJobModalOpen(false),
            });
        }
    };

    const handleDeleteJob = (job) => {
        if (!confirm(`Delete job posting "${job.title}"?`)) return;
        router.delete(`/website-management/careers/jobs/${job.id}`, {
            preserveScroll: true,
        });
    };

    const openAppPanel = (app) => {
        setSelectedApp(app);
        appForm.setData({
            status: app.status || 'received',
            internal_notes: app.internal_notes || '',
        });
    };

    const handleAppSubmit = (e) => {
        e.preventDefault();
        if (!selectedApp) return;
        appForm.put(`/website-management/careers/applications/${selectedApp.id}`, {
            preserveScroll: true,
            onSuccess: () => setSelectedApp(null),
        });
    };

    const appRows = applications?.data || [];

    return (
        <AdminLayout>
            <Head title="Career Management — Website Management" />

            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-[#202124]">Career Management</h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Publish job vacancies and review candidate applications from the public Careers page.
                        </p>
                    </div>
                    {activeTab === 'jobs' && (
                        <button
                            onClick={openCreateJob}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Post Job Vacancy
                        </button>
                    )}
                </div>

                {flash?.success && (
                    <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                        <span>{flash.error}</span>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('jobs')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                            activeTab === 'jobs'
                                ? 'bg-[#FF5500] text-white border-[#FF5500]'
                                : 'bg-white text-gray-600 border-[#E5E7EB] hover:bg-gray-50'
                        }`}
                    >
                        <Briefcase className="w-3.5 h-3.5" />
                        Job Postings ({jobs.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('applications')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                            activeTab === 'applications'
                                ? 'bg-[#FF5500] text-white border-[#FF5500]'
                                : 'bg-white text-gray-600 border-[#E5E7EB] hover:bg-gray-50'
                        }`}
                    >
                        <Users className="w-3.5 h-3.5" />
                        Applications ({applications?.total ?? appRows.length})
                    </button>
                </div>

                {/* Jobs Tab */}
                {activeTab === 'jobs' && (
                    <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F7F8FA] border-b border-[#E5E7EB] text-[11px] font-semibold text-gray-500 uppercase">
                                        <th className="px-4 py-3">Title</th>
                                        <th className="px-4 py-3">Department</th>
                                        <th className="px-4 py-3">Type</th>
                                        <th className="px-4 py-3">Location</th>
                                        <th className="px-4 py-3">Deadline</th>
                                        <th className="px-4 py-3">Applications</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E7EB] text-xs">
                                    {jobs.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="px-4 py-10 text-center text-gray-400">
                                                No job postings yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        jobs.map((job) => (
                                            <tr key={job.id} className="hover:bg-gray-50/70">
                                                <td className="px-4 py-3">
                                                    <p className="font-semibold text-[#202124]">{job.title}</p>
                                                    {job.salary_range && (
                                                        <p className="text-[11px] text-gray-400">{job.salary_range}</p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-gray-600">{job.department_name || '—'}</td>
                                                <td className="px-4 py-3 capitalize text-gray-600">
                                                    {job.employment_type?.replace('_', ' ')}
                                                </td>
                                                <td className="px-4 py-3 text-gray-600">{job.location}</td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    {job.application_deadline
                                                        ? new Date(job.application_deadline).toLocaleDateString()
                                                        : 'Open'}
                                                </td>
                                                <td className="px-4 py-3 font-semibold text-[#202124]">
                                                    {job.applications_count ?? 0}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                                                            JOB_STATUS_BADGE[job.status] || 'bg-gray-100 text-gray-600'
                                                        }`}
                                                    >
                                                        {job.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <button
                                                            onClick={() => openEditJob(job)}
                                                            className="p-1.5 rounded-lg text-gray-500 hover:text-[#FF5500] hover:bg-orange-50"
                                                        >
                                                            <Edit2 className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteJob(job)}
                                                            className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Applications Tab */}
                {activeTab === 'applications' && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-[#F7F8FA] border-b border-[#E5E7EB] text-[11px] font-semibold text-gray-500 uppercase">
                                            <th className="px-4 py-3">Applied</th>
                                            <th className="px-4 py-3">Applicant</th>
                                            <th className="px-4 py-3">Contact</th>
                                            <th className="px-4 py-3">Position</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E7EB] text-xs">
                                        {appRows.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                                                    No job applications received yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            appRows.map((app) => (
                                                <tr key={app.id} className="hover:bg-gray-50/70">
                                                    <td className="px-4 py-3 text-gray-500">
                                                        {new Date(app.created_at).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-4 py-3 font-semibold text-[#202124]">
                                                        {app.applicant_name}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p>{app.email}</p>
                                                        <p className="text-[11px] text-gray-400">{app.phone}</p>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-600">
                                                        {app.job_posting?.title || '—'}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span
                                                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                                                                APP_STATUS_BADGE[app.status] || 'bg-gray-100 text-gray-600'
                                                            }`}
                                                        >
                                                            {app.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <button
                                                            onClick={() => openAppPanel(app)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-50 text-[#FF5500] hover:bg-[#FF5500] hover:text-white font-semibold transition-colors"
                                                        >
                                                            <Eye className="w-3.5 h-3.5" />
                                                            Review
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {applications?.links && applications.links.length > 3 && (
                            <div className="flex items-center justify-end gap-1">
                                {applications.links.map((link, i) =>
                                    link.url ? (
                                        <Link
                                            key={i}
                                            href={link.url}
                                            preserveScroll
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                                                link.active
                                                    ? 'bg-[#FF5500] text-white'
                                                    : 'bg-white border border-[#E5E7EB] text-gray-600'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ) : null
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Job Modal */}
            {jobModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] sticky top-0 bg-white">
                            <h3 className="text-sm font-bold text-[#202124]">
                                {editingJob ? 'Edit Job Posting' : 'Post New Job Vacancy'}
                            </h3>
                            <button onClick={() => setJobModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleJobSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Job Title *</label>
                                    <input
                                        type="text"
                                        value={jobForm.data.title}
                                        onChange={(e) => jobForm.setData('title', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">OMS Department</label>
                                    <select
                                        value={jobForm.data.department_id}
                                        onChange={(e) => {
                                            const dept = departments.find((d) => String(d.id) === e.target.value);
                                            jobForm.setData((prev) => ({
                                                ...prev,
                                                department_id: e.target.value,
                                                department_name: dept ? dept.name : prev.department_name,
                                            }));
                                        }}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white"
                                    >
                                        <option value="">Custom / Select Department</option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>{d.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Department Display Name</label>
                                    <input
                                        type="text"
                                        value={jobForm.data.department_name}
                                        onChange={(e) => jobForm.setData('department_name', e.target.value)}
                                        placeholder="e.g. Engineering"
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Employment Type *</label>
                                    <select
                                        value={jobForm.data.employment_type}
                                        onChange={(e) => jobForm.setData('employment_type', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white"
                                    >
                                        <option value="full_time">Full Time</option>
                                        <option value="part_time">Part Time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                        <option value="remote">Remote</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Location *</label>
                                    <input
                                        type="text"
                                        value={jobForm.data.location}
                                        onChange={(e) => jobForm.setData('location', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Salary Range</label>
                                    <input
                                        type="text"
                                        value={jobForm.data.salary_range}
                                        onChange={(e) => jobForm.setData('salary_range', e.target.value)}
                                        placeholder="e.g. NPR 40,000 - 70,000"
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Application Deadline</label>
                                    <input
                                        type="date"
                                        value={jobForm.data.application_deadline}
                                        onChange={(e) => jobForm.setData('application_deadline', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Status *</label>
                                    <select
                                        value={jobForm.data.status}
                                        onChange={(e) => jobForm.setData('status', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white"
                                    >
                                        <option value="open">Open</option>
                                        <option value="draft">Draft</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Job Description *</label>
                                <textarea
                                    rows={4}
                                    value={jobForm.data.description}
                                    onChange={(e) => jobForm.setData('description', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Requirements</label>
                                <textarea
                                    rows={4}
                                    value={jobForm.data.requirements}
                                    onChange={(e) => jobForm.setData('requirements', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                                <button
                                    type="button"
                                    onClick={() => setJobModalOpen(false)}
                                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-gray-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={jobForm.processing}
                                    className="px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold disabled:opacity-50"
                                >
                                    {jobForm.processing ? 'Saving...' : 'Save Job Posting'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Application Review Slide-Over */}
            {selectedApp && (
                <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
                    <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl flex flex-col">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                            <div>
                                <h3 className="text-sm font-bold text-[#202124]">{selectedApp.applicant_name}</h3>
                                <p className="text-xs text-gray-500">{selectedApp.job_posting?.title}</p>
                            </div>
                            <button onClick={() => setSelectedApp(null)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-5 flex-1">
                            <div className="bg-[#F7F8FA] rounded-xl p-4 text-xs space-y-2">
                                <p><span className="text-gray-400">Email:</span> <strong>{selectedApp.email}</strong></p>
                                <p><span className="text-gray-400">Phone:</span> <strong>{selectedApp.phone || '—'}</strong></p>
                                {selectedApp.cv_path && (
                                    <a
                                        href={`/website-management/careers/applications/${selectedApp.id}/cv`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg bg-[#202124] text-white text-xs font-semibold"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        Download CV / Resume
                                    </a>
                                )}
                            </div>

                            {selectedApp.cover_letter && (
                                <div>
                                    <h4 className="text-xs font-bold text-[#202124] mb-1.5">Cover Letter</h4>
                                    <div className="p-3 rounded-xl border border-[#E5E7EB] text-xs text-gray-700 whitespace-pre-wrap">
                                        {selectedApp.cover_letter}
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleAppSubmit} className="space-y-4 border-t border-[#E5E7EB] pt-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Application Status</label>
                                    <select
                                        value={appForm.data.status}
                                        onChange={(e) => appForm.setData('status', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white"
                                    >
                                        <option value="received">Received</option>
                                        <option value="shortlisted">Shortlisted</option>
                                        <option value="interview">Interview</option>
                                        <option value="offered">Offered</option>
                                        <option value="hired">Hired</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Internal HR Notes</label>
                                    <textarea
                                        rows={4}
                                        value={appForm.data.internal_notes}
                                        onChange={(e) => appForm.setData('internal_notes', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={appForm.processing}
                                        className="px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold disabled:opacity-50"
                                    >
                                        {appForm.processing ? 'Saving...' : 'Update Application'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
