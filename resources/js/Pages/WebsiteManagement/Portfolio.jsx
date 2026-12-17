import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Modal from '@/Components/Modal';
import Badge from '@/Components/Badge';
import RichTextEditor from '@/Components/RichTextEditor';
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';

export default function Portfolio({ projects = [], omsProjects = [] }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        project_name: '',
        slug: '',
        client_name: '',
        project_type: '',
        category: '',
        description: '',
        technologies: [],
        project_url: '',
        completion_date: '',
        is_featured: false,
        status: 'published',
        display_order: 0,
        oms_project_id: '',
        thumbnail_file: null,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (p) => {
        setEditing(p);
        form.setData({
            project_name: p.project_name || '',
            slug: p.slug || '',
            client_name: p.client_name || '',
            project_type: p.project_type || '',
            category: p.category || '',
            description: p.description || '',
            technologies: p.technologies || [],
            project_url: p.project_url || '',
            completion_date: p.completion_date ? p.completion_date.slice(0, 10) : '',
            is_featured: !!p.is_featured,
            status: p.status || 'published',
            display_order: p.display_order || 0,
            oms_project_id: p.oms_project_id || '',
            thumbnail_file: null,
        });
        setModalOpen(true);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = editing ? `/website-management/portfolio/${editing.id}` : '/website-management/portfolio';
        form.post(url, { forceFormData: true, onSuccess: () => setModalOpen(false) });
    };

    return (
        <AdminLayout title="Portfolio / Our Work">
            <Head title="Portfolio Management" />

            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-black text-[#202124]">Portfolio / Our Work</h1>
                    <p className="text-xs text-[#6B7280]">Showcase completed client projects on the public portfolio</p>
                </div>
                <button onClick={openCreate} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">
                    <Plus className="h-4 w-4" /> Add Portfolio Item
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {projects.map((p) => (
                    <div key={p.id} className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden flex flex-col justify-between">
                        <div>
                            <div className="h-36 bg-gray-100 overflow-hidden">
                                {p.thumbnail_url ? (
                                    <img src={p.thumbnail_url} alt={p.project_name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400">No Thumbnail</div>
                                )}
                            </div>
                            <div className="p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <Badge variant={p.status === 'published' ? 'success' : 'warning'}>{p.status}</Badge>
                                    {p.category && <span className="text-[11px] font-semibold text-gray-500">{p.category}</span>}
                                </div>
                                <h3 className="text-sm font-bold text-[#202124]">{p.project_name}</h3>
                                <p className="text-[11px] text-gray-500 mb-2">
                                    {{
                                        company_product: 'Company product',
                                        demonstration: 'Demonstration project',
                                        client_project: 'Completed client work',
                                    }[p.project_type] || 'Type not classified'}
                                </p>
                                <p className="text-xs text-gray-600 line-clamp-2">{p.description}</p>
                            </div>
                        </div>
                        <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-[11px] text-gray-400">{p.oms_project ? `OMS: ${p.oms_project.code}` : ''}</span>
                            <div className="flex gap-1">
                                {p.status === 'published' && (
                                    <a href={`/portfolio/${p.slug}`} target="_blank" rel="noreferrer" className="p-1.5 text-gray-400 hover:text-[#FF5500]"><ExternalLink className="h-4 w-4" /></a>
                                )}
                                <button type="button" onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-blue-600"><Pencil className="h-4 w-4" /></button>
                                <button type="button" onClick={() => confirm(`Delete "${p.project_name}"?`) && router.delete(`/website-management/portfolio/${p.id}`)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Portfolio Project' : 'Add Portfolio Project'} maxWidth="max-w-3xl">
                <form onSubmit={submit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Project Name *</label>
                            <input type="text" required value={form.data.project_name} onChange={(e) => form.setData('project_name', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Client Name</label>
                            <input type="text" value={form.data.client_name} onChange={(e) => form.setData('client_name', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Portfolio item type</label>
                            <select value={form.data.project_type} onChange={(e) => form.setData('project_type', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white">
                                <option value="">Not classified</option>
                                <option value="company_product">GOSIKA company product</option>
                                <option value="demonstration">Demonstration project</option>
                                <option value="client_project">Completed client work</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Category</label>
                            <input type="text" value={form.data.category} onChange={(e) => form.setData('category', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" placeholder="e.g. ERP & Business Systems" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Completion Date</label>
                            <input type="date" value={form.data.completion_date} onChange={(e) => form.setData('completion_date', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Status</label>
                            <select value={form.data.status} onChange={(e) => form.setData('status', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white">
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold mb-1">Description</label>
                        <RichTextEditor
                            value={form.data.description}
                            onChange={(html) => form.setData('description', html)}
                            placeholder="Describe the project, challenge, and outcome…"
                        />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Technologies (comma-separated)</label>
                            <input type="text" value={(form.data.technologies || []).join(', ')} onChange={(e) => form.setData('technologies', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Project URL</label>
                            <input type="text" value={form.data.project_url} onChange={(e) => form.setData('project_url', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Link to Internal OMS Project (Optional)</label>
                            <select value={form.data.oms_project_id} onChange={(e) => form.setData('oms_project_id', e.target.value)} className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white">
                                <option value="">None</option>
                                {omsProjects.map((op) => <option key={op.id} value={op.id}>{op.code} - {op.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Thumbnail Image</label>
                            <input type="file" accept="image/*" onChange={(e) => form.setData('thumbnail_file', e.target.files[0])} className="text-xs" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                        <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" disabled={form.processing} className="px-5 py-2 text-xs font-bold text-white bg-[#FF5500] rounded-lg">Save</button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
