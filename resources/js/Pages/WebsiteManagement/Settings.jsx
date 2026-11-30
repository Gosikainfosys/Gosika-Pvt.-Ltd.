import { useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Modal from '@/Components/Modal';
import {
    Image as ImageIcon,
    AlertTriangle,
    Search,
    Bot,
    MousePointerClick,
    Save,
    Upload,
    CheckCircle2,
    AlertCircle,
    Trash2,
    FolderOpen,
} from 'lucide-react';

const IMAGE_SLOTS = [
    {
        key: 'logo',
        label: 'Header Logo',
        hint: 'Displayed in the public website top navigation bar.',
        pathField: 'logo_path',
        urlField: 'logo_url',
        fileField: 'logo_file',
        removeField: 'remove_logo',
        darkPreview: false,
    },
    {
        key: 'footer_logo',
        label: 'Footer Logo (Light / Dark)',
        hint: 'Displayed on the dark navy public website footer.',
        pathField: 'footer_logo_path',
        urlField: 'footer_logo_url',
        fileField: 'footer_logo_file',
        removeField: 'remove_footer_logo',
        darkPreview: true,
    },
    {
        key: 'favicon',
        label: 'Browser Favicon',
        hint: 'Small icon shown in browser tabs (PNG, SVG, or ICO).',
        pathField: 'favicon_path',
        urlField: 'favicon_url',
        fileField: 'favicon_file',
        removeField: 'remove_favicon',
        darkPreview: false,
    },
    {
        key: 'hero_background',
        label: 'Hero Background Image',
        hint: 'Full-width banner background on the homepage hero section.',
        pathField: 'hero_background_path',
        urlField: 'hero_background_url',
        fileField: 'hero_background_file',
        removeField: 'remove_hero_background',
        darkPreview: false,
        widePreview: true,
    },
    {
        key: 'hero_mascot',
        label: 'Hero Mascot / Character Image',
        hint: 'Optional foreground mascot on the right side of the hero (leave empty if included in background).',
        pathField: 'hero_mascot_path',
        urlField: 'hero_mascot_url',
        fileField: 'hero_mascot_file',
        removeField: 'remove_hero_mascot',
        darkPreview: false,
    },
    {
        key: 'default_og_image',
        label: 'Default Social / OG Share Image',
        hint: 'Fallback preview image when pages are shared on social media.',
        pathField: 'default_og_image_path',
        urlField: 'default_og_image_url',
        fileField: 'default_og_image_file',
        removeField: 'remove_default_og_image',
        darkPreview: false,
        widePreview: true,
    },
];

export default function Settings({ settings = {}, mediaImages = [] }) {
    const { flash } = usePage().props;

    const [previews, setPreviews] = useState(() =>
        Object.fromEntries(IMAGE_SLOTS.map((s) => [s.key, settings[s.urlField] || null]))
    );
    const [pickerSlot, setPickerSlot] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        company_name: settings.company_name || 'Gosika Infosys Pvt. Ltd.',
        header_cta_text: settings.header_cta_text || 'Get a Quote',
        header_cta_url: settings.header_cta_url || '/contact?type=quote',
        default_seo_title: settings.default_seo_title || '',
        default_seo_description: settings.default_seo_description || '',
        robots_txt_custom: settings.robots_txt_custom || '',
        maintenance_mode: Boolean(settings.maintenance_mode),
        logo_file: null,
        footer_logo_file: null,
        favicon_file: null,
        hero_background_file: null,
        hero_mascot_file: null,
        default_og_image_file: null,
        logo_path: settings.logo_path || '',
        footer_logo_path: settings.footer_logo_path || '',
        favicon_path: settings.favicon_path || '',
        hero_background_path: settings.hero_background_path || '',
        hero_mascot_path: settings.hero_mascot_path || '',
        default_og_image_path: settings.default_og_image_path || '',
        remove_logo: false,
        remove_footer_logo: false,
        remove_favicon: false,
        remove_hero_background: false,
        remove_hero_mascot: false,
        remove_default_og_image: false,
    });

    const handleFileChange = (slot, e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setData((prev) => ({
            ...prev,
            [slot.fileField]: file,
            [slot.removeField]: false,
        }));
        setPreviews((prev) => ({ ...prev, [slot.key]: URL.createObjectURL(file) }));
    };

    const handleRemoveImage = (slot) => {
        setData((prev) => ({
            ...prev,
            [slot.fileField]: null,
            [slot.pathField]: '',
            [slot.removeField]: true,
        }));
        setPreviews((prev) => ({ ...prev, [slot.key]: null }));
    };

    const handlePickFromMedia = (media) => {
        if (!pickerSlot) return;
        setData((prev) => ({
            ...prev,
            [pickerSlot.fileField]: null,
            [pickerSlot.pathField]: media.file_path,
            [pickerSlot.removeField]: false,
        }));
        setPreviews((prev) => ({ ...prev, [pickerSlot.key]: `/storage/${media.file_path}` }));
        setPickerSlot(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/website-management/settings', {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout>
            <Head title="Website Settings — Website Management" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-xl font-bold text-[#202124]">Website Settings</h1>
                    <p className="text-xs text-gray-500 mt-1">
                        Manage all website images, branding logos, hero visuals, header CTA, default SEO metadata, robots.txt, and maintenance mode.
                    </p>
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

                {data.maintenance_mode && (
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                            Maintenance Mode is currently enabled. Public visitors will see a maintenance notice when saved.
                        </span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Website Images & Branding */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <ImageIcon className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Website Images & Branding</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {IMAGE_SLOTS.map((slot) => {
                                const preview = previews[slot.key];
                                return (
                                    <div key={slot.key} className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F7F8FA]/50 space-y-3">
                                        <div>
                                            <label className="block text-xs font-semibold text-[#202124]">{slot.label}</label>
                                            <p className="text-[11px] text-gray-500 mt-0.5">{slot.hint}</p>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div
                                                className={`${
                                                    slot.widePreview ? 'w-36 h-20' : 'w-24 h-16'
                                                } rounded-lg border border-dashed border-gray-300 ${
                                                    slot.darkPreview ? 'bg-[#0F2347]' : 'bg-white'
                                                } flex items-center justify-center overflow-hidden shrink-0`}
                                            >
                                                {preview ? (
                                                    <img
                                                        src={preview}
                                                        alt={slot.label}
                                                        className={`w-full h-full ${slot.widePreview ? 'object-cover' : 'object-contain p-1'}`}
                                                    />
                                                ) : (
                                                    <span className={`text-[11px] ${slot.darkPreview ? 'text-gray-300' : 'text-gray-400'}`}>
                                                        Not set
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 cursor-pointer">
                                                    <Upload className="w-3.5 h-3.5" />
                                                    Upload
                                                    <input
                                                        type="file"
                                                        accept="image/*,.ico"
                                                        className="hidden"
                                                        onChange={(e) => handleFileChange(slot, e)}
                                                    />
                                                </label>

                                                {mediaImages.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setPickerSlot(slot)}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs font-medium text-gray-700"
                                                    >
                                                        <FolderOpen className="w-3.5 h-3.5 text-[#FF5500]" />
                                                        Media Library
                                                    </button>
                                                )}

                                                {preview && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(slot)}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-xs font-medium text-red-600"
                                                        title="Remove image"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        {errors[slot.fileField] && (
                                            <p className="text-xs text-red-600">{errors[slot.fileField]}</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Header CTA */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <MousePointerClick className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Header Call-to-Action Button</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Button Text</label>
                                <input
                                    type="text"
                                    value={data.header_cta_text}
                                    onChange={(e) => setData('header_cta_text', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Button URL</label>
                                <input
                                    type="text"
                                    value={data.header_cta_url}
                                    onChange={(e) => setData('header_cta_url', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Default SEO */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <Search className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Default SEO Fallback</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Default SEO Title</label>
                                <input
                                    type="text"
                                    value={data.default_seo_title}
                                    onChange={(e) => setData('default_seo_title', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Default Meta Description</label>
                                <textarea
                                    rows={3}
                                    value={data.default_seo_description}
                                    onChange={(e) => setData('default_seo_description', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* robots.txt & Maintenance */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                            <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                                <Bot className="w-4 h-4 text-[#FF5500]" />
                                <h2 className="text-sm font-semibold text-[#202124]">Custom robots.txt Rules</h2>
                            </div>
                            <textarea
                                rows={5}
                                value={data.robots_txt_custom}
                                onChange={(e) => setData('robots_txt_custom', e.target.value)}
                                placeholder={"User-agent: *\nAllow: /"}
                                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                            />
                        </div>

                        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                            <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                                <AlertTriangle className="w-4 h-4 text-[#FF5500]" />
                                <h2 className="text-sm font-semibold text-[#202124]">Maintenance Mode</h2>
                            </div>
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.maintenance_mode}
                                    onChange={(e) => setData('maintenance_mode', e.target.checked)}
                                    className="mt-0.5 rounded border-gray-300 text-[#FF5500] focus:ring-[#FF5500]"
                                />
                                <div>
                                    <span className="block text-xs font-semibold text-[#202124]">
                                        Enable Maintenance Mode
                                    </span>
                                    <span className="block text-xs text-gray-500 mt-0.5">
                                        Temporarily restrict public website access while performing updates. OMS admin dashboard remains accessible.
                                    </span>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                            <Save className="w-4 h-4" />
                            {processing ? 'Saving...' : 'Save Website Settings'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Media Library Picker Modal */}
            <Modal
                isOpen={Boolean(pickerSlot)}
                onClose={() => setPickerSlot(null)}
                title={`Select Image for ${pickerSlot?.label || ''}`}
                maxWidth="max-w-3xl"
            >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto p-1">
                    {mediaImages.map((m) => (
                        <button
                            key={m.id}
                            type="button"
                            onClick={() => handlePickFromMedia(m)}
                            className="group text-left rounded-xl border border-gray-200 hover:border-[#FF5500] overflow-hidden bg-white transition"
                        >
                            <div className="aspect-video bg-gray-100 overflow-hidden">
                                <img
                                    src={`/storage/${m.file_path}`}
                                    alt={m.title || m.file_name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition"
                                />
                            </div>
                            <div className="p-2">
                                <p className="text-[11px] font-semibold text-gray-800 truncate">{m.title || m.file_name}</p>
                                <p className="text-[10px] text-gray-400">{m.folder}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </Modal>
        </AdminLayout>
    );
}
