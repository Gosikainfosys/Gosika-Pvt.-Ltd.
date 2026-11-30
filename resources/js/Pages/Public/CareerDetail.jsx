import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { ArrowLeft, MapPin, Briefcase, Calendar, Upload } from 'lucide-react';

export default function CareerDetail({ job }) {
    const form = useForm({
        applicant_name: '',
        email: '',
        phone: '',
        cv: null,
        cover_letter: '',
        website_url_hp: '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(`/careers/${job.slug}/apply`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <PublicLayout>
            <section className="bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#FFF7ED] py-12 border-b border-slate-100">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Link href="/careers" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2347] hover:text-[#FF5500] mb-4">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>All Open Positions</span>
                    </Link>
                    <h1 className="text-2xl sm:text-4xl font-black text-[#0F2347] mb-3">{job.title}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-medium">
                        {job.department_name && <span className="px-2.5 py-1 rounded-full bg-[#FFF0E8] text-[#FF5500] font-bold">{job.department_name}</span>}
                        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#FF5500]" /> {job.location}</span>
                        <span className="inline-flex items-center gap-1 uppercase"><Briefcase className="h-3.5 w-3.5 text-[#FF5500]" /> {job.employment_type?.replace('_', ' ')}</span>
                        {job.application_deadline && (
                            <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-[#FF5500]" /> Deadline: {new Date(job.application_deadline).toLocaleDateString()}</span>
                        )}
                    </div>
                </div>
            </section>

            <section className="py-12 bg-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
                    <div className="lg:col-span-7 space-y-6">
                        <div>
                            <h2 className="text-lg font-black text-[#0F2347] mb-2">Job Description</h2>
                            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{job.description}</div>
                        </div>
                        {job.requirements && (
                            <div>
                                <h2 className="text-lg font-black text-[#0F2347] mb-2">Requirements</h2>
                                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{job.requirements}</div>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-5">
                        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6">
                            <h3 className="text-lg font-black text-[#0F2347] mb-1">Apply for this Position</h3>
                            <p className="text-xs text-slate-500 mb-4">Submit your details and CV (PDF/DOC/DOCX, max 5MB).</p>

                            <form onSubmit={submit} className="space-y-3">
                                <input type="text" name="website_url_hp" value={form.data.website_url_hp} onChange={(e) => form.setData('website_url_hp', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />
                                <div>
                                    <label className="block text-xs font-bold text-[#0F2347] mb-1">Full Name *</label>
                                    <input type="text" required value={form.data.applicant_name} onChange={(e) => form.setData('applicant_name', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                    {form.errors.applicant_name && <p className="text-xs text-red-600 mt-1">{form.errors.applicant_name}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#0F2347] mb-1">Email *</label>
                                    <input type="email" required value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                    {form.errors.email && <p className="text-xs text-red-600 mt-1">{form.errors.email}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#0F2347] mb-1">Phone Number *</label>
                                    <input type="text" required value={form.data.phone} onChange={(e) => form.setData('phone', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" />
                                    {form.errors.phone && <p className="text-xs text-red-600 mt-1">{form.errors.phone}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#0F2347] mb-1">CV / Resume *</label>
                                    <label className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-[#FF5500] text-xs font-semibold text-slate-600">
                                        <Upload className="h-4 w-4 text-[#FF5500]" />
                                        <span>{form.data.cv ? form.data.cv.name : 'Choose PDF, DOC, or DOCX'}</span>
                                        <input type="file" accept=".pdf,.doc,.docx" required onChange={(e) => form.setData('cv', e.target.files[0])} className="hidden" />
                                    </label>
                                    {form.errors.cv && <p className="text-xs text-red-600 mt-1">{form.errors.cv}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[#0F2347] mb-1">Cover Letter</label>
                                    <textarea rows={3} value={form.data.cover_letter} onChange={(e) => form.setData('cover_letter', e.target.value)} className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl" placeholder="Why are you a great fit?" />
                                </div>
                                <button type="submit" disabled={form.processing} className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FF8A00] text-white text-sm font-bold shadow-sm hover:shadow-md transition">
                                    {form.processing ? 'Submitting Application...' : 'Submit Application'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
