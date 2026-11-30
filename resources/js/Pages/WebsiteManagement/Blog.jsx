import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Modal from '@/Components/Modal';
import Badge from '@/Components/Badge';
import Pagination from '@/Components/Pagination';
import RichTextEditor from '@/Components/RichTextEditor';
import { Plus, Pencil, Trash2, ExternalLink, FolderPlus, Eye } from 'lucide-react';

export default function Blog({ posts, categories = [], filters = {} }) {
    const [postModal, setPostModal] = useState(false);
    const [catModal, setCatModal] = useState(false);
    const [editing, setEditing] = useState(null);

    const postForm = useForm({
        blog_category_id: '',
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        tags: [],
        status: 'draft',
        published_at: '',
        is_featured: false,
        is_popular: false,
        seo_title: '',
        seo_description: '',
        featured_image_file: null,
        og_image_file: null,
    });

    const catForm = useForm({ name: '', slug: '', description: '' });

    const openCreate = () => {
        setEditing(null);
        postForm.reset();
        setPostModal(true);
    };

    const openEdit = (post) => {
        setEditing(post);
        postForm.setData({
            blog_category_id: post.blog_category_id || '',
            title: post.title || '',
            slug: post.slug || '',
            excerpt: post.excerpt || '',
            content: post.content || '',
            tags: post.tags || [],
            status: post.status || 'draft',
            published_at: post.published_at ? post.published_at.slice(0, 16) : '',
            is_featured: !!post.is_featured,
            is_popular: !!post.is_popular,
            seo_title: post.seo_title || '',
            seo_description: post.seo_description || '',
            featured_image_file: null,
            og_image_file: null,
        });
        setPostModal(true);
    };

    const submitPost = (e) => {
        e.preventDefault();
        const url = editing ? `/website-management/blog/posts/${editing.id}` : '/website-management/blog/posts';
        postForm.post(url, { forceFormData: true, onSuccess: () => setPostModal(false) });
    };

    const submitCat = (e) => {
        e.preventDefault();
        catForm.post('/website-management/blog/categories', {
            onSuccess: () => {
                catForm.reset();
                setCatModal(false);
            },
        });
    };

    return (
        <AdminLayout title="Blog Management">
            <Head title="Blog Management" />

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124]">Blog Management</h1>
                    <p className="text-xs text-[#6B7280]">Create, schedule, and publish articles to the public blog</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setCatModal(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-white border border-gray-200 rounded-lg">
                        <FolderPlus className="h-4 w-4 text-[#FF5500]" /> Categories ({categories.length})
                    </button>
                    <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">
                        <Plus className="h-4 w-4" /> New Article
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden mb-4">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase">
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Flags</th>
                            <th className="px-4 py-3">Views</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                        {posts.data.map((post) => (
                            <tr key={post.id} className="hover:bg-gray-50/50">
                                <td className="px-4 py-3">
                                    <p className="font-bold text-[#202124]">{post.title}</p>
                                    <p className="text-[11px] text-gray-400">/{post.slug}</p>
                                </td>
                                <td className="px-4 py-3">{post.category?.name || '—'}</td>
                                <td className="px-4 py-3">
                                    <Badge variant={post.status === 'published' ? 'success' : post.status === 'scheduled' ? 'info' : 'warning'}>
                                        {post.status}
                                    </Badge>
                                </td>
                                <td className="px-4 py-3 space-x-1">
                                    {post.is_featured && <Badge variant="primary">Featured</Badge>}
                                    {post.is_popular && <Badge variant="purple">Popular</Badge>}
                                </td>
                                <td className="px-4 py-3 font-mono">{post.views_count}</td>
                                <td className="px-4 py-3 text-right space-x-2">
                                    {post.status === 'published' && (
                                        <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="inline-flex p-1.5 text-gray-400 hover:text-[#FF5500]"><ExternalLink className="h-4 w-4" /></a>
                                    )}
                                    {post.status === 'draft' && (
                                        <a href={`/blog/${post.slug}?preview=1`} target="_blank" rel="noreferrer" title="Preview draft" className="inline-flex p-1.5 text-gray-400 hover:text-blue-500"><Eye className="h-4 w-4" /></a>
                                    )}
                                    <button type="button" onClick={() => openEdit(post)} className="inline-flex p-1.5 text-gray-500 hover:text-blue-600"><Pencil className="h-4 w-4" /></button>
                                    <button type="button" onClick={() => confirm(`Delete "${post.title}"?`) && router.delete(`/website-management/blog/posts/${post.id}`)} className="inline-flex p-1.5 text-gray-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <Pagination links={posts.links} />
            </div>

            <Modal isOpen={postModal} onClose={() => setPostModal(false)} title={editing ? 'Edit Blog Article' : 'New Blog Article'} maxWidth="max-w-4xl">
                <form onSubmit={submitPost} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Article Title *</label>
                            <input type="text" required value={postForm.data.title} onChange={(e) => postForm.setData('title', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">URL Slug</label>
                            <input type="text" value={postForm.data.slug} onChange={(e) => postForm.setData('slug', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" placeholder="auto-generated-from-title" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Category</label>
                            <select value={postForm.data.blog_category_id} onChange={(e) => postForm.setData('blog_category_id', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white">
                                <option value="">Uncategorized</option>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Status</label>
                            <select value={postForm.data.status} onChange={(e) => postForm.setData('status', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white">
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                                <option value="scheduled">Scheduled</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Publication Date</label>
                            <input type="datetime-local" value={postForm.data.published_at} onChange={(e) => postForm.setData('published_at', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold mb-1">Short Excerpt</label>
                        <textarea rows={2} value={postForm.data.excerpt} onChange={(e) => postForm.setData('excerpt', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold mb-1">Full Article Content *</label>
                        <RichTextEditor
                            value={postForm.data.content}
                            onChange={(html) => postForm.setData('content', html)}
                            placeholder="Write your full article here…"
                        />
                        {postForm.errors.content && <p className="text-red-500 text-xs mt-1">{postForm.errors.content}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Tags (comma-separated)</label>
                            <input type="text" value={(postForm.data.tags || []).join(', ')} onChange={(e) => postForm.setData('tags', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Featured Image</label>
                            <input type="file" accept="image/*" onChange={(e) => postForm.setData('featured_image_file', e.target.files[0])} className="text-xs" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">SEO Title</label>
                            <input type="text" value={postForm.data.seo_title} onChange={(e) => postForm.setData('seo_title', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">SEO Meta Description</label>
                            <input type="text" value={postForm.data.seo_description} onChange={(e) => postForm.setData('seo_description', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-6">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold">
                            <input type="checkbox" checked={postForm.data.is_featured} onChange={(e) => postForm.setData('is_featured', e.target.checked)} className="rounded text-[#FF5500]" />
                            Featured Post
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold">
                            <input type="checkbox" checked={postForm.data.is_popular} onChange={(e) => postForm.setData('is_popular', e.target.checked)} className="rounded text-[#FF5500]" />
                            Popular Post
                        </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                        <button type="button" onClick={() => setPostModal(false)} className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" disabled={postForm.processing} className="px-5 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">
                            {postForm.processing ? 'Saving...' : 'Save Article'}
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={catModal} onClose={() => setCatModal(false)} title="Blog Categories">
                <div className="space-y-4">
                    <form onSubmit={submitCat} className="flex gap-2">
                        <input type="text" required placeholder="New Category Name" value={catForm.data.name} onChange={(e) => catForm.setData('name', e.target.value)} className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        <button type="submit" className="px-4 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">Add</button>
                    </form>
                    <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg">
                        {categories.map((c) => (
                            <div key={c.id} className="px-3 py-2 flex items-center justify-between text-xs">
                                <span className="font-semibold">{c.name} <span className="text-gray-400">({c.posts_count ?? 0})</span></span>
                                <button type="button" onClick={() => router.delete(`/website-management/blog/categories/${c.id}`)} className="text-red-500 hover:underline">Delete</button>
                            </div>
                        ))}
                    </div>
                </div>
            </Modal>
        </AdminLayout>
    );
}
