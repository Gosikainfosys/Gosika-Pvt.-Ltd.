import React from 'react';
import { Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import Pagination from '@/Components/Pagination';
import { ArrowRight, ExternalLink } from 'lucide-react';

export default function Portfolio({ projects, categories = [], activeCategory }) {
    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#FF5500] mb-3">
                        Our Work
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-3">Portfolio & Case Studies</h1>
                    <p className="text-sm sm:text-base text-slate-600">
                        Explore enterprise software, web platforms, and digital products crafted by Gosika Infosys.
                    </p>
                </div>
            </section>

            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {categories.length > 0 && (
                        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
                            <button
                                type="button"
                                onClick={() => router.get('/portfolio')}
                                className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                                    !activeCategory ? 'bg-[#0F2347] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                            >
                                All Projects
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => router.get('/portfolio', { category: cat })}
                                    className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                                        activeCategory === cat ? 'bg-[#FF5500] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        {projects.data.map((prj) => (
                            <div key={prj.id} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col">
                                <div className="h-48 bg-gradient-to-br from-[#0F2347] to-[#1E3A8A] overflow-hidden relative">
                                    {prj.thumbnail_url ? (
                                        <img src={prj.thumbnail_url} alt={prj.project_name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-white/25 font-black text-xl px-4 text-center">
                                            {prj.project_name}
                                        </div>
                                    )}
                                    {prj.category && (
                                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#0F2347] text-[10px] font-bold">
                                            {prj.category}
                                        </span>
                                    )}
                                </div>
                                <div className="p-5 flex-1 flex flex-col justify-between">
                                    <div>
                                        <h2 className="text-base font-extrabold text-[#0F2347] mb-1">
                                            <Link href={`/portfolio/${prj.slug}`} className="hover:text-[#FF5500] transition">
                                                {prj.project_name}
                                            </Link>
                                        </h2>
                                        {prj.client_name && (
                                            <p className="text-xs font-semibold text-slate-400 mb-2">Client: {prj.client_name}</p>
                                        )}
                                        <p className="text-xs text-slate-600 line-clamp-3 mb-4">{prj.description}</p>
                                    </div>
                                    <div className="space-y-3">
                                        {prj.technologies?.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {prj.technologies.slice(0, 4).map((tech, i) => (
                                                    <span key={i} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                                        {tech}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                            <Link href={`/portfolio/${prj.slug}`} className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5500]">
                                                <span>Case Study</span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Link>
                                            {prj.project_url && (
                                                <a href={prj.project_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-slate-500 hover:text-[#0F2347] inline-flex items-center gap-1">
                                                    <span>Visit</span>
                                                    <ExternalLink className="h-3 w-3" />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <Pagination links={projects.links} />
                </div>
            </section>
        </PublicLayout>
    );
}
