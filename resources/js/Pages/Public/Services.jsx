import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import PublicIcon from '@/Components/PublicIcon';
import { ArrowRight } from 'lucide-react';

export default function Services({ services = [], header }) {
    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#FF5500] mb-3">
                        {header?.badge_text || 'Our Services'}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-3">
                        {header?.title || 'Comprehensive IT Solutions for Your Business'}
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600">
                        {header?.description || 'Explore our full suite of software engineering, cloud, and ERP services.'}
                    </p>
                </div>
            </section>

            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service) => (
                        <div key={service.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md hover:border-[#FFD6C0] transition flex flex-col justify-between">
                            <div>
                                <div
                                    className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4"
                                    style={{ backgroundColor: service.icon_bg || '#FFF0E8' }}
                                >
                                    <PublicIcon
                                        icon={service.icon}
                                        iconUrl={service.icon_url}
                                        className="h-7 w-7"
                                        color={service.icon_color || '#FF5500'}
                                    />
                                </div>
                                <h2 className="text-lg font-extrabold text-[#0F2347] mb-2">{service.title}</h2>
                                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                                    {service.short_description}
                                </p>
                            </div>
                            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                <Link
                                    href={`/services/${service.slug}`}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5500] hover:gap-2.5 transition-all"
                                >
                                    <span>View Details</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                                <Link
                                    href={`/contact?type=service_enquiry&service=${encodeURIComponent(service.title)}`}
                                    className="text-xs font-bold text-[#0F2347] hover:text-[#FF5500]"
                                >
                                    Enquire
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
