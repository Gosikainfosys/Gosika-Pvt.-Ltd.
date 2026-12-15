import React, { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import PublicIcon from '@/Components/PublicIcon';
import {
    ArrowRight,
    PlayCircle,
    Star,
    ChevronLeft,
    ChevronRight,
    Calendar,
    Send,
    Mail,
} from 'lucide-react';

export default function Home({ sections = {}, services = [], testimonials = [], blogs = [] }) {
    const { site } = usePage().props;
    const hero = sections.hero;
    const heroBgUrl = hero?.background_image_url || site?.hero_background_url || null;
    const heroMascotUrl = hero?.mascot_image_url || site?.hero_mascot_url || null;
    const servicesHeader = sections.services_header;
    const howWeWork = sections.how_we_work;
    const testimonialsHeader = sections.testimonials_header;
    const blogsHeader = sections.blogs_header;
    const connectWithUs = sections.connect_with_us;

    const [lang, setLang] = useState('ne');
    const [testimonialIdx, setTestimonialIdx] = useState(0);

    const newsletterForm = useForm({
        email: '',
        source_page: '/',
        website_url_hp: '',
    });

    const handleSubscribe = (e) => {
        e.preventDefault();
        newsletterForm.post('/newsletter/subscribe', {
            preserveScroll: true,
            onSuccess: () => newsletterForm.reset('email'),
        });
    };

    const steps = howWeWork?.content_json?.steps || [];
    const visibleTestimonials = testimonials.length > 0 ? testimonials : [];

    return (
        <PublicLayout>
            {/* 1. HERO SECTION */}
            {(!hero || hero.is_visible) && (
                <section className="relative overflow-hidden bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED]">
                    {heroBgUrl && (
                        <>
                            <img
                                src={heroBgUrl}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover object-[65%_center] sm:object-right opacity-30 sm:opacity-50 lg:opacity-100 pointer-events-none"
                            />
                            <div className="absolute inset-0 bg-white/75 sm:bg-white/60 lg:bg-gradient-to-r lg:from-white/50 lg:via-transparent lg:to-transparent pointer-events-none" />
                        </>
                    )}

                    {/* Decorative Corner Accents (shown when no custom hero background is set) */}
                    {!heroBgUrl && (
                        <>
                            <div className="hidden lg:block absolute top-0 right-0 w-24 h-44 bg-gradient-to-b from-[#FF8A00] to-[#FF5500] rounded-bl-full opacity-90 pointer-events-none" />
                            <div className="hidden lg:block absolute bottom-0 right-0 w-44 h-20 bg-gradient-to-r from-[#FF5500] to-[#0F2347] rounded-tl-full opacity-90 pointer-events-none" />
                        </>
                    )}

                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                            {/* Left Text Column */}
                            <div className="lg:col-span-7 space-y-5">
                                <div className="flex flex-wrap items-center gap-3">
                                    {hero?.badge_text && (
                                        <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#0F2347] shadow-2xs">
                                            {hero.badge_text}
                                        </span>
                                    )}
                                    <div className="inline-flex rounded-full bg-white border border-slate-200 p-0.5 text-[11px] font-bold">
                                        <button
                                            type="button"
                                            onClick={() => setLang('ne')}
                                            className={`px-2.5 py-1 rounded-full transition ${lang === 'ne' ? 'bg-[#0F2347] text-white' : 'text-slate-600'}`}
                                        >
                                            नेपाली
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setLang('en')}
                                            className={`px-2.5 py-1 rounded-full transition ${lang === 'en' ? 'bg-[#0F2347] text-white' : 'text-slate-600'}`}
                                        >
                                            EN
                                        </button>
                                    </div>
                                </div>

                                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#0F2347] leading-[1.18]">
                                    {lang === 'ne' && hero?.title_ne ? hero.title_ne : (hero?.title || 'Grow Your Business Further With Digital Solutions')}
                                </h1>

                                <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                                    {lang === 'ne' && hero?.description ? hero.description : (hero?.subtitle || hero?.description)}
                                </p>

                                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                                    {hero?.primary_cta_text && (
                                        <Link
                                            href={hero.primary_cta_url || '/services'}
                                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-sm font-bold shadow-md hover:shadow-lg hover:scale-[1.01] transition"
                                        >
                                            <span>{hero.primary_cta_text}</span>
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    )}
                                    {hero?.secondary_cta_text && (
                                        <Link
                                            href={hero.secondary_cta_url || '/about'}
                                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-slate-300 text-[#0F2347] text-sm font-bold hover:border-[#FF5500] hover:text-[#FF5500] transition shadow-2xs"
                                        >
                                            <PlayCircle className="h-4 w-4 text-[#0F2347]" />
                                            <span>{hero.secondary_cta_text}</span>
                                        </Link>
                                    )}
                                </div>
                            </div>

                            {/* Right Mascot Column */}
                            {(heroMascotUrl || !heroBgUrl) && (
                                <div className="lg:col-span-5 flex justify-center lg:justify-end">
                                    <div className="relative">
                                        <div className="absolute -inset-4 bg-gradient-to-tr from-[#EFF6FF] to-[#FFF0E8] rounded-full blur-2xl opacity-80" />
                                        <img
                                            src={heroMascotUrl || '/images/gosika-mascot.svg'}
                                            alt="Gosika Infosys Mascot"
                                            className="relative w-64 sm:w-72 lg:w-80 h-auto object-contain drop-shadow-xl"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* 2. SERVICES SECTION */}
            {(!servicesHeader || servicesHeader.is_visible) && services.length > 0 && (
                <section className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-2xl mx-auto mb-10">
                            <div className="flex items-center justify-center gap-3 mb-2">
                                <span className="h-0.5 w-8 bg-[#FF8A00] rounded-full" />
                                <span className="text-xs font-bold text-[#0F2347] uppercase tracking-wider">
                                    {servicesHeader?.badge_text || 'Our Services'}
                                </span>
                                <span className="h-0.5 w-8 bg-[#FF8A00] rounded-full" />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#0F2347]">
                                {servicesHeader?.title || 'Comprehensive IT Solutions for Your Business'}
                            </h2>
                            {servicesHeader?.description && (
                                <p className="text-sm text-slate-500 mt-2">{servicesHeader.description}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                            {services.slice(0, 6).map((service) => (
                                <Link
                                    key={service.id}
                                    href={`/services/${service.slug}`}
                                    className="group bg-white rounded-2xl border border-slate-100 p-5 text-center shadow-sm hover:shadow-md hover:border-[#FFD6C0] transition flex flex-col items-center justify-center gap-3"
                                >
                                    <div
                                        className="h-14 w-14 rounded-2xl flex items-center justify-center transition group-hover:scale-105"
                                        style={{ backgroundColor: service.icon_bg || '#FFF0E8' }}
                                    >
                                        <PublicIcon
                                            icon={service.icon}
                                            iconUrl={service.icon_url}
                                            className="h-7 w-7"
                                            color={service.icon_color || '#FF5500'}
                                        />
                                    </div>
                                    <h3 className="text-xs sm:text-sm font-bold text-[#0F2347] group-hover:text-[#FF5500] transition leading-snug">
                                        {service.title}
                                    </h3>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 3. HOW WE WORK SECTION */}
            {(!howWeWork || howWeWork.is_visible) && (
                <section className="py-12 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="rounded-3xl bg-gradient-to-r from-[#FFF9F2] via-[#F8FAFC] to-[#ECFDF5]/60 border border-slate-100 p-8 sm:p-10 lg:p-12 shadow-xs">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                <div className="lg:col-span-4 space-y-4">
                                    <div className="flex items-center gap-2">
                                        <span className="h-0.5 w-6 bg-[#FF8A00]" />
                                        <span className="text-xs font-bold text-[#0F2347] uppercase tracking-wider">
                                            {howWeWork?.badge_text || 'How We Work'}
                                        </span>
                                    </div>
                                    <h2 className="text-2xl sm:text-3xl font-black text-[#0F2347] leading-tight">
                                        {howWeWork?.title || 'Enjoy seamless service with our easy steps!'}
                                    </h2>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        {howWeWork?.description}
                                    </p>
                                    {howWeWork?.primary_cta_text && (
                                        <Link
                                            href={howWeWork.primary_cta_url || '/contact?type=start_project'}
                                            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-xs font-bold shadow-sm hover:shadow-md transition"
                                        >
                                            <span>{howWeWork.primary_cta_text}</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    )}
                                </div>

                                <div className="lg:col-span-8">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative">
                                        {steps.map((step, idx) => (
                                            <div key={idx} className="text-center flex flex-col items-center">
                                                <div className="h-16 w-16 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-4">
                                                    <PublicIcon icon={step.icon} className="h-7 w-7 text-[#0F2347]" />
                                                </div>
                                                <h3 className="text-sm font-extrabold text-[#0F2347] mb-1">
                                                    {step.step_number ? `${step.step_number}. ` : ''}{step.title}
                                                </h3>
                                                <p className="text-xs text-slate-500 max-w-[180px]">{step.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* 4. TESTIMONIALS SECTION */}
            {(!testimonialsHeader || testimonialsHeader.is_visible) && visibleTestimonials.length > 0 && (
                <section className="py-16 bg-slate-50/60">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-2xl mx-auto mb-10">
                            <div className="flex items-center justify-center gap-3 mb-2">
                                <span className="h-0.5 w-8 bg-[#FF8A00] rounded-full" />
                                <span className="text-xs font-bold text-[#0F2347] uppercase tracking-wider">
                                    {testimonialsHeader?.badge_text || 'What Our Clients Say'}
                                </span>
                                <span className="h-0.5 w-8 bg-[#FF8A00] rounded-full" />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#0F2347]">
                                {testimonialsHeader?.title || 'Trusted by Businesses Across Nepal'}
                            </h2>
                        </div>

                        <div className="relative">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {visibleTestimonials.slice(testimonialIdx, testimonialIdx + 3).map((item) => (
                                    <div key={item.id} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between">
                                        <div>
                                            <span className="text-3xl font-serif font-black text-[#FF8A00] leading-none block mb-2">“</span>
                                            <p className="text-sm text-slate-600 leading-relaxed mb-6">
                                                {item.content}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                                            <div className="flex items-center gap-3 min-w-0">
                                                {item.client_photo_url ? (
                                                    <img src={item.client_photo_url} alt={item.client_name} className="h-10 w-10 rounded-full object-cover shrink-0" />
                                                ) : (
                                                    <div className="h-10 w-10 rounded-full bg-[#EFF6FF] text-[#0F2347] font-bold flex items-center justify-center shrink-0 text-sm">
                                                        {item.client_name?.charAt(0)}
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-[#0F2347] truncate">{item.client_name}</p>
                                                    <p className="text-[11px] text-slate-500 truncate">
                                                        {[item.designation, item.company].filter(Boolean).join(', ')}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-0.5 shrink-0">
                                                {Array.from({ length: item.rating || 5 }).map((_, i) => (
                                                    <Star key={i} className="h-3.5 w-3.5 fill-[#FF8A00] text-[#FF8A00]" />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {visibleTestimonials.length > 3 && (
                                <div className="flex justify-center gap-2 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setTestimonialIdx((prev) => Math.max(0, prev - 1))}
                                        className="p-2 rounded-full bg-white border border-slate-200 hover:border-[#FF5500] text-slate-600"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTestimonialIdx((prev) => (prev + 3 < visibleTestimonials.length ? prev + 1 : 0))}
                                        className="p-2 rounded-full bg-white border border-slate-200 hover:border-[#FF5500] text-slate-600"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* 5. LATEST & POPULAR BLOGS */}
            {(!blogsHeader || blogsHeader.is_visible) && blogs.length > 0 && (
                <section className="py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-2xl mx-auto mb-10">
                            <div className="flex items-center justify-center gap-3 mb-2">
                                <span className="h-0.5 w-8 bg-[#FF8A00] rounded-full" />
                                <span className="text-xs font-bold text-[#0F2347] uppercase tracking-wider">
                                    {blogsHeader?.badge_text || 'Our Latest & Popular Blogs'}
                                </span>
                                <span className="h-0.5 w-8 bg-[#FF8A00] rounded-full" />
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-black text-[#0F2347]">
                                {blogsHeader?.title || 'Insights, Tips & Updates'}
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {blogs.map((post) => (
                                <article key={post.id} className="group bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
                                    <div className="h-44 bg-gradient-to-br from-[#EFF6FF] to-[#FFF0E8] overflow-hidden">
                                        {post.featured_image_url ? (
                                            <img src={post.featured_image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[#0F2347]/20 font-black text-2xl">
                                                GOSIKA BLOG
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFF6FF] text-[#0F2347] text-[11px] font-semibold mb-3">
                                                <Calendar className="h-3 w-3 text-[#2563EB]" />
                                                <span>
                                                    {post.published_at
                                                        ? new Date(post.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                                        : 'Recent'}
                                                </span>
                                            </div>
                                            <h3 className="text-base font-bold text-[#0F2347] group-hover:text-[#FF5500] transition mb-2 line-clamp-2">
                                                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                                            </h3>
                                            {post.excerpt && (
                                                <p className="text-xs text-slate-500 line-clamp-2 mb-4">{post.excerpt}</p>
                                            )}
                                        </div>
                                        <Link
                                            href={`/blog/${post.slug}`}
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5500] hover:gap-2.5 transition-all"
                                        >
                                            <span>Read More</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 6. CONNECT WITH US / NEWSLETTER BANNER */}
            {(!connectWithUs || connectWithUs.is_visible) && (
                <section className="py-12 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="rounded-3xl bg-gradient-to-r from-[#0B1E3D] via-[#132E5C] to-[#0F2347] p-8 sm:p-10 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-4 text-center lg:text-left">
                                <div className="hidden sm:flex h-14 w-14 rounded-2xl bg-gradient-to-br from-[#FF5500] to-[#FF8A00] items-center justify-center shrink-0 shadow-md">
                                    <Send className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl sm:text-2xl font-black text-white">
                                        {connectWithUs?.title || 'Connect with Us'}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                                        {connectWithUs?.description || "Have a project in mind? Let's discuss how we can help you."}
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={handleSubscribe} className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white p-1.5 rounded-2xl sm:rounded-full shadow-inner min-w-0 lg:min-w-[420px]">
                                <input type="text" name="website_url_hp" value={newsletterForm.data.website_url_hp} onChange={(e) => newsletterForm.setData('website_url_hp', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />
                                <div className="flex items-center gap-2 px-3 flex-1">
                                    <Mail className="h-4 w-4 text-[#FF5500] shrink-0" />
                                    <input
                                        type="email"
                                        required
                                        placeholder="Enter your email address"
                                        value={newsletterForm.data.email}
                                        onChange={(e) => newsletterForm.setData('email', e.target.value)}
                                        className="w-full py-2 text-xs sm:text-sm text-[#0F2347] focus:outline-hidden bg-transparent"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={newsletterForm.processing}
                                    className="px-6 py-2.5 rounded-xl sm:rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-xs font-bold hover:shadow-md transition shrink-0 disabled:opacity-60"
                                >
                                    {newsletterForm.processing ? 'Subscribing...' : (connectWithUs?.primary_cta_text || 'Subscribe')}
                                </button>
                            </form>
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
