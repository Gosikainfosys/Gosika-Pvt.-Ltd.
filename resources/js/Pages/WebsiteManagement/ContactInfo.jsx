import { Head, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Building2,
    Phone,
    Mail,
    MapPin,
    Clock,
    Globe,
    Share2,
    FileText,
    Save,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';

export default function ContactInfo({ settings = {} }) {
    const { flash } = usePage().props;
    const social = settings.social_links || {};

    const { data, setData, post, processing, errors } = useForm({
        company_name: settings.company_name || 'Gosika Infosys Pvt. Ltd.',
        tagline: settings.tagline || '',
        website_url: settings.website_url || '',
        phone: settings.phone || '',
        secondary_phone: settings.secondary_phone || '',
        email: settings.email || '',
        support_email: settings.support_email || '',
        address: settings.address || '',
        google_maps_link: settings.google_maps_link || '',
        google_maps_embed: settings.google_maps_embed || '',
        business_hours: settings.business_hours || '',
        footer_description: settings.footer_description || '',
        copyright_text: settings.copyright_text || '',
        social_links: {
            facebook: social.facebook || '',
            linkedin: social.linkedin || '',
            youtube: social.youtube || '',
            twitter: social.twitter || '',
            instagram: social.instagram || '',
        },
        maintenance_mode: Boolean(settings.maintenance_mode),
    });

    const handleSocialChange = (key, value) => {
        setData('social_links', {
            ...data.social_links,
            [key]: value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/website-management/contact-info', {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout>
            <Head title="Contact Information — Website Management" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-[#202124]">Contact & Company Information</h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Centralized company details synchronized across header, footer, and contact pages.
                        </p>
                    </div>
                </div>

                {/* Flash Messages */}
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

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <Building2 className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Company Identity</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                    Company Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.company_name}
                                    onChange={(e) => setData('company_name', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                    required
                                />
                                {errors.company_name && <p className="text-xs text-red-600 mt-1">{errors.company_name}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Tagline</label>
                                <input
                                    type="text"
                                    value={data.tagline}
                                    onChange={(e) => setData('tagline', e.target.value)}
                                    placeholder="Innovating Today, Empowering Tomorrow"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                                {errors.tagline && <p className="text-xs text-red-600 mt-1">{errors.tagline}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Website URL</label>
                                <div className="relative">
                                    <Globe className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        value={data.website_url}
                                        onChange={(e) => setData('website_url', e.target.value)}
                                        placeholder="https://gosika.com.np"
                                        className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                    />
                                </div>
                                {errors.website_url && <p className="text-xs text-red-600 mt-1">{errors.website_url}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Contact Details */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <Phone className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Phone & Email</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Primary Phone</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    placeholder="+977-9800000000"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Secondary Phone</label>
                                <input
                                    type="text"
                                    value={data.secondary_phone}
                                    onChange={(e) => setData('secondary_phone', e.target.value)}
                                    placeholder="+977-021-000000"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                                {errors.secondary_phone && <p className="text-xs text-red-600 mt-1">{errors.secondary_phone}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Primary Email</label>
                                <div className="relative">
                                    <Mail className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        placeholder="info@gosika.com.np"
                                        className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                    />
                                </div>
                                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Support Email</label>
                                <div className="relative">
                                    <Mail className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="email"
                                        value={data.support_email}
                                        onChange={(e) => setData('support_email', e.target.value)}
                                        placeholder="support@gosika.com.np"
                                        className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                    />
                                </div>
                                {errors.support_email && <p className="text-xs text-red-600 mt-1">{errors.support_email}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Address & Location */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <MapPin className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Address, Business Hours & Google Maps</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Office Address</label>
                                <input
                                    type="text"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    placeholder="Gramthan-07, Morang, Nepal"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">
                                    <span className="inline-flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                                        Business Hours
                                    </span>
                                </label>
                                <input
                                    type="text"
                                    value={data.business_hours}
                                    onChange={(e) => setData('business_hours', e.target.value)}
                                    placeholder="Sun - Fri: 9:30 AM - 5:30 PM"
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                                {errors.business_hours && <p className="text-xs text-red-600 mt-1">{errors.business_hours}</p>}
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Google Maps Direct Link</label>
                                <input
                                    type="text"
                                    value={data.google_maps_link}
                                    onChange={(e) => setData('google_maps_link', e.target.value)}
                                    placeholder="https://maps.google.com/?q=..."
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Google Maps Embed URL or Iframe</label>
                                <textarea
                                    rows={3}
                                    value={data.google_maps_embed}
                                    onChange={(e) => setData('google_maps_embed', e.target.value)}
                                    placeholder="https://www.google.com/maps/embed?pb=..."
                                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Social Media */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <Share2 className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Social Media Links</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {['facebook', 'linkedin', 'youtube', 'twitter', 'instagram'].map((network) => (
                                <div key={network}>
                                    <label className="block text-xs font-medium text-gray-700 mb-1.5 capitalize">
                                        {network} URL
                                    </label>
                                    <input
                                        type="url"
                                        value={data.social_links[network] || ''}
                                        onChange={(e) => handleSocialChange(network, e.target.value)}
                                        placeholder={`https://${network}.com/gosikainfosys`}
                                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer Content */}
                    <div className="bg-white rounded-xl border border-[#E5E7EB] p-6">
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#E5E7EB]">
                            <FileText className="w-4 h-4 text-[#FF5500]" />
                            <h2 className="text-sm font-semibold text-[#202124]">Footer Content</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Footer Description</label>
                                <textarea
                                    rows={3}
                                    value={data.footer_description}
                                    onChange={(e) => setData('footer_description', e.target.value)}
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Copyright Text</label>
                                <input
                                    type="text"
                                    value={data.copyright_text}
                                    onChange={(e) => setData('copyright_text', e.target.value)}
                                    placeholder="© 2026 Gosika Infosys Pvt. Ltd. All rights reserved."
                                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] focus:border-[#FF5500] focus:ring-1 focus:ring-[#FF5500] outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5500] hover:bg-[#e04b00] text-white text-xs font-semibold transition-colors disabled:opacity-50"
                        >
                            <Save className="w-4 h-4" />
                            {processing ? 'Saving...' : 'Save Contact Information'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
