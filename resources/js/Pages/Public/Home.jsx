import React, { useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import PublicIcon from '@/Components/PublicIcon';
import {
    ArrowRight,
    CalendarDays,
    Check,
    Code2,
    GraduationCap,
    Headset,
    Mail,
    Phone,
    Send,
    ShieldCheck,
    ShoppingBag,
    Smartphone,
    Store,
    Utensils,
} from 'lucide-react';

const industries = [
    {
        title: 'Restaurants & Hospitality',
        description: 'Bring bookings, orders, stock, and day-to-day operations into a clearer digital workflow.',
        icon: Utensils,
    },
    {
        title: 'Retail & E-commerce',
        description: 'Connect product catalogs, sales, inventory, and customer experiences across channels.',
        icon: ShoppingBag,
    },
    {
        title: 'Education',
        description: 'Support student information, attendance, fees, and communication with connected applications.',
        icon: GraduationCap,
    },
    {
        title: 'Service Businesses',
        description: 'Coordinate customer requests, teams, schedules, and reporting in one tailored system.',
        icon: Headset,
    },
    {
        title: 'Growing Enterprises',
        description: 'Replace disconnected processes with software shaped around the way your organization works.',
        icon: Store,
    },
];

const processSteps = [
    ['01', 'Discovery & consultation', 'We learn about your goals, users, workflows, and constraints.'],
    ['02', 'Planning & UI/UX design', 'We agree on scope and map out a usable, practical experience.'],
    ['03', 'Development & integration', 'We build in focused stages and connect the systems you rely on.'],
    ['04', 'Testing & quality assurance', 'We check key flows, usability, and behavior before release.'],
    ['05', 'Deployment & ongoing support', 'We help launch the solution and plan the next improvements.'],
];

const isExternalUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value);

function SectionHeading({ eyebrow, title, description, align = 'left', light = false }) {
    return (
        <div className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
            <p className={`text-xs font-bold uppercase tracking-[0.18em] ${light ? 'text-[#FF9A63]' : 'text-[#D94B00]'}`}>{eyebrow}</p>
            <h2 className={`mt-3 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight ${light ? 'text-white' : 'text-[#0F2347]'}`}>{title}</h2>
            {description && <p className={`mt-4 text-sm sm:text-base leading-relaxed ${light ? 'text-slate-300' : 'text-slate-600'}`}>{description}</p>}
        </div>
    );
}

