import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { ArrowLeft, Calendar, ExternalLink, Building2 } from 'lucide-react';

export default function PortfolioDetail({ project }) {
    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-12 border-b border-slate-100">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Link href="/portfolio" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2347] hover:text-[#FF5500] mb-4">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back to Portfolio</span>
                    </Link>
                    {project.category && (
                        <span className="inline-block px-3 py-1 rounded-full bg-[#FFF0E8] text-[#FF5500] text-xs font-bold mb-3">
                            {project.category}
                        </span>
                    )}
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-3">{project.project_name}</h1>
                    <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 font-medium">
                        {project.client_name && (
                            <span className="inline-flex items-center gap-1.5">
                                <Building2 className="h-4 w-4 text-[#FF5500]" />
                                Client: {project.client_name}
                            </span>
                        )}
                        {project.completion_date && (
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-[#FF5500]" />
                                Completed: {new Date(project.completion_date).toLocaleDateString()}
                            </span>
                        )}
                        {project.project_url && (
                            <a href={project.project_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#FF5500] font-bold hover:underline">
                                <span>Live Project</span>
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        )}
                    </div>
                </div>
            </section>

            <section className="py-12 bg-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    {project.thumbnail_url && (
                        <img src={project.thumbnail_url} alt={project.project_name} className="w-full max-h-[460px] object-cover rounded-2xl border border-slate-100 shadow-sm" />
                    )}

                    <div className="blog-content text-sm sm:text-base leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: project.description }}
                    />

                    {project.technologies?.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-[#0F2347] uppercase tracking-wider mb-3">Technologies Used</h3>
                            <div className="flex flex-wrap gap-2">
                                {project.technologies.map((tech, i) => (
                                    <span key={i} className="px-3 py-1.5 rounded-full bg-slate-100 text-[#0F2347] text-xs font-bold">
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
