import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function Solutions({ solutionsSection }) {
    const solutions = solutionsSection?.content_json?.solutions || [];

    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#FF5500] mb-3">
                        {solutionsSection?.badge_text || 'Industry Solutions'}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-3">
                        {solutionsSection?.title || 'Purpose-Built Digital Platforms'}
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600">
                        {solutionsSection?.description}
                    </p>
                </div>
            </section>

            <section className="py-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {solutions.map((sol, idx) => (
                        <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                            <div>
                                <span className="inline-block px-3 py-1 rounded-full bg-[#FFF0E8] text-[#FF5500] text-[11px] font-bold uppercase mb-3">
                                    {sol.tag || 'Solution'}
                                </span>
                                <h2 className="text-xl font-black text-[#0F2347] mb-2">{sol.title}</h2>
                                <p className="text-sm text-slate-600 leading-relaxed mb-5">{sol.description}</p>
                                {sol.highlights?.length > 0 && (
                                    <ul className="space-y-2 mb-6">
                                        {sol.highlights.map((h, i) => (
                                            <li key={i} className="flex items-center gap-2 text-xs font-semibold text-[#0F2347]">
                                                <CheckCircle2 className="h-4 w-4 text-[#FF5500] shrink-0" />
                                                <span>{h}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <Link
                                href={`/contact?type=get_quote&service=${encodeURIComponent(sol.title)}`}
                                className="inline-flex items-center gap-2 text-xs font-bold text-[#FF5500] hover:gap-3 transition-all"
                            >
                                <span>Request a Demo</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    ))}
                </div>
            </section>
        </PublicLayout>
    );
}