export default function Home({ sections = {}, services = [], featuredProjects = [], testimonials = [], blogs = [] }) {
    const { site, flash } = usePage().props;
    const hero = sections.hero;
    const heroBgUrl = hero?.background_image_url || site?.hero_background_url || null;
    const heroMascotUrl = hero?.mascot_image_url || site?.hero_mascot_url || null;
    const servicesHeader = sections.services_header;
    const blogsHeader = sections.blogs_header;
    const [lang, setLang] = useState('ne');
    const newsletterForm = useForm({ email: '', source_page: '/', website_url_hp: '' });
    const serviceForm = useForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        interested_service: '',
        project_budget: '',
        project_timeline: '',
        message: '',
        form_type: 'get_quote',
        source_page: '/',
        website_url_hp: '',
    });

    const submitEnquiry = (event) => {
        event.preventDefault();
        serviceForm.post('/enquiry', {
            preserveScroll: true,
            onSuccess: () => serviceForm.reset(
                'name',
                'company',
                'email',
                'phone',
                'interested_service',
                'project_budget',
                'project_timeline',
                'message',
            ),
        });
    };

    const submitNewsletter = (event) => {
        event.preventDefault();
        newsletterForm.post('/newsletter/subscribe', {
            preserveScroll: true,
            onSuccess: () => newsletterForm.reset('email'),
        });
    };

    const phoneDigits = (site?.phone || '').replace(/\D/g, '');
    const whatsappNumber = phoneDigits && !phoneDigits.startsWith('977') && phoneDigits.length === 10
        ? `977${phoneDigits}`
        : phoneDigits;
    const workSteps = processSteps;

    return (
        <PublicLayout>
            {(!hero || hero.is_visible) && (
                <section className="relative overflow-hidden bg-[#F5F7FA]">
                    {heroBgUrl && (
                        <>
                            <img
                                src={heroBgUrl}
                                alt=""
                                className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right lg:block"
                            />
                            <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[56%] bg-gradient-to-r from-[#F5F7FA] via-[#F5F7FA]/80 to-transparent lg:block" />
                        </>
                    )}
                    <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
                        <div className="relative z-10 lg:col-span-7">
                            <div className="mb-6 flex flex-wrap items-center gap-3">
                                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2347]">
                                    <span className="h-2 w-2 rounded-full bg-[#FF5500]" />
                                    {hero?.badge_text || 'GOSIKA INFOSYS PVT. LTD. · NEPAL'}
                                </span>
                                <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 text-xs font-bold" aria-label="Select language">
                                    <button
                                        type="button"
                                        aria-pressed={lang === 'ne'}
                                        onClick={() => setLang('ne')}
                                        className={`rounded-full px-3 py-1.5 ${lang === 'ne' ? 'bg-[#0F2347] text-white' : 'text-slate-600'}`}
                                    >
                                        नेपाली
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={lang === 'en'}
                                        onClick={() => setLang('en')}
                                        className={`rounded-full px-3 py-1.5 ${lang === 'en' ? 'bg-[#0F2347] text-white' : 'text-slate-600'}`}
                                    >
                                        EN
                                    </button>
                                </div>
                            </div>
                            <h1 className="max-w-3xl text-3xl font-black leading-[1.14] tracking-tight text-[#0F2347] sm:text-4xl lg:text-5xl xl:text-[3.5rem]">
                                {lang === 'ne' && hero?.title_ne
                                    ? hero.title_ne
                                    : (hero?.title || 'Software that moves your business forward.')}
                            </h1>
                            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                                {lang === 'ne'
                                    ? (hero?.description || 'GOSIKA INFOSYS PVT. LTD. ले व्यवसायका आवश्यकता अनुसार सफ्टवेयर, वेब तथा मोबाइल एप र व्यवस्थापन समाधान विकास गर्छ।')
                                    : (hero?.subtitle || hero?.description || 'GOSIKA INFOSYS PVT. LTD. builds custom software, web and mobile applications, and business systems around the way your team works.')}
                            </p>
                            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                                <a
                                    href="#project-inquiry"
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#E94E00] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#C94100] focus:outline-none focus:ring-2 focus:ring-[#E94E00] focus:ring-offset-2"
                                >
                                    Request a Free Consultation <ArrowRight className="h-4 w-4" />
                                </a>
                                <Link
                                    href="/portfolio"
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#0F2347]/20 bg-white px-6 py-3 text-sm font-bold text-[#0F2347] transition hover:border-[#0F2347] focus:outline-none focus:ring-2 focus:ring-[#0F2347] focus:ring-offset-2"
                                >
                                    Explore Our Work
                                </Link>
                            </div>
                            {site?.phone && (
                                <a href={`tel:${site.phone}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0F2347] hover:text-[#D94B00]">
                                    <Phone className="h-4 w-4 text-[#D94B00]" /> Talk to our team: {site.phone}
                                </a>
                            )}
                        </div>
                        {(heroMascotUrl || !heroBgUrl) && (
                            <div className="relative flex min-h-64 items-center justify-center lg:col-span-5 lg:min-h-[25rem]">
                                <div className="absolute right-4 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[#E7EDF5] sm:h-80 sm:w-80" />
                                <div className="absolute right-0 top-1/2 h-52 w-52 -translate-y-1/2 rounded-full border border-[#D6DFEA] sm:h-64 sm:w-64" />
                                <img
                                    src={heroMascotUrl || '/images/gosika-mascot.svg'}
                                    alt="GOSIKA Infosys digital solutions"
                                    fetchPriority="high"
                                    className="relative z-10 max-h-72 w-auto max-w-full object-contain sm:max-h-80 lg:max-h-96 lg:-translate-x-4 lg:translate-y-2"
                                />
                            </div>
                        )}
                    </div>
                </section>
            )}

            <section aria-label="GOSIKA capabilities" className="border-y border-slate-200 bg-white">
                <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-6 sm:px-6 md:grid-cols-4 md:gap-8 lg:px-8">
                    {[
                        ['GOSIKA ERP', 'Business management systems'],
                        ['Custom software', 'Built around your workflows'],
                        ['Web applications', 'Responsive digital products'],
                        ['Mobile applications', 'For customers and teams'],
                    ].map(([label, detail]) => (
                        <div key={label} className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF1E9] text-[#D94B00]">
                                <Check className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#0F2347]">{label}</p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-500">{detail}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {(!servicesHeader || servicesHeader.is_visible) && services.length > 0 && (
                <section className="bg-white py-16 sm:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <SectionHeading
                            eyebrow={servicesHeader?.badge_text || 'What we do'}
                            title={servicesHeader?.title || 'Technology services for real business needs'}
                            description={servicesHeader?.description || 'From a new customer-facing application to connected business operations, we build practical digital solutions with your team.'}
                        />
                        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {services.slice(0, 6).map((service) => (
                                <article key={service.id} className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#F0B08D] hover:shadow-md sm:p-6">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF1E9]">
                                        <PublicIcon
                                            icon={service.icon}
                                            iconUrl={service.icon_url}
                                            className="h-6 w-6"
                                            color={service.icon_color || '#D94B00'}
                                        />
                                    </div>
                                    <h3 className="mt-5 text-lg font-extrabold leading-snug text-[#0F2347]">{service.title}</h3>
                                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{service.short_description}</p>
                                    <Link
                                        href={`/services/${service.slug}`}
                                        className="mt-5 inline-flex min-h-10 items-center gap-2 self-start text-sm font-bold text-[#C94100] hover:text-[#0F2347] focus:outline-none focus:ring-2 focus:ring-[#D94B00] focus:ring-offset-2"
                                    >
                                        Learn more about {service.title} <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className="bg-[#F5F7FA] py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="Where we help"
                        title="Solutions shaped around your industry"
                        description="We start with the people, processes, and day-to-day challenges your software needs to support."
                    />
                    <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {industries.map(({ title, description, icon: Icon }) => (
                            <article key={title} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0F2347] text-white">
                                    <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <h3 className="mt-4 text-base font-extrabold text-[#0F2347]">{title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-white py-16 sm:py-20">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                    <div className="lg:col-span-4">
                        <SectionHeading
                            eyebrow="A practical technology partner"
                            title="Why work with GOSIKA?"
                            description="We focus on technology that serves your business, not technology for its own sake."
                        />
                        <Link href="/about" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#0F2347]/20 px-4 py-2.5 text-sm font-bold text-[#0F2347] hover:border-[#0F2347]">
                            About GOSIKA <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
                        {[
                            [Code2, 'Business-first development', 'We begin with your requirements and workflows, then choose a fitting approach.'],
                            [Smartphone, 'Responsive, modern experiences', 'We build responsive web and mobile applications with technologies suited to the project.'],
                            [ShieldCheck, 'Careful engineering', 'We consider access, data handling, and quality checks throughout delivery.'],
                            [Headset, 'Support beyond launch', 'We can help your team maintain, improve, and get more from the solution.'],
                        ].map(([Icon, title, description]) => (
                            <article key={title} className="rounded-xl border border-slate-200 p-5">
                                <Icon className="h-5 w-5 text-[#D94B00]" aria-hidden="true" />
                                <h3 className="mt-3 text-base font-extrabold text-[#0F2347]">{title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {featuredProjects.length > 0 && (
                <section id="featured-work" className="bg-[#0F2347] py-16 text-white sm:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                            <SectionHeading
                                light
                                eyebrow="Selected work"
                                title="OUR WORK & DIGITAL SOLUTIONS"
                                description="A selection of published products and project work from the GOSIKA portfolio."
                            />
                            <Link href="/portfolio" className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10">
                                View portfolio <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {featuredProjects.map((project) => {
                                const isGosikaProduct = project.project_type === 'company_product';
                                return (
                                    <article key={project.id} className="overflow-hidden rounded-xl border border-white/15 bg-white text-[#0F2347]">
                                        {project.thumbnail_url ? (
                                            <img
                                                src={project.thumbnail_url}
                                                alt={`${project.project_name} project preview`}
                                                loading="lazy"
                                                className="aspect-[16/9] w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex aspect-[16/9] items-center justify-center bg-[#E8EDF4]">
                                                <span className="text-sm font-semibold text-slate-500">Project preview unavailable</span>
                                            </div>
                                        )}
                                        <div className="p-5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-[#FFF1E9] px-2.5 py-1 text-[11px] font-bold text-[#B63D00]">
                                                    {{
                                                        company_product: 'GOSIKA COMPANY PRODUCT',
                                                        demonstration: 'DEMONSTRATION PROJECT',
                                                        client_project: 'COMPLETED CLIENT WORK',
                                                    }[project.project_type] || 'PORTFOLIO ENTRY'}
                                                </span>
                                                {project.category && (
                                                    <span className="text-xs text-slate-500">{project.category}</span>
                                                )}
                                            </div>
                                            <h3 className="mt-3 text-lg font-extrabold">{project.project_name}</h3>
                                            {project.description && (
                                                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{project.description}</p>
                                            )}
                                            {project.technologies?.length > 0 && (
                                                <div className="mt-4 flex flex-wrap gap-2" aria-label="Technologies used">
                                                    {project.technologies.slice(0, 4).map((technology) => (
                                                        <span key={technology} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                                                            {technology}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="mt-5 flex flex-wrap gap-4 border-t border-slate-100 pt-4">
                                                <Link href={`/portfolio/${project.slug}`} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-[#B63D00] hover:text-[#0F2347]">
                                                    View {project.project_name} <ArrowRight className="h-4 w-4" />
                                                </Link>
                                                {isExternalUrl(project.project_url) && (
                                                    <a href={project.project_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center text-sm font-semibold text-slate-600 hover:text-[#0F2347]">
                                                        Live demo: {project.project_name} <span className="sr-only">(opens in a new tab)</span>
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            <section className="bg-[#F5F7FA] py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading
                        eyebrow="Our process"
                        title="From first conversation to ongoing support"
                        description="Clear steps keep the work aligned with your goals and give your team regular opportunities to review progress."
                    />
                    <ol className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {workSteps.map(([number, title, description]) => (
                            <li key={number} className="rounded-xl border border-slate-200 bg-white p-5">
                                <span className="text-sm font-black tracking-widest text-[#D94B00]">{number}</span>
                                <h3 className="mt-3 text-base font-extrabold leading-snug text-[#0F2347]">{title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {testimonials.length > 0 && (
                <section className="bg-white py-16 sm:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <SectionHeading eyebrow="Customer feedback" title="What our clients say" align="center" />
                        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
                            {testimonials.slice(0, 3).map((item) => (
                                <figure key={item.id} className="rounded-xl border border-slate-200 p-6">
                                    <blockquote className="text-sm leading-relaxed text-slate-700">“{item.content}”</blockquote>
                                    <figcaption className="mt-5 border-t border-slate-100 pt-4">
                                        <p className="text-sm font-bold text-[#0F2347]">{item.client_name}</p>
                                        <p className="mt-1 text-xs text-slate-500">{[item.designation, item.company].filter(Boolean).join(' · ')}</p>
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {(!blogsHeader || blogsHeader.is_visible) && blogs.length > 0 && (
                <section className="bg-white py-16 sm:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                            <SectionHeading
                                eyebrow={blogsHeader?.badge_text || 'From the blog'}
                                title={blogsHeader?.title || 'Ideas for your digital journey'}
                                description={blogsHeader?.description || 'Practical perspectives on software, business systems, and technology.'}
                            />
                            <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-[#B63D00] hover:text-[#0F2347]">
                                All articles <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
                            {blogs.slice(0, 3).map((post) => (
                                <article key={post.id} className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
                                    {post.featured_image_url ? (
                                        <img
                                            src={post.featured_image_url}
                                            alt={post.title}
                                            loading="lazy"
                                            className="aspect-[16/9] w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex aspect-[16/9] items-center justify-center bg-[#E8EDF4] text-sm font-bold text-[#0F2347]/60">
                                            GOSIKA INSIGHTS
                                        </div>
                                    )}
                                    <div className="flex flex-1 flex-col p-5">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                                            {post.category?.name && <span className="font-bold text-[#B63D00]">{post.category.name}</span>}
                                            {post.published_at && (
                                                <time dateTime={post.published_at} className="inline-flex items-center gap-1.5">
                                                    <CalendarDays className="h-3.5 w-3.5" />
                                                    {new Date(post.published_at).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                </time>
                                            )}
                                        </div>
                                        <h3 className="mt-3 text-lg font-extrabold leading-snug text-[#0F2347]">
                                            <Link href={`/blog/${post.slug}`} className="hover:text-[#B63D00]">{post.title}</Link>
                                        </h3>
                                        {post.excerpt && <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">{post.excerpt}</p>}
                                        <Link href={`/blog/${post.slug}`} className="mt-4 inline-flex min-h-10 items-center gap-2 self-start text-sm font-bold text-[#B63D00]">
                                        Read more about {post.title} <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className="border-y border-slate-200 bg-[#F5F7FA] py-10">
                <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                    <div className="max-w-xl">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D94B00]">GOSIKA updates</p>
                        <h2 className="mt-2 text-xl font-black text-[#0F2347]">Get occasional technology insights</h2>
                        <p className="mt-1 text-sm text-slate-600">Subscribe for new articles and company updates.</p>
                    </div>
                    <form onSubmit={submitNewsletter} className="flex w-full flex-col gap-2 sm:flex-row md:max-w-xl">
                        <input
                            type="text"
                            name="website_url_hp"
                            value={newsletterForm.data.website_url_hp}
                            onChange={(event) => newsletterForm.setData('website_url_hp', event.target.value)}
                            className="hidden"
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                        />
                        <label htmlFor="homepage-newsletter-email" className="sr-only">Email address</label>
                        <input
                            id="homepage-newsletter-email"
                            type="email"
                            autoComplete="email"
                            required
                            value={newsletterForm.data.email}
                            onChange={(event) => newsletterForm.setData('email', event.target.value)}
                            placeholder="Your email address"
                            className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 text-sm text-[#0F2347] outline-none focus:border-[#D94B00] focus:ring-2 focus:ring-[#D94B00]/20"
                        />
                        <button type="submit" disabled={newsletterForm.processing} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0F2347] px-5 py-3 text-sm font-bold text-white hover:bg-[#193566] disabled:opacity-60">
                            <Mail className="h-4 w-4" />
                            {newsletterForm.processing ? 'Subscribing…' : 'Subscribe'}
                        </button>
                        {newsletterForm.errors.email && <p role="alert" className="text-xs text-red-700 sm:basis-full">{newsletterForm.errors.email}</p>}
                    </form>
                </div>
            </section>

            <section id="project-inquiry" className="bg-[#0F2347] py-16 text-white sm:py-20">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                    <div className="lg:col-span-5">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF9A63]">Start a conversation</p>
                        <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Let’s build something great together.</h2>
                        <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
                            Tell us what you are working on. Our team will review your project details and get back to you.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            {site?.phone && (
                                <>
                                    <a href={`tel:${site.phone}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-4 py-2.5 text-sm font-bold hover:bg-white/10">
                                        <Phone className="h-4 w-4" /> Call {site.phone}
                                    </a>
                                    {whatsappNumber && (
                                        <a
                                            href={`https://wa.me/${whatsappNumber}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-4 py-2.5 text-sm font-bold hover:bg-white/10"
                                        >
                                            WhatsApp <span className="sr-only">(opens in a new tab)</span>
                                        </a>
                                    )}
                                </>
                            )}
                        </div>
                        {site?.email && (
                            <a href={`mailto:${site.email}`} className="mt-5 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">
                                <Mail className="h-4 w-4" /> {site.email}
                            </a>
                        )}
                    </div>

                    <div className="rounded-xl bg-white p-5 text-[#0F2347] sm:p-7 lg:col-span-7">
                        {flash?.success && (
                            <p role="status" className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                                {flash.success}
                            </p>
                        )}
                        <form onSubmit={submitEnquiry} className="space-y-4">
                            <input
                                type="text"
                                name="website_url_hp"
                                value={serviceForm.data.website_url_hp}
                                onChange={(event) => serviceForm.setData('website_url_hp', event.target.value)}
                                className="hidden"
                                tabIndex={-1}
                                autoComplete="off"
                                aria-hidden="true"
                            />
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="Full name" error={serviceForm.errors.name}>
                                    <input id="home-name" name="name" autoComplete="name" required maxLength={150} value={serviceForm.data.name} onChange={(event) => serviceForm.setData('name', event.target.value)} className={inputClass} />
                                </Field>
                                <Field label="Business name" error={serviceForm.errors.company}>
                                    <input id="home-company" name="company" autoComplete="organization" maxLength={150} value={serviceForm.data.company} onChange={(event) => serviceForm.setData('company', event.target.value)} className={inputClass} />
                                </Field>
                                <Field label="Email" error={serviceForm.errors.email}>
                                    <input id="home-email" name="email" type="email" autoComplete="email" required maxLength={150} value={serviceForm.data.email} onChange={(event) => serviceForm.setData('email', event.target.value)} className={inputClass} />
                                </Field>
                                <Field label="Phone" error={serviceForm.errors.phone}>
                                    <input id="home-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} value={serviceForm.data.phone} onChange={(event) => serviceForm.setData('phone', event.target.value)} className={inputClass} />
                                </Field>
                                <Field label="Required service" error={serviceForm.errors.interested_service}>
                                    <select id="home-service" name="interested_service" required value={serviceForm.data.interested_service} onChange={(event) => serviceForm.setData('interested_service', event.target.value)} className={inputClass}>
                                        <option value="">Choose a service</option>
                                        {services.map((service) => <option key={service.id} value={service.title}>{service.title}</option>)}
                                    </select>
                                </Field>
                                <Field label="Project budget" error={serviceForm.errors.project_budget}>
                                    <select id="home-budget" name="project_budget" value={serviceForm.data.project_budget} onChange={(event) => serviceForm.setData('project_budget', event.target.value)} className={inputClass}>
                                        <option value="">Select a range (optional)</option>
                                        <option value="Under NPR 100,000">Under NPR 100,000</option>
                                        <option value="NPR 100,000 - 300,000">NPR 100,000 – 300,000</option>
                                        <option value="NPR 300,000 - 1,000,000">NPR 300,000 – 1,000,000</option>
                                        <option value="NPR 1,000,000+">NPR 1,000,000+</option>
                                    </select>
                                </Field>
                            </div>
                            <Field label="Project timeline" error={serviceForm.errors.project_timeline}>
                                <select id="home-timeline" name="project_timeline" value={serviceForm.data.project_timeline} onChange={(event) => serviceForm.setData('project_timeline', event.target.value)} className={inputClass}>
                                    <option value="">Select a timeline (optional)</option>
                                    <option value="As soon as possible">As soon as possible</option>
                                    <option value="Within 1-3 months">Within 1–3 months</option>
                                    <option value="Within 3-6 months">Within 3–6 months</option>
                                    <option value="Flexible / to be discussed">Flexible / to be discussed</option>
                                </select>
                            </Field>
                            <Field label="Project description" error={serviceForm.errors.message}>
                                <textarea id="home-message" name="message" required minLength={5} maxLength={5000} rows={4} value={serviceForm.data.message} onChange={(event) => serviceForm.setData('message', event.target.value)} className={inputClass} placeholder="What are you looking to build or improve?" />
                            </Field>
                            <button
                                type="submit"
                                disabled={serviceForm.processing}
                                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E94E00] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C94100] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                <Send className="h-4 w-4" />
                                {serviceForm.processing ? 'Sending inquiry…' : 'Request a free consultation'}
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F2347] outline-none transition focus:border-[#D94B00] focus:ring-2 focus:ring-[#D94B00]/20';

function Field({ label, error, children }) {
    const id = React.Children.only(children).props.id;
    return (
        <div>
            <label htmlFor={id} className="block text-xs font-bold text-[#0F2347]">{label}</label>
            {children}
            {error && <p role="alert" className="mt-1 text-xs font-medium text-red-700">{error}</p>}
        </div>
    );
}
