import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import Pagination from '@/Components/Pagination';
import { Search, Calendar, ArrowRight } from 'lucide-react';

export default function Blog({ posts, categories = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/blog', { ...filters, search });
    };

    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-14">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#FF5500] mb-3">
                        Insights, Tips & Updates
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-black text-[#0F2347] mb-3">Gosika Infosys Blog</h1>
                    <p className="text-sm sm:text-base text-slate-600">
                        Articles on software engineering, ERP transformation, mobile trends, and digital strategy.
                    </p>
                </div>
            </section>

            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Search & Category Filter */}
                    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => router.get('/blog', search ? { search } : {})}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                                    !filters.category ? 'bg-[#0F2347] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                            >
                                All
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => router.get('/blog', { category: cat.slug, ...(search ? { search } : {}) })}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                                        filters.category === cat.slug ? 'bg-[#FF5500] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                                >
                                    {cat.name} ({cat.posts_count ?? 0})
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSearch} className="relative w-full md:w-72">
                            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search articles..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-full focus:outline-hidden focus:ring-2 focus:ring-[#FF5500]"
                            />
                        </form>
                    </div>

                    {posts.data.length === 0 ? (
                        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100">
                            <p className="text-sm font-semibold text-slate-500">No published articles match your filter.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {posts.data.map((post) => (
                                <article key={post.id} className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col">
                                    <div className="h-44 bg-gradient-to-br from-[#EFF6FF] to-[#FFF0E8] overflow-hidden">
                                        {post.featured_image_url ? (
                                            <img src={post.featured_image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[#0F2347]/20 font-black text-xl">
                                                GOSIKA BLOG
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] bg-[#EFF6FF] px-2.5 py-0.5 rounded-md">
                                                    <Calendar className="h-3 w-3" />
                                                    {post.published_at ? new Date(post.published_at).toLocaleDateString() : 'Recent'}
                                                </span>
                                                {post.category && (
                                                    <span className="text-[11px] font-bold text-[#FF5500]">{post.category.name}</span>
                                                )}
                                            </div>
                                            <h2 className="text-base font-extrabold text-[#0F2347] group-hover:text-[#FF5500] transition mb-2">
                                                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                                            </h2>
                                            {post.excerpt && (
                                                <p className="text-xs text-slate-500 line-clamp-3 mb-4">{post.excerpt}</p>
                                            )}
                                        </div>
                                        <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5500]">
                                            <span>Read More</span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    <Pagination links={posts.links} />
                </div>
            </section>
        </PublicLayout>
    );
}
