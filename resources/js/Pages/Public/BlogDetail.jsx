import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { ArrowLeft, Calendar, User, Tag, ArrowRight } from 'lucide-react';

export default function BlogDetail({ post, relatedPosts = [] }) {
    return (
        <PublicLayout>
            <article className="bg-white">
                <div className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-12 border-b border-slate-100">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2347] hover:text-[#FF5500] mb-4">
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Back to Blog</span>
                        </Link>
                        {post.category && (
                            <span className="inline-block px-3 py-1 rounded-full bg-[#FFF0E8] text-[#FF5500] text-xs font-bold mb-3">
                                {post.category.name}
                            </span>
                        )}
                        <h1 className="text-2xl sm:text-4xl font-black text-[#0F2347] leading-tight mb-4">{post.title}</h1>
                        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500 font-medium">
                            {post.author && (
                                <span className="inline-flex items-center gap-1.5">
                                    <User className="h-3.5 w-3.5 text-[#FF5500]" />
                                    {post.author.name}
                                </span>
                            )}
                            {post.published_at && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5 text-[#FF5500]" />
                                    {new Date(post.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                    {post.featured_image_url && (
                        <img src={post.featured_image_url} alt={post.title} className="w-full max-h-[420px] object-cover rounded-2xl border border-slate-100 shadow-xs" />
                    )}

                    <div
                        className="blog-content text-slate-700 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: post.content }}
                    />

                    {post.tags?.length > 0 && (
                        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                            <Tag className="h-4 w-4 text-slate-400" />
                            {post.tags.map((tag, i) => (
                                <span key={i} className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </article>

            {relatedPosts.length > 0 && (
                <section className="py-12 bg-slate-50 border-t border-slate-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-xl font-black text-[#0F2347] mb-6">Related Articles</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {relatedPosts.map((rp) => (
                                <Link key={rp.id} href={`/blog/${rp.slug}`} className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition flex flex-col justify-between">
                                    <div>
                                        <span className="text-[11px] font-bold text-[#FF5500]">{rp.category?.name || 'Article'}</span>
                                        <h3 className="text-sm font-extrabold text-[#0F2347] mt-1 mb-2">{rp.title}</h3>
                                        <p className="text-xs text-slate-500 line-clamp-2">{rp.excerpt}</p>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5500] mt-4">
                                        Read More <ArrowRight className="h-3.5 w-3.5" />
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
