import { useState } from 'react';
import { Head, useForm, router, usePage, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Upload,
    Search,
    Trash2,
    Edit2,
    Copy,
    Check,
    X,
    FileText,
    Image as ImageIcon,
    Grid,
    List,
    FolderOpen,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';

function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

export default function MediaLibrary({ media, folders = [], filters = {} }) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState(filters?.search || '');
    const [viewMode, setViewMode] = useState('grid');
    const [uploadOpen, setUploadOpen] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [lightboxItem, setLightboxItem] = useState(null);
    const [copiedId, setCopiedId] = useState(null);

    const uploadForm = useForm({
        file: null,
        title: '',
        folder: 'general',
        alt_text: '',
    });

    const editForm = useForm({
        title: '',
        folder: 'general',
        alt_text: '',
    });

    const applyFilter = (overrides = {}) => {
        router.get(
            '/website-management/media',
            {
                folder: filters?.folder || '',
                search,
                ...overrides,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleUpload = (e) => {
        e.preventDefault();
        uploadForm.post('/website-management/media', {
            forceFormData: true,
            onSuccess: () => {
                setUploadOpen(false);
                uploadForm.reset();
            },
        });
    };

    const openEdit = (item) => {
        setEditItem(item);
        editForm.setData({
            title: item.title || '',
            folder: item.folder || 'general',
            alt_text: item.alt_text || '',
        });
    };

    const handleEditSubmit = (e) => {
        e.preventDefault();
        if (!editItem) return;
        editForm.put(`/website-management/media/${editItem.id}`, {
            onSuccess: () => setEditItem(null),
        });
    };

    const handleDelete = (item) => {
        if (!confirm(`Delete "${item.file_name}" permanently?`)) return;
        router.delete(`/website-management/media/${item.id}`, {
            preserveScroll: true,
        });
    };

    const copyUrl = (item) => {
        navigator.clipboard?.writeText(item.url);
        setCopiedId(item.id);
        setTimeout(() => setCopiedId(null), 1800);
    };

    const isImage = (item) => item.mime_type?.startsWith('image/');
    const items = media?.data || [];

    return (
        <AdminLayout>
            <Head title="Media Library — Website Management" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-[#202124]">Media Library</h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Centralized images, SVGs, and documents used across the public website.
                        </p>
                    </div>
                    <button
                        onClick={() => setUploadOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold transition-colors"
                    >
                        <Upload className="w-4 h-4" />
                        Upload Asset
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

                {/* Filter Bar */}
                <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            onClick={() => applyFilter({ folder: '' })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                !filters?.folder
                                    ? 'bg-[#FF5500] text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            All
                        </button>
                        {folders.map((folder) => (
                            <button
                                key={folder}
                                onClick={() => applyFilter({ folder })}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                                    filters?.folder === folder
                                        ? 'bg-[#FF5500] text-white'
                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                            >
                                {folder}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilter({ search })}
                                placeholder="Search files..."
                                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] outline-none w-52"
                            />
                        </div>
                        <div className="flex items-center border border-[#E5E7EB] rounded-lg p-0.5 bg-[#F7F8FA]">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-1.5 rounded-md ${
                                    viewMode === 'grid' ? 'bg-white shadow-xs text-[#FF5500]' : 'text-gray-500'
                                }`}
                                title="Grid View"
                            >
                                <Grid className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-1.5 rounded-md ${
                                    viewMode === 'list' ? 'bg-white shadow-xs text-[#FF5500]' : 'text-gray-500'
                                }`}
                                title="List View"
                            >
                                <List className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Content */}
                {items.length === 0 ? (
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-12 text-center">
                        <FolderOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm font-semibold text-gray-700">No media files found</p>
                        <p className="text-xs text-gray-400 mt-1">Upload an image, SVG, or document to get started.</p>
                    </div>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="group bg-white rounded-xl border border-[#E5E7EB] overflow-hidden flex flex-col"
                            >
                                <div
                                    onClick={() => isImage(item) && setLightboxItem(item)}
                                    className={`relative h-40 bg-[#F7F8FA] flex items-center justify-center overflow-hidden ${
                                        isImage(item) ? 'cursor-pointer' : ''
                                    }`}
                                >
                                    {isImage(item) ? (
                                        <img
                                            src={item.url}
                                            alt={item.alt_text || item.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <FileText className="w-10 h-10 text-gray-400" />
                                    )}

                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                copyUrl(item);
                                            }}
                                            className="p-2 rounded-lg bg-white text-gray-800 hover:bg-gray-100"
                                            title="Copy URL"
                                        >
                                            {copiedId === item.id ? (
                                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                            ) : (
                                                <Copy className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openEdit(item);
                                            }}
                                            className="p-2 rounded-lg bg-white text-gray-800 hover:bg-gray-100"
                                            title="Edit"
                                        >
                                            <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDelete(item);
                                            }}
                                            className="p-2 rounded-lg bg-white text-red-600 hover:bg-red-50"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="p-3 space-y-1">
                                    <p className="text-xs font-semibold text-[#202124] truncate" title={item.title}>
                                        {item.title || item.file_name}
                                    </p>
                                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                                        <span className="capitalize px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                                            {item.folder}
                                        </span>
                                        <span>{formatBytes(item.file_size)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#F7F8FA] border-b border-[#E5E7EB] text-[11px] font-semibold text-gray-500 uppercase">
                                        <th className="px-4 py-3">Preview</th>
                                        <th className="px-4 py-3">Title / File</th>
                                        <th className="px-4 py-3">Folder</th>
                                        <th className="px-4 py-3">Size</th>
                                        <th className="px-4 py-3">Alt Text</th>
                                        <th className="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E5E7EB] text-xs">
                                    {items.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50/60">
                                            <td className="px-4 py-2.5">
                                                <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                                                    {isImage(item) ? (
                                                        <img src={item.url} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <FileText className="w-4 h-4 text-gray-400" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5">
                                                <p className="font-semibold text-[#202124]">{item.title}</p>
                                                <p className="text-[11px] text-gray-400">{item.file_name}</p>
                                            </td>
                                            <td className="px-4 py-2.5 capitalize">{item.folder}</td>
                                            <td className="px-4 py-2.5 text-gray-500">{formatBytes(item.file_size)}</td>
                                            <td className="px-4 py-2.5 text-gray-500 truncate max-w-[180px]">
                                                {item.alt_text || '—'}
                                            </td>
                                            <td className="px-4 py-2.5 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button
                                                        onClick={() => copyUrl(item)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
                                                        title="Copy URL"
                                                    >
                                                        {copiedId === item.id ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => openEdit(item)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:text-[#FF5500] hover:bg-orange-50"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item)}
                                                        className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Pagination */}
                {media?.links && media.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-gray-500">
                            Showing {media.from || 0}–{media.to || 0} of {media.total || 0}
                        </span>
                        <div className="flex items-center gap-1">
                            {media.links.map((link, idx) =>
                                link.url ? (
                                    <Link
                                        key={idx}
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
                                        key={idx}
                                        className="px-3 py-1.5 rounded-lg text-xs text-gray-400"
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                )
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            {uploadOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] w-full max-w-md shadow-xl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                            <h3 className="text-sm font-bold text-[#202124]">Upload Media Asset</h3>
                            <button onClick={() => setUploadOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleUpload} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                    File (Image, SVG, PDF, DOC — max 10MB) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="file"
                                    accept="image/*,.svg,.pdf,.doc,.docx"
                                    onChange={(e) => uploadForm.setData('file', e.target.files?.[0] || null)}
                                    className="w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-50 file:text-[#FF5500] hover:file:bg-orange-100"
                                    required
                                />
                                {uploadForm.errors.file && (
                                    <p className="text-xs text-red-600 mt-1">{uploadForm.errors.file}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Title</label>
                                <input
                                    type="text"
                                    value={uploadForm.data.title}
                                    onChange={(e) => uploadForm.setData('title', e.target.value)}
                                    placeholder="Optional display title"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none focus:border-[#FF5500]"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Folder</label>
                                <select
                                    value={uploadForm.data.folder}
                                    onChange={(e) => uploadForm.setData('folder', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white outline-none focus:border-[#FF5500]"
                                >
                                    {folders.map((f) => (
                                        <option key={f} value={f} className="capitalize">
                                            {f}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Alt Text</label>
                                <input
                                    type="text"
                                    value={uploadForm.data.alt_text}
                                    onChange={(e) => uploadForm.setData('alt_text', e.target.value)}
                                    placeholder="Accessible image description"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none focus:border-[#FF5500]"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                                <button
                                    type="button"
                                    onClick={() => setUploadOpen(false)}
                                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-gray-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={uploadForm.processing}
                                    className="px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold disabled:opacity-50"
                                >
                                    {uploadForm.processing ? 'Uploading...' : 'Upload'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl border border-[#E5E7EB] w-full max-w-md shadow-xl">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
                            <h3 className="text-sm font-bold text-[#202124]">Edit Media Metadata</h3>
                            <button onClick={() => setEditItem(null)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Title</label>
                                <input
                                    type="text"
                                    value={editForm.data.title}
                                    onChange={(e) => editForm.setData('title', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none focus:border-[#FF5500]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Folder</label>
                                <select
                                    value={editForm.data.folder}
                                    onChange={(e) => editForm.setData('folder', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white outline-none focus:border-[#FF5500]"
                                >
                                    {folders.map((f) => (
                                        <option key={f} value={f} className="capitalize">
                                            {f}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Alt Text</label>
                                <input
                                    type="text"
                                    value={editForm.data.alt_text}
                                    onChange={(e) => editForm.setData('alt_text', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] outline-none focus:border-[#FF5500]"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                                <button
                                    type="button"
                                    onClick={() => setEditItem(null)}
                                    className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-gray-600"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold disabled:opacity-50"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Lightbox */}
            {lightboxItem && (
                <div
                    onClick={() => setLightboxItem(null)}
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6"
                >
                    <button
                        onClick={() => setLightboxItem(null)}
                        className="absolute top-5 right-5 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <div onClick={(e) => e.stopPropagation()} className="max-w-4xl max-h-[85vh] flex flex-col items-center gap-3">
                        <img
                            src={lightboxItem.url}
                            alt={lightboxItem.alt_text || lightboxItem.title}
                            className="max-h-[75vh] rounded-xl object-contain"
                        />
                        <div className="text-white text-xs flex items-center gap-4">
                            <span>{lightboxItem.title}</span>
                            <span className="text-gray-300">{formatBytes(lightboxItem.file_size)}</span>
                            <button
                                onClick={() => copyUrl(lightboxItem)}
                                className="px-3 py-1 rounded-lg bg-[#FF5500] text-white font-semibold"
                            >
                                {copiedId === lightboxItem.id ? 'Copied!' : 'Copy URL'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
