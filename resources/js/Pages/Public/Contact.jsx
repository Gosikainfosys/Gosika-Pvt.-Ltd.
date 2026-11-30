import React from 'react';
import { useForm, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';

export default function Contact({ servicesList = [], initialFormType = 'contact_us', initialService = '' }) {
    const { site } = usePage().props;

    const form = useForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        interested_service: initialService || '',
        project_budget: '',
        message: '',
        form_type: initialFormType || 'contact_us',
        source_page: '/contact',
        website_url_hp: '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/enquiry', {
            preserveScroll: true,
            onSuccess: () => form.reset('name', 'email', 'phone', 'company', 'project_budget', 'message'),
        });
    };

    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#FF5500] mb-3">
                        Contact & Quote
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-3">Let’s Build Something Great Together</h1>
                    <p className="text-sm sm:text-base text-slate-600">
                        Have a project in mind or need a custom quote? Reach out to our team directly.
                    </p>
                </div>
            </section>

            <section className="py-14 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Left Contact Details */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="bg-[#0B1E3D] text-white rounded-3xl p-8 space-y-6">
                            <div>
                                <h2 className="text-xl font-black mb-1">Contact Information</h2>
                                <p className="text-xs text-slate-300">{site?.tagline}</p>
                            </div>
                            <div className="space-y-4 text-sm">
                                {site?.address && (
                                    <div className="flex items-start gap-3">
                                        <MapPin className="h-5 w-5 text-[#FF8A00] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase">Office Address</p>
                                            <p>{site.address}</p>
                                        </div>
                                    </div>
                                )}
                                {site?.phone && (
                                    <div className="flex items-start gap-3">
                                        <Phone className="h-5 w-5 text-[#FF8A00] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase">Phone</p>
                                            <a href={`tel:${site.phone}`} className="hover:text-[#FF8A00]">{site.phone}</a>
                                            {site.secondary_phone && <p className="text-xs text-slate-300">{site.secondary_phone}</p>}
                                        </div>
                                    </div>
                                )}
                                {site?.email && (
                                    <div className="flex items-start gap-3">
                                        <Mail className="h-5 w-5 text-[#FF8A00] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase">Email</p>
                                            <a href={`mailto:${site.email}`} className="hover:text-[#FF8A00]">{site.email}</a>
                                        </div>
                                    </div>
                                )}
                                {site?.business_hours && (
                                    <div className="flex items-start gap-3">
                                        <Clock className="h-5 w-5 text-[#FF8A00] shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase">Business Hours</p>
                                            <p>{site.business_hours}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Form */}
                    <div className="lg:col-span-7">
                        <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 sm:p-8">
                            <div className="flex flex-wrap gap-2 mb-6">
                                {[
                                    { key: 'contact_us', label: 'Contact Us' },
                                    { key: 'get_quote', label: 'Get a Quote' },
                                    { key: 'start_project', label: 'Start a Project' },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => form.setData('form_type', tab.key)}
                                        className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                                            form.data.form_type === tab.key
                                                ? 'bg-[#0F2347] text-white'
                                                : 'bg-white border border-slate-200 text-slate-600 hover:border-[#FF5500]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <form onSubmit={submit} className="space-y-4">
                                <input type="text" name="website_url_hp" value={form.data.website_url_hp} onChange={(e) => form.setData('website_url_hp', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-[#0F2347] mb-1">Full Name *</label>
                                        <input type="text" required value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                        {form.errors.name && <p className="text-xs text-red-600 mt-1">{form.errors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-[#0F2347] mb-1">Email Address *</label>
                                        <input type="email" required value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                        {form.errors.email && <p className="text-xs text-red-600 mt-1">{form.errors.email}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-[#0F2347] mb-1">Phone Number</label>
                                        <input type="text" value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-[#0F2347] mb-1">Company / Organization</label>
                                        <input type="text" value={form.data.company} onChange={(e) => form.setData('company', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-[#0F2347] mb-1">Interested Service</label>
                                        <select value={form.data.interested_service} onChange={(e) => form.setData('interested_service', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl">
                                            <option value="">Select a Service</option>
                                            {servicesList.map((s) => (
                                                <option key={s.id} value={s.title}>{s.title}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-[#0F2347] mb-1">Estimated Budget</label>
                                        <select value={form.data.project_budget} onChange={(e) => form.setData('project_budget', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl">
                                            <option value="">Select Budget Range</option>
                                            <option value="Under NPR 100,000">Under NPR 100,000</option>
                                            <option value="NPR 100,000 - 300,000">NPR 100,000 - 300,000</option>
                                            <option value="NPR 300,000 - 1,000,000">NPR 300,000 - 1,000,000</option>
                                            <option value="NPR 1,000,000+">NPR 1,000,000+</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-[#0F2347] mb-1">Message / Project Details *</label>
                                    <textarea required rows={5} value={form.data.message} onChange={(e) => form.setData('message', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" placeholder="Describe your goals, timeline, or questions..." />
                                    {form.errors.message && <p className="text-xs text-red-600 mt-1">{form.errors.message}</p>}
                                </div>

                                <button type="submit" disabled={form.processing} className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-sm font-bold shadow-md hover:shadow-lg transition">
                                    <Send className="h-4 w-4" />
                                    <span>{form.processing ? 'Sending...' : 'Send Message'}</span>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
