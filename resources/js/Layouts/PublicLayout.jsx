import React, { useEffect, useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Phone,
    ArrowRight,
    Menu,
    X,
    MapPin,
    Mail,
    CheckCircle2,
    AlertCircle,
    MessageSquarePlus,
} from 'lucide-react';

const Facebook = ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 9H16l.5-3h-3V4.5c0-.9.3-1.5 1.5-1.5H16.5V.3C16 .2 14.8 0 13.5 0 10.6 0 8.5 1.8 8.5 5v2H6v3h2.5v9h5V9z" />
    </svg>
);
const Linkedin = ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
);
const Youtube = ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
    </svg>
);
const Twitter = ({ className = 'h-4 w-4' }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

export default function PublicLayout({ children }) {
    const { site, navItems = [], footerServices = [], seo = {}, flash } = usePage().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [quickEnquiryOpen, setQuickEnquiryOpen] = useState(false);
    const [projectInquiryVisible, setProjectInquiryVisible] = useState(false);
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';

    useEffect(() => {
        const inquirySection = document.getElementById('project-inquiry');
        if (!inquirySection) return undefined;

        const observer = new IntersectionObserver(([entry]) => {
            setProjectInquiryVisible(entry.isIntersecting);
        }, { threshold: 0.1 });
        observer.observe(inquirySection);

        return () => observer.disconnect();
    }, []);

    const quickForm = useForm({
        name: '',
        email: '',
        phone: '',
        interested_service: '',
        message: '',
        form_type: 'quick_enquiry',
        source_page: currentPath,
        website_url_hp: '',
    });
    const publicNavItems = navItems.some((item) => item.url === '/training')
        ? navItems
        : [...navItems, { id: 'public-training', url: '/training', label: 'Training' }];

    const submitQuickEnquiry = (e) => {
        e.preventDefault();
        quickForm.post('/enquiry', {
            preserveScroll: true,
            onSuccess: () => {
                quickForm.reset('name', 'email', 'phone', 'interested_service', 'message');
                setQuickEnquiryOpen(false);
            },
        });
    };

    const social = site?.social_links || {};

    return (
        <div className="min-h-screen flex flex-col bg-white text-[#0F2347] font-sans">
            <Head title={seo?.title || site?.company_name || 'Gosika Infosys Pvt. Ltd.'}>
                {seo?.description && <meta name="description" content={seo.description} />}
                {seo?.keywords && <meta name="keywords" content={seo.keywords} />}
                {seo?.canonical_url && <link rel="canonical" href={seo.canonical_url} />}
                {seo?.og_title && <meta property="og:title" content={seo.og_title} />}
                {seo?.og_description && <meta property="og:description" content={seo.og_description} />}
                {seo?.og_image && <meta property="og:image" content={seo.og_image} />}
                <meta property="og:type" content={currentPath.startsWith('/blog/') ? 'article' : 'website'} />
                <meta property="og:url" content={seo?.canonical_url || ''} />
                <meta property="og:site_name" content="GOSIKA INFOSYS PVT. LTD." />
                {seo?.og_image && <meta name="twitter:card" content="summary_large_image" />}
                {seo?.og_title && <meta name="twitter:title" content={seo.og_title} />}
                {seo?.og_description && <meta name="twitter:description" content={seo.og_description} />}
                {seo?.og_image && <meta name="twitter:image" content={seo.og_image} />}
                <meta name="robots" content={seo?.robots_index === false ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'} />
                {seo?.structured_data && (
                    <script type="application/ld+json">
                        {JSON.stringify(seo.structured_data)}
                    </script>
                )}
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@graph': [
                            {
                                '@type': 'Organization',
                                '@id': 'https://gosikainfosys.com.np/#organization',
                                name: site?.company_name || 'GOSIKA INFOSYS PVT. LTD.',
                                url: site?.website_url || 'https://gosikainfosys.com.np/',
                                logo: site?.logo_url ? { '@type': 'ImageObject', url: site.logo_url } : undefined,
                                description: site?.footer_description || site?.tagline,
                                telephone: site?.phone || undefined,
                                email: site?.email || undefined,
                                address: site?.address ? {
                                    '@type': 'PostalAddress',
                                    addressCountry: 'NP',
                                    streetAddress: site.address,
                                } : undefined,
                                sameAs: site?.social_links ? Object.values(site.social_links).filter((value) => value && value !== 'https://facebook.com' && value !== 'https://linkedin.com' && value !== 'https://youtube.com' && value !== 'https://x.com') : undefined,
                            },
                            {
                                '@type': 'WebSite',
                                '@id': 'https://gosikainfosys.com.np/#website',
                                url: site?.website_url || 'https://gosikainfosys.com.np/',
                                name: site?.company_name || 'GOSIKA INFOSYS PVT. LTD.',
                                publisher: { '@id': 'https://gosikainfosys.com.np/#organization' },
                            },
                        ],
                    })}
                </script>
            </Head>

            {/* Top Navbar */}
            <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-2xs">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 shrink-0">
                        {site?.logo_url ? (
                            <img
                                src={site.logo_url}
                                alt={site?.company_name || 'GOSIKA INFOSYS PVT. LTD.'}
                                width="95"
                                height="40"
                                className="h-10 w-[95px] object-contain"
                            />
                        ) : (
                            <div className="flex items-center gap-2.5">
                                <img src="/gosika-icon.svg" alt="Gosika" className="h-9 w-9" />
                                <div className="leading-tight">
                                    <span className="block text-base font-black tracking-tight text-[#0F2347]">
                                        GOSIKA
                                    </span>
                                    <span className="block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                                        INFOSYS PVT. LTD.
                                    </span>
                                </div>
                            </div>
                        )}
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden xl:flex items-center gap-6">
                        {publicNavItems.map((item) => {
                            const isActive = item.url === '/' ? currentPath === '/' : currentPath.startsWith(item.url);
                            return (
                                <Link
                                    key={item.id}
                                    href={item.url}
                                    target={item.open_in_new_tab ? '_blank' : undefined}
                                    className={`text-sm font-semibold transition relative py-1 ${
                                        isActive
                                            ? 'text-[#FF5500] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#FF5500] after:rounded-full'
                                            : 'text-[#0F2347] hover:text-[#FF5500]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Desktop Right CTAs */}
                    <div className="hidden xl:flex items-center gap-3 shrink-0">
                        {site?.phone && (
                            <a
                                href={`tel:${site.phone}`}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF9500] text-white text-xs font-bold shadow-sm hover:shadow-md transition"
                            >
                                <Phone className="h-3.5 w-3.5" />
                                <span>{site.phone}</span>
                            </a>
                        )}
                        <Link
                            href={site?.header_cta_url || '/contact?type=get_quote'}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0F2347] hover:bg-[#193566] text-white text-xs font-bold shadow-sm transition"
                        >
                            <span>{site?.header_cta_text || 'Get a Quote'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="xl:hidden p-2 rounded-lg text-[#0F2347] hover:bg-slate-100"
                        aria-label="Toggle Menu"
                    >
                        {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>

                {/* Mobile Navigation Drawer */}
                {mobileMenuOpen && (
                    <div className="xl:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-2 shadow-lg">
                        {publicNavItems.map((item) => (
                            <Link
                                key={item.id}
                                href={item.url}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`block px-3 py-2 rounded-lg text-sm font-semibold ${
                                    (item.url === '/' ? currentPath === '/' : currentPath.startsWith(item.url))
                                        ? 'bg-[#FFF0E8] text-[#FF5500]'
                                        : 'text-[#0F2347] hover:bg-slate-50'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                        <div className="pt-3 flex flex-col gap-2 border-t border-slate-100">
                            {site?.phone && (
                                <a
                                    href={`tel:${site.phone}`}
                                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF9500] text-white text-xs font-bold"
                                >
                                    <Phone className="h-3.5 w-3.5" />
                                    <span>{site.phone}</span>
                                </a>
                            )}
                            <Link
                                href={site?.header_cta_url || '/contact?type=get_quote'}
                                onClick={() => setMobileMenuOpen(false)}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0F2347] text-white text-xs font-bold"
                            >
                                <span>{site?.header_cta_text || 'Get a Quote'}</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* Flash Alerts */}
            {(flash?.success || flash?.error || flash?.info) && (
                <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
                    {flash?.success && (
                        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            <span>{flash.success}</span>
                        </div>
                    )}
                    {flash?.info && (
                        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-sm font-medium">
                            <AlertCircle className="h-4 w-4 shrink-0 text-blue-600" />
                            <span>{flash.info}</span>
                        </div>
                    )}
                    {flash?.error && (
                        <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
                            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                            <span>{flash.error}</span>
                        </div>
                    )}
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer className="bg-[#0B1E3D] text-slate-300 pt-14 pb-8 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
                        {/* Brand */}
                        <div>
                            <div className="flex items-center gap-2.5 mb-4">
                                <img
                                    src={site?.footer_logo_url || site?.logo_url || '/gosika-icon.svg'}
                                    alt={site?.company_name || 'GOSIKA INFOSYS PVT. LTD.'}
                                    width="36"
                                    height="36"
                                    className="h-9 w-9 object-contain"
                                />
                                <div>
                                    <span className="block text-base font-black text-white tracking-tight">GOSIKA</span>
                                    <span className="block text-[10px] font-bold text-slate-400 tracking-wider uppercase">INFOSYS PVT. LTD.</span>
                                </div>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed mb-5">
                                {site?.footer_description || site?.tagline}
                            </p>
                            <div className="flex items-center gap-2.5">
                                {social.facebook && (
                                    <a href={social.facebook} target="_blank" rel="noreferrer" aria-label="GOSIKA on Facebook (opens in a new tab)" className="h-8 w-8 rounded-full bg-white/10 hover:bg-[#FF5500] text-white flex items-center justify-center transition">
                                        <Facebook className="h-4 w-4" />
                                    </a>
                                )}
                                {social.linkedin && (
                                    <a href={social.linkedin} target="_blank" rel="noreferrer" aria-label="GOSIKA on LinkedIn (opens in a new tab)" className="h-8 w-8 rounded-full bg-white/10 hover:bg-[#FF5500] text-white flex items-center justify-center transition">
                                        <Linkedin className="h-4 w-4" />
                                    </a>
                                )}
                                {social.youtube && (
                                    <a href={social.youtube} target="_blank" rel="noreferrer" aria-label="GOSIKA on YouTube (opens in a new tab)" className="h-8 w-8 rounded-full bg-white/10 hover:bg-[#FF5500] text-white flex items-center justify-center transition">
                                        <Youtube className="h-4 w-4" />
                                    </a>
                                )}
                                {social.twitter && (
                                    <a href={social.twitter} target="_blank" rel="noreferrer" aria-label="GOSIKA on X (opens in a new tab)" className="h-8 w-8 rounded-full bg-white/10 hover:bg-[#FF5500] text-white flex items-center justify-center transition">
                                        <Twitter className="h-4 w-4" />
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h2 className="text-sm font-bold text-white mb-4">Quick Links</h2>
                            <ul className="space-y-2.5 text-xs">
                                <li><Link href="/" className="hover:text-[#FF8547] transition">Home</Link></li>
                                <li><Link href="/about" className="hover:text-[#FF8547] transition">About Us</Link></li>
                                <li><Link href="/services" className="hover:text-[#FF8547] transition">Services</Link></li>
                                <li><Link href="/portfolio" className="hover:text-[#FF8547] transition">Portfolio</Link></li>
                                <li><Link href="/careers" className="hover:text-[#FF8547] transition">Careers</Link></li>
                                <li><Link href="/contact" className="hover:text-[#FF8547] transition">Contact</Link></li>
                            </ul>
                        </div>

                        {/* Our Services */}
                        <div>
                            <h2 className="text-sm font-bold text-white mb-4">Our Services</h2>
                            <ul className="space-y-2.5 text-xs">
                                {footerServices.map((srv) => (
                                    <li key={srv.id}>
                                        <Link href={`/services/${srv.slug}`} className="hover:text-[#FF8547] transition">
                                            {srv.title}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Contact Us */}
                        <div>
                            <h2 className="text-sm font-bold text-white mb-4">Contact Us</h2>
                            <ul className="space-y-3 text-xs">
                                {site?.address && (
                                    <li className="flex items-start gap-2.5">
                                        <MapPin className="h-4 w-4 text-[#FF8547] shrink-0 mt-0.5" />
                                        <span>{site.address}</span>
                                    </li>
                                )}
                                {site?.phone && (
                                    <li className="flex items-center gap-2.5">
                                        <Phone className="h-4 w-4 text-[#FF8547] shrink-0" />
                                        <a href={`tel:${site.phone}`} className="hover:text-white transition">{site.phone}</a>
                                    </li>
                                )}
                                {site?.email && (
                                    <li className="flex items-center gap-2.5">
                                        <Mail className="h-4 w-4 text-[#FF8547] shrink-0" />
                                        <a href={`mailto:${site.email}`} className="hover:text-white transition">{site.email}</a>
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>

                    <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
                        <p>{site?.copyright_text || `© ${new Date().getFullYear()} Gosika Infosys Pvt. Ltd. All rights reserved.`}</p>
                        <div className="flex items-center gap-4">
                            <span>Powered by Innovation | Made in Nepal 🇳🇵</span>
                            <Link href="/login" className="text-slate-500 hover:text-white transition">OMS Login</Link>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating Quick Enquiry Button */}
            <button
                type="button"
                onClick={() => setQuickEnquiryOpen(true)}
                aria-label="Open quick enquiry form"
                className={`fixed bottom-5 right-5 z-40 items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-xs font-bold shadow-lg hover:shadow-xl transition ${projectInquiryVisible ? 'hidden' : 'inline-flex'}`}
            >
                <MessageSquarePlus className="h-4 w-4" />
                <span className="hidden sm:inline">Quick Enquiry</span>
            </button>

            {/* Quick Enquiry Modal */}
            {quickEnquiryOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
                        <button
                            type="button"
                            onClick={() => setQuickEnquiryOpen(false)}
                            aria-label="Close quick enquiry form"
                            className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        <h3 className="text-lg font-extrabold text-[#0F2347] mb-1">Quick Enquiry</h3>
                        <p className="text-xs text-slate-500 mb-4">Send us a quick message and our team will respond promptly.</p>
                        <form onSubmit={submitQuickEnquiry} className="space-y-3">
                            <input type="text" name="website_url_hp" value={quickForm.data.website_url_hp} onChange={(e) => quickForm.setData('website_url_hp', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />
                            <div>
                                <input
                                    type="text"
                                    required
                                    placeholder="Your Name *"
                                    value={quickForm.data.name}
                                    onChange={(e) => quickForm.setData('name', e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#FF5500]"
                                />
                                {quickForm.errors.name && <p className="text-xs text-red-600 mt-1">{quickForm.errors.name}</p>}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input
                                    type="email"
                                    required
                                    placeholder="Email Address *"
                                    value={quickForm.data.email}
                                    onChange={(e) => quickForm.setData('email', e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#FF5500]"
                                />
                                <input
                                    type="text"
                                    placeholder="Phone Number"
                                    value={quickForm.data.phone}
                                    onChange={(e) => quickForm.setData('phone', e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#FF5500]"
                                />
                            </div>
                            <select
                                value={quickForm.data.interested_service}
                                onChange={(e) => quickForm.setData('interested_service', e.target.value)}
                                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#FF5500] bg-white"
                            >
                                <option value="">Select Interested Service (Optional)</option>
                                {footerServices.map((s) => (
                                    <option key={s.id} value={s.title}>{s.title}</option>
                                ))}
                            </select>
                            <div>
                                <textarea
                                    required
                                    rows={3}
                                    placeholder="Tell us briefly about your requirement... *"
                                    value={quickForm.data.message}
                                    onChange={(e) => quickForm.setData('message', e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#FF5500]"
                                />
                                {quickForm.errors.message && <p className="text-xs text-red-600 mt-1">{quickForm.errors.message}</p>}
                            </div>
                            <button
                                type="submit"
                                disabled={quickForm.processing}
                                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-sm font-bold shadow-sm hover:shadow-md transition disabled:opacity-60"
                            >
                                {quickForm.processing ? 'Sending...' : 'Send Quick Enquiry'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
