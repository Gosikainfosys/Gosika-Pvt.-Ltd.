import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { CheckCircle2, ArrowRight, Target, Eye } from 'lucide-react';

export default function About({ aboutSection, servicesCount = 0, portfolioCount = 0 }) {
    const stats = aboutSection?.content_json?.stats || [];

    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#FF5500] mb-4">
                        {aboutSection?.badge_text || 'About Gosika Infosys'}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-4">
                        {aboutSection?.title || 'Building Reliable Digital Infrastructure for Nepal'}
                    </h1>
                    <p className="text-base text-slate-600 leading-relaxed">
                        {aboutSection?.description}
                    </p>
                </div>
            </section>

            {stats.length > 0 && (
                <section className="py-12 bg-white border-b border-slate-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6">
                        {stats.map((st, idx) => (
                            <div key={idx} className="bg-slate-50 rounded-2xl p-6 text-center border border-slate-100">
                                <p className="text-3xl font-black text-[#FF5500]">{st.value}</p>
                                <p className="text-xs font-bold text-[#0F2347] mt-1">{st.label}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-[#EFF6FF]/60 rounded-2xl p-8 border border-blue-100">
                        <div className="h-11 w-11 rounded-xl bg-white text-[#2563EB] flex items-center justify-center shadow-2xs mb-4">
                            <Target className="h-6 w-6" />
                        </div>
                        <h2 className="text-xl font-black text-[#0F2347] mb-2">Our Mission</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {aboutSection?.content_json?.mission || 'To empower Nepali businesses with intuitive, scalable, and affordable digital systems.'}
                        </p>
                    </div>
                    <div className="bg-[#FFF7ED] rounded-2xl p-8 border border-orange-100">
                        <div className="h-11 w-11 rounded-xl bg-white text-[#FF5500] flex items-center justify-center shadow-2xs mb-4">
                            <Eye className="h-6 w-6" />
                        </div>
                        <h2 className="text-xl font-black text-[#0F2347] mb-2">Our Vision</h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {aboutSection?.content_json?.vision || 'To be Nepal’s most trusted technology partner for enterprise transformation.'}
                        </p>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-center">
                    <div className="inline-flex flex-wrap justify-center gap-4">
                        <Link href="/services" className="px-6 py-3 rounded-full bg-[#0F2347] text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-[#193566] transition">
                            <span>Explore {servicesCount} Services</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link href="/portfolio" className="px-6 py-3 rounded-full bg-white border border-slate-300 text-[#0F2347] text-xs font-bold inline-flex items-center gap-2 hover:border-[#FF5500] transition">
                            <span>View {portfolioCount} Portfolio Projects</span>
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
