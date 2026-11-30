import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import PublicIcon from '@/Components/PublicIcon';
import { ArrowLeft, CheckCircle2, ArrowRight } from 'lucide-react';

export default function ServiceDetail({ service, otherServices = [] }) {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        interested_service: service.title,
        message: '',
        form_type: 'service_enquiry',
        source_page: `/services/${service.slug}`,
        website_url_hp: '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/enquiry', {
            preserveScroll: true,
            onSuccess: () => form.reset('name', 'email', 'phone', 'company', 'message'),
        });
    };

    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-12 border-b border-slate-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Link href="/services" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2347] hover:text-[#FF5500] mb-4">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back to All Services</span>
                    </Link>
                    <div className="flex items-start gap-4">
                        <div
                            className="h-14 w-14 rounded-2xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: service.icon_bg || '#FFF0E8' }}
                        >
                            <PublicIcon icon={service.icon} iconUrl={service.icon_url} className="h-7 w-7" color={service.icon_color || '#FF5500'} />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-4xl font-black text-[#0F2347]">{service.title}</h1>
                            <p className="text-base text-slate-600 mt-2 max-w-3xl">{service.short_description}</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-14 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-7 space-y-8">
                        {service.image_url && (
                            <img src={service.image_url} alt={service.title} className="w-full h-72 object-cover rounded-2xl border border-slate-100 shadow-xs" />
                        )}

                        <div>
                            <h2 className="text-xl font-black text-[#0F2347] mb-3">Overview</h2>
                            <div className="blog-content text-sm leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: service.detailed_description || service.short_description }}
                            />
                        </div>

                        {service.features?.length > 0 && (
                            <div>
                                <h3 className="text-lg font-extrabold text-[#0F2347] mb-3">Key Features</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {service.features.map((feat, i) => (
                                        <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm font-medium text-[#0F2347]">
                                            <CheckCircle2 className="h-4 w-4 text-[#FF5500] shrink-0" />
                                            <span>{feat}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {service.benefits?.length > 0 && (
                            <div>
                                <h3 className="text-lg font-extrabold text-[#0F2347] mb-3">Business Benefits</h3>
                                <ul className="space-y-2">
                                    {service.benefits.map((b, i) => (
                                        <li key={i} className="flex items-center gap-2.5 text-sm text-slate-700">
                                            <span className="h-2 w-2 rounded-full bg-[#FF5500]" />
                                            <span>{b}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Right Sidebar: Service Enquiry Form */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6">
                            <h3 className="text-lg font-black text-[#0F2347] mb-1">Request This Service</h3>
                            <p className="text-xs text-slate-500 mb-4">Get a tailored proposal for {service.title}.</p>
                            <form onSubmit={submit} className="space-y-3">
                                <input type="text" name="website_url_hp" value={form.data.website_url_hp} onChange={(e) => form.setData('website_url_hp', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />
                                <input type="text" required placeholder="Full Name *" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                <input type="email" required placeholder="Email Address *" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                <input type="text" placeholder="Phone Number" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                <input type="text" placeholder="Company / Organization" value={form.data.company} onChange={(e) => form.setData('company', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                <textarea required rows={4} placeholder="Project requirements... *" value={form.data.message} onChange={(e) => form.setData('message', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                <button type="submit" disabled={form.processing} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-sm font-bold shadow-sm hover:shadow-md transition">
                                    {form.processing ? 'Submitting...' : 'Submit Service Enquiry'}
                                </button>
                            </form>
                        </div>

                        {otherServices.length > 0 && (
                            <div className="bg-white rounded-2xl border border-slate-200 p-5">
                                <h4 className="text-sm font-bold text-[#0F2347] mb-3">Other Services</h4>
                                <div className="space-y-2">
                                    {otherServices.map((s) => (
                                        <Link key={s.id} href={`/services/${s.slug}`} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-[#FF5500] transition">
                                            <span>{s.title}</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
