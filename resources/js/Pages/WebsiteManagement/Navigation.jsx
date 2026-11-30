import { useState } from 'react';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Plus,
    Edit2,
    Trash2,
    X,
    Save,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Navigation as NavIcon,
    ExternalLink,
} from 'lucide-react';

const LOCATIONS = [
    { key: 'header', label: 'Header Navigation' },
    { key: 'footer_quick', label: 'Footer — Quick Links' },
    { key: 'footer_services', label: 'Footer — Our Services' },
];

export default function Navigation({ items = [] }) {
    const { flash } = usePage().props;
    const [activeLocation, setActiveLocation] = useState('header');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        location: 'header',
        label: '',
        url: '',
        open_in_new_tab: false,
        is_active: true,
        display_order: 0,
    });

    const filteredItems = items.filter((item) => item.location === activeLocation);

    const openCreateModal = () => {
        setEditingItem(null);
        setData({
            location: activeLocation,
            label: '',
            url: '',
            open_in_new_tab: false,
            is_active: true,
            display_order: filteredItems.length + 1,
        });
        setModalOpen(true);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setData({
            location: item.location,
            label: item.label,
            url: item.url,
            open_in_new_tab: Boolean(item.open_in_new_tab),
            is_active: Boolean(item.is_active),
            display_order: item.display_order ?? 0,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            put(`/website-management/navigation/${editingItem.id}`, {
                onSuccess: () => {
                    setModalOpen(false);
                    reset();
                },
            });
        } else {
            post('/website-management/navigation', {
                onSuccess: () => {
                    setModalOpen(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = (item) => {
        if (!confirm(`Delete navigation link "${item.label}"?`)) return;
        router.delete(`/website-management/navigation/${item.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout>
            <Head title="Navigation Management — Website Management" />

            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-[#202124]">Navigation Management</h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Manage header and footer navigation links displayed on the public website.
                        </p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Add Navigation Link
                    </button>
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

                {/* Location Tabs */}
                <div className="flex flex-wrap gap-2">
                    {LOCATIONS.map((loc) => {
                        const count = items.filter((i) => i.location === loc.key).length;
                        const active = activeLocation === loc.key;
                        return (
                            <button
                                key={loc.key}
                                onClick={() => setActiveLocation(loc.key)}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                                    active
                                        ? 'bg-[#FF5500] text-white border-[#FF5500]'
                                        : 'bg-white text-gray-600 border-[#E5E7EB] hover:bg-gray-50'
                                }`}
                            >
                                {loc.label} ({count})
                            </button>
                        );
                    })}
                </div>

                {/* Items Table */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#F7F8FA] border-b border-[#E5E7EB] text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                                    <th className="px-5 py-3">Order</th>
                                    <th className="px-5 py-3">Label</th>
                                    <th className="px-5 py-3">URL</th>
                                    <th className="px-5 py-3">Target</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E5E7EB] text-xs">
                                {filteredItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-5 py-10 text-center text-gray-400">
                                            <NavIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                                            No navigation links in this section yet.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredItems.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/60">
                                            <td className="px-5 py-3.5 font-mono text-gray-500">
                                                #{item.display_order}
                                            </td>
                                            <td className="px-5 py-3.5 font-semibold text-[#202124]">
                                                {item.label}
                                            </td>
                                            <td className="px-5 py-3.5 font-mono text-gray-600">
                                                {item.url}
                                            </td>
                                            <td className="px-5 py-3.5 text-gray-500">
                                                {item.open_in_new_tab ? (
                                                    <span className="inline-flex items-center gap-1 text-blue-600">
                                                        <ExternalLink className="w-3 h-3" /> New Tab
                                                    </span>
                                                ) : (
                                                    'Same Tab'
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                {item.is_active ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                                                        <CheckCircle2 className="w-3 h-3" /> Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600">
                                                        <XCircle className="w-3 h-3" /> Inactive
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        onClick={() => openEditModal(item)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:text-[#FF5500] hover:bg-orange-50 transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                        title="Delete"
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
            </div>

            {/* Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] w-full max-w-md shadow-xl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                            <h3 className="text-sm font-bold text-[#202124]">
                                {editingItem ? 'Edit Navigation Link' : 'Add Navigation Link'}
                            </h3>
                            <button
                                onClick={() => setModalOpen(false)}
                                className="p-1 rounded-lg text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Location</label>
                                <select
                                    value={data.location}
                                    onChange={(e) => setData('location', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white focus:border-[#FF5500] outline-none"
                                >
                                    {LOCATIONS.map((loc) => (
                                        <option key={loc.key} value={loc.key}>
                                            {loc.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                    Label <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.label}
                                    onChange={(e) => setData('label', e.target.value)}
                                    placeholder="e.g. Services"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] outline-none"
                                    required
                                />
                                {errors.label && <p className="text-xs text-red-600 mt-1">{errors.label}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                    URL <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.url}
                                    onChange={(e) => setData('url', e.target.value)}
                                    placeholder="/services or https://..."
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] outline-none"
                                    required
                                />
                                {errors.url && <p className="text-xs text-red-600 mt-1">{errors.url}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Display Order</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={data.display_order}
                                    onChange={(e) => setData('display_order', Number(e.target.value))}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] outline-none"
                                />
                            </div>

                            <div className="flex items-center gap-6 pt-1">
                                <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="rounded border-gray-300 text-[#FF5500] focus:ring-[#FF5500]"
                                    />
                                    Active
                                </label>
                                <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.open_in_new_tab}
                                        onChange={(e) => setData('open_in_new_tab', e.target.checked)}
                                        className="rounded border-gray-300 text-[#FF5500] focus:ring-[#FF5500]"
                                    />
                                    Open in new tab
                                </label>
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold disabled:opacity-50"
                                >
                                    <Save className="w-3.5 h-3.5" />
                                    {processing ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
