import { useState } from 'react';
import { Head, useForm, router, usePage, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Mail, Users, UserX, Download, Trash2, RefreshCw,
    Search, ChevronLeft, ChevronRight
} from 'lucide-react';

export default function Newsletter({ subscribers, filters, stats }) {
    const { flash } = usePage().props;

    const [search, setSearch] = useState(filters?.search ?? '');
    const [status, setStatus] = useState(filters?.status ?? '');
    const [selectedIds, setSelectedIds] = useState([]);

    const { delete: destroy, post, put, processing } = useForm();

    /* ── helpers ── */
    const applyFilters = (overrides = {}) => {
        router.get(
            '/website-management/newsletter',
            { search, status, ...overrides },
            { preserveScroll: true, preserveState: true }
        );
    };

    const handleSearchKey = (e) => {
        if (e.key === 'Enter') applyFilters({ search: e.target.value });
    };

    const handleStatusChange = (val) => {
        setStatus(val);
        applyFilters({ status: val });
    };

    const handleToggle = (subscriber) => {
        const label = subscriber.status === 'active' ? 'Unsubscribe' : 'Re-activate';
        if (!confirm(`${label} this subscriber?`)) return;
        router.patch(`/website-management/newsletter/${subscriber.id}/toggle`, {}, {
            preserveScroll: true,
        });
    };

    const handleDelete = (id) => {
        if (!confirm('Permanently delete this subscriber?')) return;
        router.delete(`/website-management/newsletter/${id}`, {
            preserveScroll: true,
        });
    };

    /* ── bulk select ── */
    const allIds = subscribers.data.map((s) => s.id);
    const allChecked = allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));

    const toggleAll = () => {
        setSelectedIds(allChecked ? [] : allIds);
    };

    const toggleOne = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleBulkDelete = () => {
        if (selectedIds.length === 0) return;
        if (!confirm(`Delete ${selectedIds.length} selected subscriber(s)?`)) return;
        router.post(
            '/website-management/newsletter/bulk-delete',
            { ids: selectedIds },
            {
                preserveScroll: true,
                onSuccess: () => setSelectedIds([]),
            }
        );
    };

    /* ── pagination ── */
    const { links, meta } = subscribers;

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short', year: 'numeric',
        });
    };

    return (
        <AdminLayout>
            <Head title="Newsletter Subscribers" />

            <div className="min-h-screen bg-[#F7F8FA] p-6 space-y-6">

                {/* ── Page header ── */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-[#202124] tracking-tight">
                            Newsletter Subscribers
                        </h1>
                        <p className="text-sm text-gray-500 mt-0.5">
                            Manage email subscribers and consent records.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <a
                            href="/website-management/newsletter/export-csv"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-orange-600 text-white text-sm font-medium transition-colors"
                        >
                            <Download size={15} />
                            Export CSV
                        </a>
                    </div>
                </div>

                {/* ── Flash message ── */}
                {flash?.success && (
                    <div className="rounded-lg bg-green-50 border border-green-200 text-green-700 px-4 py-3 text-sm">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                        {flash.error}
                    </div>
                )}

                {/* ── Stats cards ── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Total */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 flex items-center gap-4">
                        <div className="flex-shrink-0 w-11 h-11 rounded-lg bg-orange-50 flex items-center justify-center">
                            <Users size={22} className="text-[#FF5500]" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                                Total Subscribers
                            </p>
                            <p className="text-2xl font-bold text-[#202124] leading-tight">
                                {stats?.total ?? 0}
                            </p>
                        </div>
                    </div>

                    {/* Active */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 flex items-center gap-4">
                        <div className="flex-shrink-0 w-11 h-11 rounded-lg bg-green-50 flex items-center justify-center">
                            <Mail size={22} className="text-green-600" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                                Active
                            </p>
                            <p className="text-2xl font-bold text-[#202124] leading-tight">
                                {stats?.active ?? 0}
                            </p>
                        </div>
                    </div>

                    {/* Unsubscribed */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 flex items-center gap-4">
                        <div className="flex-shrink-0 w-11 h-11 rounded-lg bg-gray-100 flex items-center justify-center">
                            <UserX size={22} className="text-gray-500" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                                Unsubscribed
                            </p>
                            <p className="text-2xl font-bold text-[#202124] leading-tight">
                                {stats?.unsubscribed ?? 0}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Filters ── */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] px-4 py-3 flex flex-col sm:flex-row gap-3">
                    {/* Search */}
                    <div className="relative flex-1 max-w-sm">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={handleSearchKey}
                            placeholder="Search by email…"
                            className="w-full pl-9 pr-4 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-[#F7F8FA] text-[#202124] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF5500]/30 focus:border-[#FF5500]"
                        />
                    </div>

                    {/* Status filter */}
                    <div className="flex items-center gap-1 bg-[#F7F8FA] rounded-lg border border-[#E5E7EB] p-1">
                        {[
                            { label: 'All', value: '' },
                            { label: 'Active', value: 'active' },
                            { label: 'Unsubscribed', value: 'unsubscribed' },
                        ].map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => handleStatusChange(opt.value)}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                                    status === opt.value
                                        ? 'bg-[#FF5500] text-white shadow-sm'
                                        : 'text-gray-500 hover:text-[#202124]'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    {/* Search button */}
                    <button
                        onClick={() => applyFilters({ search })}
                        className="px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-orange-600 text-white text-sm font-medium transition-colors"
                    >
                        Search
                    </button>
                </div>

                {/* ── Table ── */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-[#F7F8FA] border-b border-[#E5E7EB]">
                                    <th className="w-10 px-4 py-3 text-left">
                                        <input
                                            type="checkbox"
                                            checked={allChecked}
                                            onChange={toggleAll}
                                            className="w-4 h-4 rounded border-gray-300 accent-[#FF5500] cursor-pointer"
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-500 uppercase tracking-wide text-xs w-10">
                                        #
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-500 uppercase tracking-wide text-xs">
                                        Email
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-500 uppercase tracking-wide text-xs">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-500 uppercase tracking-wide text-xs">
                                        Subscribed Date
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-500 uppercase tracking-wide text-xs">
                                        Unsubscribed Date
                                    </th>
                                    <th className="px-4 py-3 text-center font-semibold text-gray-500 uppercase tracking-wide text-xs">
                                        Consent
                                    </th>
                                    <th className="px-4 py-3 text-right font-semibold text-gray-500 uppercase tracking-wide text-xs">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E7EB]">
                                {subscribers.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-16 text-center">
                                            <div className="flex flex-col items-center gap-3 text-gray-400">
                                                <Mail size={40} strokeWidth={1.5} />
                                                <p className="text-base font-medium text-gray-500">
                                                    No subscribers found
                                                </p>
                                                <p className="text-sm">
                                                    {filters?.search || filters?.status
                                                        ? 'Try adjusting your filters.'
                                                        : 'Subscribers will appear here once they sign up.'}
                                                </p>
                                                {(filters?.search || filters?.status) && (
                                                    <button
                                                        onClick={() => {
                                                            setSearch('');
                                                            setStatus('');
                                                            applyFilters({ search: '', status: '' });
                                                        }}
                                                        className="mt-1 text-sm text-[#FF5500] hover:underline"
                                                    >
                                                        Clear filters
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    subscribers.data.map((subscriber, index) => (
                                        <tr
                                            key={subscriber.id}
                                            className={`hover:bg-[#F7F8FA] transition-colors ${
                                                selectedIds.includes(subscriber.id) ? 'bg-orange-50' : ''
                                            }`}
                                        >
                                            {/* Checkbox */}
                                            <td className="px-4 py-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.includes(subscriber.id)}
                                                    onChange={() => toggleOne(subscriber.id)}
                                                    className="w-4 h-4 rounded border-gray-300 accent-[#FF5500] cursor-pointer"
                                                />
                                            </td>

                                            {/* # */}
                                            <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                                                {(meta?.from ?? 1) + index}
                                            </td>

                                            {/* Email */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                                                        <Mail size={13} className="text-[#FF5500]" />
                                                    </div>
                                                    <span className="font-medium text-[#202124] truncate max-w-[220px]">
                                                        {subscriber.email}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-4 py-3">
                                                {subscriber.status === 'active' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-500">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />
                                                        Unsubscribed
                                                    </span>
                                                )}
                                            </td>

                                            {/* Subscribed Date */}
                                            <td className="px-4 py-3 text-gray-600 text-xs whitespace-nowrap">
                                                {formatDate(subscriber.subscribed_at)}
                                            </td>

                                            {/* Unsubscribed Date */}
                                            <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                                                {formatDate(subscriber.unsubscribed_at)}
                                            </td>

                                            {/* Consent */}
                                            <td className="px-4 py-3 text-center">
                                                {subscriber.consent_given ? (
                                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100">
                                                        <svg className="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100">
                                                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    {/* Toggle */}
                                                    {subscriber.status === 'active' ? (
                                                        <button
                                                            onClick={() => handleToggle(subscriber)}
                                                            title="Unsubscribe"
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 text-xs font-medium transition-colors"
                                                        >
                                                            <UserX size={13} />
                                                            Unsubscribe
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleToggle(subscriber)}
                                                            title="Re-activate"
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-green-200 bg-green-50 text-green-700 hover:bg-green-100 text-xs font-medium transition-colors"
                                                        >
                                                            <RefreshCw size={13} />
                                                            Re-activate
                                                        </button>
                                                    )}

                                                    {/* Delete */}
                                                    <button
                                                        onClick={() => handleDelete(subscriber.id)}
                                                        title="Delete subscriber"
                                                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-red-100 bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* ── Pagination ── */}
                    {subscribers.data.length > 0 && meta && (
                        <div className="px-4 py-3 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F7F8FA]">
                            <p className="text-xs text-gray-500">
                                Showing{' '}
                                <span className="font-semibold text-[#202124]">{meta.from}</span>
                                {' '}–{' '}
                                <span className="font-semibold text-[#202124]">{meta.to}</span>
                                {' '}of{' '}
                                <span className="font-semibold text-[#202124]">{meta.total}</span>
                                {' '}subscribers
                            </p>

                            <div className="flex items-center gap-1">
                                {links?.map((link, i) => {
                                    const isPrev = link.label.includes('Previous') || link.label.includes('&laquo;');
                                    const isNext = link.label.includes('Next') || link.label.includes('&raquo;');

                                    return (
                                        <button
                                            key={i}
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url, {}, { preserveScroll: true })}
                                            className={`inline-flex items-center justify-center min-w-[32px] h-8 px-2 rounded-lg text-xs font-medium transition-colors border ${
                                                link.active
                                                    ? 'bg-[#FF5500] text-white border-[#FF5500]'
                                                    : link.url
                                                    ? 'bg-white text-gray-600 border-[#E5E7EB] hover:bg-orange-50 hover:border-[#FF5500] hover:text-[#FF5500]'
                                                    : 'bg-white text-gray-300 border-[#E5E7EB] cursor-not-allowed'
                                            }`}
                                        >
                                            {isPrev ? (
                                                <ChevronLeft size={14} />
                                            ) : isNext ? (
                                                <ChevronRight size={14} />
                                            ) : (
                                                <span dangerouslySetInnerHTML={{ __html: link.label }} />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
