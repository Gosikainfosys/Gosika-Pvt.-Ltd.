import { useState } from "react";
import { Head, useForm, router, usePage, Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import {
    Search,
    Plus,
    Edit2,
    X,
    Save,
    RefreshCw,
    CheckCircle,
    XCircle,
    Globe,
    FileText,
    Tag,
    Link2,
    Image,
    ChevronDown,
    ChevronUp,
    AlertCircle,
} from "lucide-react";

const SCHEMA_TYPES = [
    "Organization",
    "WebSite",
    "WebPage",
    "Article",
    "BlogPosting",
    "Product",
    "Service",
    "LocalBusiness",
    "FAQPage",
    "ContactPage",
];

function RobotsBadge({ value }) {
    return value ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <CheckCircle size={11} /> Index
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
            <XCircle size={11} /> No-Index
        </span>
    );
}

function Toast({ message, type, onClose }) {
    return (
        <div
            className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all ${
                type === "success"
                    ? "bg-green-600 text-white"
                    : "bg-red-600 text-white"
            }`}
        >
            {type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            {message}
            <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">
                <X size={14} />
            </button>
        </div>
    );
}

function SeoForm({ form, isEdit = false }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!isEdit && (
                <>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Page Key <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.data.page_key}
                            onChange={(e) => form.setData("page_key", e.target.value)}
                            placeholder="e.g. home, about, services"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        />
                        {form.errors.page_key && (
                            <p className="text-xs text-red-500 mt-1">{form.errors.page_key}</p>
                        )}
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Page Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={form.data.page_title}
                            onChange={(e) => form.setData("page_title", e.target.value)}
                            placeholder="Display title for this page"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        />
                        {form.errors.page_title && (
                            <p className="text-xs text-red-500 mt-1">{form.errors.page_title}</p>
                        )}
                    </div>
                </>
            )}

            <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                    <FileText size={12} /> SEO Title
                </label>
                <input
                    type="text"
                    value={form.data.seo_title}
                    onChange={(e) => form.setData("seo_title", e.target.value)}
                    placeholder="SEO optimized title (50-60 chars)"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <p className="text-xs text-gray-400 mt-1">{form.data.seo_title?.length || 0} / 60 characters</p>
                {form.errors.seo_title && (
                    <p className="text-xs text-red-500 mt-1">{form.errors.seo_title}</p>
                )}
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Meta Description</label>
                <textarea
                    value={form.data.meta_description}
                    onChange={(e) => form.setData("meta_description", e.target.value)}
                    placeholder="Meta description (150-160 chars)"
                    rows={3}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                />
                <p className="text-xs text-gray-400 mt-1">{form.data.meta_description?.length || 0} / 160 characters</p>
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                    <Tag size={12} /> Keywords
                </label>
                <input
                    type="text"
                    value={form.data.keywords}
                    onChange={(e) => form.setData("keywords", e.target.value)}
                    placeholder="keyword1, keyword2, keyword3"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                    <Link2 size={12} /> Canonical URL
                </label>
                <input
                    type="url"
                    value={form.data.canonical_url}
                    onChange={(e) => form.setData("canonical_url", e.target.value)}
                    placeholder="https://example.com/page"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">OG Title</label>
                <input
                    type="text"
                    value={form.data.og_title}
                    onChange={(e) => form.setData("og_title", e.target.value)}
                    placeholder="Open Graph title"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Schema Type</label>
                <select
                    value={form.data.schema_type}
                    onChange={(e) => form.setData("schema_type", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
                >
                    <option value="">— Select Schema —</option>
                    {SCHEMA_TYPES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">OG Description</label>
                <textarea
                    value={form.data.og_description}
                    onChange={(e) => form.setData("og_description", e.target.value)}
                    placeholder="Open Graph description"
                    rows={2}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
                />
            </div>

            <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                    <Image size={12} /> OG Image
                </label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => form.setData("og_image_file", e.target.files[0])}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                />
            </div>

            <div className="flex flex-col justify-center">
                <label className="block text-xs font-semibold text-gray-600 mb-2">Robots Index</label>
                <button
                    type="button"
                    onClick={() => form.setData("robots_index", !form.data.robots_index)}
                    className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-400 ${
                        form.data.robots_index ? "bg-green-500" : "bg-gray-300"
                    }`}
                >
                    <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                            form.data.robots_index ? "translate-x-8" : "translate-x-1"
                        }`}
                    />
                </button>
                <span className="text-xs text-gray-500 mt-1">
                    {form.data.robots_index ? "Index this page" : "No-Index (hidden from search)"}
                </span>
            </div>
        </div>
    );
}

export default function Seo({ pages = [] }) {
    const { props } = usePage();
    const flash = props.flash || {};

    const [search, setSearch] = useState("");
    const [expandedRow, setExpandedRow] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (message, type = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    // Edit form
    const editForm = useForm({
        seo_title: "",
        meta_description: "",
        keywords: "",
        canonical_url: "",
        og_title: "",
        og_description: "",
        og_image_file: null,
        robots_index: true,
        schema_type: "",
    });

    // Add form
    const addForm = useForm({
        page_key: "",
        page_title: "",
        seo_title: "",
        meta_description: "",
        keywords: "",
        canonical_url: "",
        og_title: "",
        og_description: "",
        og_image_file: null,
        robots_index: true,
        schema_type: "",
    });

    const openEdit = (page) => {
        if (expandedRow === page.id) {
            setExpandedRow(null);
            return;
        }
        editForm.setData({
            seo_title: page.seo_title || "",
            meta_description: page.meta_description || "",
            keywords: page.keywords || "",
            canonical_url: page.canonical_url || "",
            og_title: page.og_title || "",
            og_description: page.og_description || "",
            og_image_file: null,
            robots_index: page.robots_index ?? true,
            schema_type: page.schema_type || "",
        });
        setExpandedRow(page.id);
    };

    const handleSave = (page) => {
        editForm.post(`/website-management/seo/${page.id}`, {
            forceFormData: true,
            onSuccess: () => {
                showToast("SEO settings saved successfully.");
                setExpandedRow(null);
            },
            onError: () => showToast("Failed to save SEO settings.", "error"),
        });
    };

    const handleAdd = () => {
        addForm.post("/website-management/seo", {
            forceFormData: true,
            onSuccess: () => {
                showToast("SEO page added successfully.");
                setShowAddModal(false);
                addForm.reset();
            },
            onError: () => showToast("Failed to add SEO page.", "error"),
        });
    };

    const handleRegenerate = () => {
        router.post(
            "/website-management/seo/regenerate-sitemap",
            {},
            {
                onSuccess: () => showToast("Sitemap regenerated successfully!"),
                onError: () => showToast("Failed to regenerate sitemap.", "error"),
            }
        );
    };

    const filtered = pages.filter(
        (p) =>
            p.page_title?.toLowerCase().includes(search.toLowerCase()) ||
            p.page_key?.toLowerCase().includes(search.toLowerCase()) ||
            p.seo_title?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AdminLayout>
            <Head title="SEO Management" />

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}

            {/* Flash messages */}
            {flash.success && (
                <div className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
                    <CheckCircle size={16} /> {flash.success}
                </div>
            )}
            {flash.error && (
                <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    <AlertCircle size={16} /> {flash.error}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-xl font-bold text-gray-900">SEO Management</h1>
                    <p className="text-sm text-gray-500 mt-0.5">Manage SEO settings for all website pages</p>
                </div>
                <div className="flex items-center gap-2">
                    <a
                        href="/sitemap.xml"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        <Globe size={15} /> View Sitemap
                    </a>
                    <a
                        href="/robots.txt"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                        View robots.txt
                    </a>
                </div>
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Search */}
                <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search pages..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                        />
                    </div>
                    <span className="text-xs text-gray-400">{filtered.length} pages</span>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Page</th>
                                <th className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">SEO Title</th>
                                <th className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide hidden md:table-cell">Meta Description</th>
                                <th className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide">Robots</th>
                                <th className="text-left px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wide hidden lg:table-cell">Updated</th>
                                <th className="px-5 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center py-12 text-gray-400">
                                        <Globe size={32} className="mx-auto mb-2 opacity-30" />
                                        No SEO pages found.
                                    </td>
                                </tr>
                            )}
                            {filtered.map((page) => (
                                <>
                                    <tr
                                        key={page.id}
                                        className={`hover:bg-gray-50 transition-colors ${expandedRow === page.id ? "bg-orange-50/40" : ""}`}
                                    >
                                        <td className="px-5 py-3">
                                            <div className="font-semibold text-gray-900">{page.page_title}</div>
                                            <div className="text-xs text-gray-400 font-mono">{page.page_key}</div>
                                        </td>
                                        <td className="px-5 py-3 text-gray-700 max-w-[180px] truncate">
                                            {page.seo_title || <span className="text-gray-300 italic">Not set</span>}
                                        </td>
                                        <td className="px-5 py-3 text-gray-500 max-w-[220px] truncate hidden md:table-cell">
                                            {page.meta_description
                                                ? page.meta_description.length > 60
                                                    ? page.meta_description.slice(0, 60) + "…"
                                                    : page.meta_description
                                                : <span className="text-gray-300 italic">Not set</span>}
                                        </td>
                                        <td className="px-5 py-3">
                                            <RobotsBadge value={page.robots_index} />
                                        </td>
                                        <td className="px-5 py-3 text-gray-400 text-xs hidden lg:table-cell">
                                            {page.created_at
                                                ? new Date(page.created_at).toLocaleDateString("en-IN", {
                                                      day: "2-digit",
                                                      month: "short",
                                                      year: "numeric",
                                                  })
                                                : "—"}
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            <button
                                                onClick={() => openEdit(page)}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                                                    expandedRow === page.id
                                                        ? "bg-orange-500 text-white border-orange-500"
                                                        : "bg-white text-gray-700 border-gray-200 hover:border-orange-400 hover:text-orange-600"
                                                }`}
                                            >
                                                <Edit2 size={12} />
                                                {expandedRow === page.id ? "Close" : "Edit"}
                                                {expandedRow === page.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                            </button>
                                        </td>
                                    </tr>

                                    {/* Inline expanded edit row */}
                                    {expandedRow === page.id && (
                                        <tr key={`edit-${page.id}`} className="bg-orange-50/30">
                                            <td colSpan={6} className="px-5 pb-5 pt-2">
                                                <div className="bg-white border border-orange-200 rounded-xl p-5 shadow-sm">
                                                    <div className="flex items-center justify-between mb-4">
                                                        <h3 className="text-sm font-bold text-gray-900">
                                                            Edit SEO — <span className="text-orange-500">{page.page_title}</span>
                                                        </h3>
                                                    </div>
                                                    <SeoForm form={editForm} isEdit={true} />
                                                    <div className="flex justify-end gap-2 mt-5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setExpandedRow(null)}
                                                            className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleSave(page)}
                                                            disabled={editForm.processing}
                                                            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#FF5500] text-white text-sm font-semibold hover:bg-orange-600 disabled:opacity-60 transition-colors"
                                                        >
                                                            <Save size={14} />
                                                            {editForm.processing ? "Saving…" : "Save Changes"}
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Page Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h2 className="text-base font-bold text-gray-900">Add New SEO Page</h2>
                            <button
                                onClick={() => { setShowAddModal(false); addForm.reset(); }}
                                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div className="px-6 py-5">
                            <SeoForm form={addForm} isEdit={false} />
                        </div>
                        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
                            <button
                                onClick={() => { setShowAddModal(false); addForm.reset(); }}
                                className="px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAdd}
                                disabled={addForm.processing}
                                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#FF5500] text-white text-sm font-semibold hover:bg-orange-600 disabled:opacity-60 transition-colors"
                            >
                                <Plus size={14} />
                                {addForm.processing ? "Adding…" : "Add Page"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
