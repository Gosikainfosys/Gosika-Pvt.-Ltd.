import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { MapPin, Briefcase, Calendar, ArrowRight } from 'lucide-react';

export default function Careers({ jobs = [] }) {
    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#FF5500] mb-3">
                        Join Our Team
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-3">Careers at Gosika Infosys</h1>
                    <p className="text-sm sm:text-base text-slate-600">
                        Build impactful enterprise software and digital platforms with a collaborative engineering team in Nepal.
                    </p>
                </div>
            </section>

            <section className="py-14 bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    {jobs.length === 0 ? (
                        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100">
                            <p className="text-sm font-semibold text-slate-600">No open vacancies at the moment. Check back soon!</p>
                        </div>
                    ) : (
                        jobs.map((job) => (
                            <div key={job.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-[#FFD6C0] hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {job.department_name && (
                                            <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0E8] text-[#FF5500] text-[11px] font-bold">
                                                {job.department_name}
                                            </span>
                                        )}
                                        <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[11px] font-bold uppercase">
                                            {job.employment_type?.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <h2 className="text-lg font-extrabold text-[#0F2347]">
                                        <Link href={`/careers/${job.slug}`} className="hover:text-[#FF5500] transition">
                                            {job.title}
                                        </Link>
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                                        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#FF5500]" /> {job.location}</span>
                                        {job.salary_range && (
                                            <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5 text-[#FF5500]" /> {job.salary_range}</span>
                                        )}
                                        {job.application_deadline && (
                                            <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-[#FF5500]" /> Deadline: {new Date(job.application_deadline).toLocaleDateString()}</span>
                                        )}
                                    </div>
                                </div>
                                <Link
                                    href={`/careers/${job.slug}`}
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0F2347] hover:bg-[#FF5500] text-white text-xs font-bold transition shrink-0"
                                >
                                    <span>Apply Now</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
