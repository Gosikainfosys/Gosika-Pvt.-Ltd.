import { useState } from 'react';
import { Head, useForm, router, usePage, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Search,
    Download,
    Inbox,
    Sparkles,
    RefreshCw,
    TrendingUp,
    X,
    Send,
    Briefcase,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';

const STATUSES = [
    { value: '', label: 'All Statuses' },
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'in_discussion', label: 'In Discussion' },
    { value: 'proposal_sent', label: 'Proposal Sent' },
    { value: 'converted', label: 'Converted' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'closed', label: 'Closed' },
];

const STATUS_BADGE = {
    new: 'bg-blue-100 text-blue-700',
    contacted: 'bg-amber-100 text-amber-700',
    in_discussion: 'bg-purple-100 text-purple-700',
    proposal_sent: 'bg-indigo-100 text-indigo-700',
    converted: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    closed: 'bg-gray-100 text-gray-600',
};

const NOTE_TYPES = [
    { value: 'note', label: 'Internal Note' },
    { value: 'call', label: 'Phone Call' },
    { value: 'email', label: 'Email' },
    { value: 'meeting', label: 'Meeting' },
];

export default function Enquiries({ enquiries, filters = {}, employees = [], services = [], stats = {} }) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [service, setService] = useState(filters?.service || '');
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [selected, setSelected] = useState(null);
    const [convertModal, setConvertModal] = useState(false);

    const updateForm = useForm({
        status: 'new',
        assigned_to: '',
        follow_up_date: '',
    });

    const noteForm = useForm({
        note: '',
        type: 'note',
    });

    const convertForm = useForm({
        project_name: '',
        budget: '',
        start_date: new Date().toISOString().slice(0, 10),
    });

    const applyFilters = (overrides = {}) => {
        router.get(
            '/website-management/enquiries',
            {
                search,
                status,
                service,
                date_from: dateFrom,
                date_to: dateTo,
                ...overrides,
            },
            { preserveState: true, replace: true }
        );
    };

    const openPanel = (enq) => {
        setSelected(enq);
        updateForm.setData({
            status: enq.status || 'new',
            assigned_to: enq.assigned_to || '',
            follow_up_date: enq.follow_up_date ? enq.follow_up_date.slice(0, 10) : '',
        });
        convertForm.setData({
            project_name: `${enq.company || enq.name} — ${enq.interested_service || 'Project'}`,
            budget: '0',
            start_date: new Date().toISOString().slice(0, 10),
        });
    };

    const handleUpdate = (e) => {
        e.preventDefault();
        if (!selected) return;
        updateForm.put(`/website-management/enquiries/${selected.id}`, {
            preserveScroll: true,
            onSuccess: (page) => {
                const updated = page.props.enquiries?.data?.find((x) => x.id === selected.id);
                if (updated) setSelected(updated);
            },
        });
    };

    const handleAddNote = (e) => {
        e.preventDefault();
        if (!selected) return;
        noteForm.post(`/website-management/enquiries/${selected.id}/notes`, {
            preserveScroll: true,
            onSuccess: (page) => {
                noteForm.reset('note');
                const updated = page.props.enquiries?.data?.find((x) => x.id === selected.id);
                if (updated) setSelected(updated);
            },
        });
    };

    const handleConvert = (e) => {
        e.preventDefault();
        if (!selected) return;
        convertForm.post(`/website-management/enquiries/${selected.id}/convert-project`, {
            preserveScroll: true,
            onSuccess: (page) => {
                setConvertModal(false);
                const updated = page.props.enquiries?.data?.find((x) => x.id === selected.id);
                if (updated) setSelected(updated);
            },
        });
    };

    const rows = enquiries?.data || [];

    return (
        <AdminLayout>
            <Head title="Enquiries — Website Management" />

            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-[#202124]">Website Enquiries</h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Manage leads from Contact, Quote, Start Project, and Service enquiry forms.
                        </p>
                    </div>
                    <a
                        href="/website-management/enquiries/export-csv"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </a>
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

                {/* Stats */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center">
                            <Inbox className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Total Enquiries</p>
                            <p className="text-lg font-bold text-[#202124]">{stats.total ?? 0}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">New</p>
                            <p className="text-lg font-bold text-[#202124]">{stats.new ?? 0}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                            <RefreshCw className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">In Discussion</p>
                            <p className="text-lg font-bold text-[#202124]">{stats.in_discussion ?? 0}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Converted</p>
                            <p className="text-lg font-bold text-[#202124]">{stats.converted ?? 0}</p>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="relative">
                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters({ search })}
                            placeholder="Search name, email, phone..."
                            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none focus:border-[#FF5500]"
                        />
                    </div>
                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilters({ status: e.target.value });
                        }}
                        className="px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white outline-none"
                    >
                        {STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                                {s.label}
                            </option>
                        ))}
                    </select>
                    <select
                        value={service}
                        onChange={(e) => {
                            setService(e.target.value);
                            applyFilters({ service: e.target.value });
                        }}
                        className="px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white outline-none"
                    >
                        <option value="">All Services</option>
                        {services.map((srv) => (
                            <option key={srv} value={srv}>
                                {srv}
                            </option>
                        ))}
                    </select>
                    <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => {
                            setDateFrom(e.target.value);
                            applyFilters({ date_from: e.target.value });
                        }}
                        className="px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none"
                    />
                    <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => {
                            setDateTo(e.target.value);
                            applyFilters({ date_to: e.target.value });
                        }}
                        className="px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none"
                    />
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F7F8FA] border-b border-[#E5E7EB] text-[11px] font-semibold text-gray-500 uppercase">
                                    <th className="px-4 py-3">Date</th>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Contact</th>
                                    <th className="px-4 py-3">Service</th>
                                    <th className="px-4 py-3">Budget</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Assigned To</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E7EB] text-xs">
                                {rows.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-10 text-center text-gray-400">
                                            No website enquiries found.
                                        </td>
                                    </tr>
                                ) : (
                                    rows.map((enq) => (
                                        <tr key={enq.id} className="hover:bg-gray-50/70">
                                            <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                                                {new Date(enq.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-[#202124]">{enq.name}</p>
                                                {enq.company && <p className="text-[11px] text-gray-400">{enq.company}</p>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-gray-700">{enq.email}</p>
                                                <p className="text-[11px] text-gray-400">{enq.phone || '—'}</p>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">{enq.interested_service || '—'}</td>
                                            <td className="px-4 py-3 text-gray-600">{enq.budget || '—'}</td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                                                        STATUS_BADGE[enq.status] || 'bg-gray-100 text-gray-600'
                                                    }`}
                                                >
                                                    {enq.status?.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600">
                                                {enq.assigned_employee?.full_name || (
                                                    <span className="text-gray-400">Unassigned</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    onClick={() => openPanel(enq)}
                                                    className="px-3 py-1.5 rounded-lg bg-orange-50 text-[#FF5500] hover:bg-[#FF5500] hover:text-white font-semibold transition-colors"
                                                >
                                                    Manage
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {enquiries?.links && enquiries.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-gray-500">
                            Showing {enquiries.from || 0}–{enquiries.to || 0} of {enquiries.total || 0}
                        </span>
                        <div className="flex items-center gap-1">
                            {enquiries.links.map((link, i) =>
                                link.url ? (
                                    <Link
                                        key={i}
                                        href={link.url}
                                        preserveScroll
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                                            link.active
                                                ? 'bg-[#FF5500] text-white'
                                                : 'bg-white border border-[#E5E7EB] text-gray-600 hover:bg-gray-50'
                                        }`}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ) : (
                                    <span
                                        key={i}
                                        className="px-3 py-1.5 text-xs text-gray-400"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                )
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Slide-over Panel */}
            {selected && (
                <div className="fixed inset-0 z-40 flex justify-end bg-black/40">
                    <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl flex flex-col">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-sm font-bold text-[#202124]">Enquiry #{selected.id}</h2>
                                <p className="text-xs text-gray-500">{selected.form_type || 'Website Form'}</p>
                            </div>
                            <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6 flex-1">
                            {/* Details */}
                            <div className="bg-[#F7F8FA] rounded-xl p-4 space-y-2 text-xs">
                                <div className="grid grid-cols-2 gap-2">
                                    <div><span className="text-gray-400">Name:</span> <strong>{selected.name}</strong></div>
                                    <div><span className="text-gray-400">Company:</span> <strong>{selected.company || '—'}</strong></div>
                                    <div><span className="text-gray-400">Email:</span> <strong>{selected.email}</strong></div>
                                    <div><span className="text-gray-400">Phone:</span> <strong>{selected.phone || '—'}</strong></div>
                                    <div><span className="text-gray-400">Service:</span> <strong>{selected.interested_service || '—'}</strong></div>
                                    <div><span className="text-gray-400">Budget:</span> <strong>{selected.budget || '—'}</strong></div>
                                    <div><span className="text-gray-400">Timeline:</span> <strong>{selected.project_timeline || '—'}</strong></div>
                                </div>
                                <div className="pt-2 border-t border-gray-200">
                                    <p className="text-gray-400 mb-1">Message:</p>
                                    <p className="text-gray-700 whitespace-pre-wrap">{selected.message || '—'}</p>
                                </div>
                            </div>

                            {/* Status & Assignment */}
                            <form onSubmit={handleUpdate} className="space-y-3 border border-[#E5E7EB] rounded-xl p-4">
                                <h3 className="text-xs font-bold text-[#202124] uppercase tracking-wider">Status & Assignment</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-[11px] text-gray-500 mb-1">Status</label>
                                        <select
                                            value={updateForm.data.status}
                                            onChange={(e) => updateForm.setData('status', e.target.value)}
                                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E5E7EB] bg-white"
                                        >
                                            {STATUSES.filter((s) => s.value).map((s) => (
                                                <option key={s.value} value={s.value}>{s.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] text-gray-500 mb-1">Assign Employee</label>
                                        <select
                                            value={updateForm.data.assigned_to}
                                            onChange={(e) => updateForm.setData('assigned_to', e.target.value)}
                                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E5E7EB] bg-white"
                                        >
                                            <option value="">Unassigned</option>
                                            {employees.map((emp) => (
                                                <option key={emp.id} value={emp.id}>
                                                    {emp.full_name} ({emp.employee_code})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] text-gray-500 mb-1">Follow-up Date</label>
                                        <input
                                            type="date"
                                            value={updateForm.data.follow_up_date}
                                            onChange={(e) => updateForm.setData('follow_up_date', e.target.value)}
                                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#E5E7EB]"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={updateForm.processing}
                                        className="px-4 py-1.5 rounded-lg bg-[#202124] text-white text-xs font-semibold hover:bg-black disabled:opacity-50"
                                    >
                                        {updateForm.processing ? 'Saving...' : 'Update Enquiry'}
                                    </button>
                                </div>
                            </form>

                            {/* Notes */}
                            <div className="space-y-3 border border-[#E5E7EB] rounded-xl p-4">
                                <h3 className="text-xs font-bold text-[#202124] uppercase tracking-wider">Communication & Notes</h3>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {(selected.notes || []).length === 0 ? (
                                        <p className="text-xs text-gray-400">No notes yet.</p>
                                    ) : (
                                        selected.notes.map((n) => (
                                            <div key={n.id} className="p-2.5 rounded-lg bg-[#F7F8FA] border border-gray-100 text-xs">
                                                <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                                                    <span className="font-semibold text-gray-700">
                                                        {n.user?.name || 'System'} · <span className="uppercase">{n.type}</span>
                                                    </span>
                                                    <span>{new Date(n.created_at).toLocaleString()}</span>
                                                </div>
                                                <p className="text-gray-700">{n.note}</p>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <form onSubmit={handleAddNote} className="space-y-2 pt-2 border-t border-gray-100">
                                    <div className="flex items-center gap-2">
                                        <select
                                            value={noteForm.data.type}
                                            onChange={(e) => noteForm.setData('type', e.target.value)}
                                            className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E5E7EB] bg-white"
                                        >
                                            {NOTE_TYPES.map((t) => (
                                                <option key={t.value} value={t.value}>{t.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex gap-2">
                                        <textarea
                                            rows={2}
                                            value={noteForm.data.note}
                                            onChange={(e) => noteForm.setData('note', e.target.value)}
                                            placeholder="Record follow-up note..."
                                            className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none focus:border-[#FF5500]"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            disabled={noteForm.processing}
                                            className="px-3 py-2 rounded-lg bg-[#FF5500] text-white text-xs font-semibold hover:bg-[#e04b00] self-end"
                                        >
                                            <Send className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Convert to OMS Project */}
                            <div className="border border-orange-200 bg-orange-50/50 rounded-xl p-4 flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-xs font-bold text-[#202124] flex items-center gap-1.5">
                                        <Briefcase className="w-3.5 h-3.5 text-[#FF5500]" />
                                        Convert to OMS Project
                                    </h3>
                                    <p className="text-[11px] text-gray-500 mt-0.5">
                                        {selected.converted_project
                                            ? `Linked to ${selected.converted_project.code}: ${selected.converted_project.name}`
                                            : 'Create an active OMS project directly from this qualified enquiry.'}
                                    </p>
                                </div>
                                {!selected.converted_project_id && (
                                    <button
                                        type="button"
                                        onClick={() => setConvertModal(true)}
                                        className="px-3.5 py-2 rounded-lg bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold shrink-0"
                                    >
                                        Convert
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Convert Modal */}
            {convertModal && selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] w-full max-w-md shadow-xl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                            <h3 className="text-sm font-bold text-[#202124]">Convert Enquiry to OMS Project</h3>
                            <button onClick={() => setConvertModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleConvert} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Project Name</label>
                                <input
                                    type="text"
                                    value={convertForm.data.project_name}
                                    onChange={(e) => convertForm.setData('project_name', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Estimated Budget (NPR)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={convertForm.data.budget}
                                        onChange={(e) => convertForm.setData('budget', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={convertForm.data.start_date}
                                        onChange={(e) => convertForm.setData('start_date', e.target.value)}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB]"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                                <button
                                    type="button"
                                    onClick={() => setConvertModal(false)}
                                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-gray-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={convertForm.processing}
                                    className="px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold disabled:opacity-50"
                                >
                                    {convertForm.processing ? 'Converting...' : 'Create OMS Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
