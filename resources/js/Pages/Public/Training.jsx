import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, BookOpen, Clock3, Users, X } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

const emptyEnrollment = () => ({
    full_name: '',
    mobile: '',
    email: '',
    date_of_birth: '',
    gender: '',
    permanent_address: '',
    current_address: '',
    guardian_name: '',
    guardian_mobile: '',
    education_qualification: '',
    previous_experience: '',
    batch_id: '',
});

const currency = (amount) => `NPR ${Number(amount || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 })}`;
const duration = (value) => Number(value || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

export default function Training({ courses = [], batches = [], selectedCourseId = null }) {
    const [selectedCourse, setSelectedCourse] = useState(null);
    const autoOpenedCourseId = useRef(null);
    const form = useForm(emptyEnrollment());

    const openEnrollment = (course) => {
        form.reset();
        form.clearErrors();
        setSelectedCourse(course);
    };

    useEffect(() => {
        if (!selectedCourseId || String(autoOpenedCourseId.current) === String(selectedCourseId)) return;
        const course = courses.find((item) => String(item.id) === String(selectedCourseId));
        if (!course) return;
        autoOpenedCourseId.current = selectedCourseId;
        setSelectedCourse(course);
    }, [courses, selectedCourseId]);

    const closeEnrollment = () => {
        if (form.processing) return;
        setSelectedCourse(null);
        form.clearErrors();
    };

    const submit = (event) => {
        event.preventDefault();
        if (!selectedCourse) return;
        form.post(`/training/${selectedCourse.id}/enroll`, {
            onSuccess: () => {
                form.reset();
                setSelectedCourse(null);
            },
        });
    };

    return (
        <PublicLayout>
            <Head title="Training Courses | Gosika Infosys">
                <meta name="description" content="Explore professional training courses and enroll online with Gosika Infosys." />
            </Head>
            <main>
                <section className="bg-gradient-to-br from-[#0F2347] via-[#193566] to-[#25477D] px-4 py-16 text-white sm:py-20">
                    <div className="mx-auto max-w-7xl">
                        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-orange-300">Gosika Training Institute</p>
                        <h1 className="max-w-3xl text-3xl font-black tracking-tight sm:text-5xl">Build practical skills for your next step.</h1>
                        <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">Explore our available courses and enroll online. Our training team will follow up with course and payment details.</p>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="mb-7">
                        <h2 className="text-2xl font-black text-[#0F2347]">Available Courses</h2>
                        <p className="mt-1 text-sm text-slate-600">Choose a course and submit your enrollment details.</p>
                    </div>

                    {courses.length ? (
                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {courses.map((course) => (
                                <article key={course.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                                    {course.cover_image_url ? (
                                        <Link href={`/training/courses/${course.id}`} aria-label={`View ${course.name} details`}>
                                            <img src={course.cover_image_url} alt="" className="h-48 w-full object-cover" />
                                        </Link>
                                    ) : (
                                        <Link href={`/training/courses/${course.id}`} aria-label={`View ${course.name} details`} className="flex h-40 items-center justify-center bg-gradient-to-br from-orange-50 to-blue-50 text-[#FF5500]">
                                            <BookOpen className="h-12 w-12" aria-hidden="true" />
                                        </Link>
                                    )}
                                    <div className="flex flex-1 flex-col p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                {course.category?.name && <p className="text-[11px] font-bold uppercase tracking-wide text-[#FF5500]">{course.category.name}</p>}
                                                <h3 className="mt-1 text-lg font-black text-[#0F2347]"><Link href={`/training/courses/${course.id}`} className="hover:text-[#FF5500]">{course.name}</Link></h3>
                                            </div>
                                            <span className="rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase text-[#D84A00]">{course.level}</span>
                                        </div>
                                        {course.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{course.description}</p>}
                                        <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
                                            <div className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-[#FF5500]" />{duration(course.duration)} {course.duration_unit}</div>
                                            <div className="flex items-center gap-2"><Users className="h-4 w-4 text-[#FF5500]" />{course.total_classes} classes</div>
                                        </div>
                                        <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase text-slate-500">Course fee</p>
                                                <p className="text-base font-black text-[#0F2347]">{currency(course.course_fee)}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Link href={`/training/courses/${course.id}`} className="text-xs font-bold text-[#0F2347] hover:text-[#FF5500]">Details</Link>
                                                <button type="button" onClick={() => openEnrollment(course)} className="inline-flex items-center gap-2 rounded-lg bg-[#FF5500] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#E04B00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] focus-visible:ring-offset-2">
                                                    Enroll now <ArrowRight className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-14 text-center">
                            <BookOpen className="mx-auto h-10 w-10 text-slate-400" />
                            <h3 className="mt-3 text-base font-bold text-[#0F2347]">No courses are open for enrollment right now</h3>
                            <p className="mt-1 text-sm text-slate-600">Please check back later or contact our training team.</p>
                        </div>
                    )}
                </section>
            </main>

            {selectedCourse && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeEnrollment(); }}>
                    <section role="dialog" aria-modal="true" aria-labelledby="public-enrollment-title" className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF5500]">Course enrollment</p>
                                <h2 id="public-enrollment-title" className="mt-1 text-lg font-black text-[#0F2347]">{selectedCourse.name}</h2>
                            </div>
                            <button type="button" onClick={closeEnrollment} aria-label="Close enrollment form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
                        </div>
                        <form onSubmit={submit} className="space-y-5 p-5 sm:p-7">
                            <div className="rounded-xl bg-orange-50 p-4 text-sm text-[#0F2347]">
                                <div className="flex justify-between gap-4"><span>Course fee</span><strong>{currency(selectedCourse.course_fee)}</strong></div>
                                <div className="mt-1 flex justify-between gap-4"><span>Admission fee</span><strong>{currency(selectedCourse.admission_fee)}</strong></div>
                                <p className="mt-3 text-xs leading-5 text-slate-600">No online payment is collected in this form. The training office will contact you about payment and course details.</p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField label="Full name *" name="full_name" value={form.data.full_name} error={form.errors.full_name} onChange={(value) => form.setData('full_name', value)} required />
                                <FormField label="Mobile number *" name="mobile" value={form.data.mobile} error={form.errors.mobile} onChange={(value) => form.setData('mobile', value)} required />
                                <FormField label="Email" name="email" type="email" value={form.data.email} error={form.errors.email} onChange={(value) => form.setData('email', value)} />
                                <FormField label="Date of birth" name="date_of_birth" type="date" value={form.data.date_of_birth} error={form.errors.date_of_birth} onChange={(value) => form.setData('date_of_birth', value)} />
                                <label className="block text-xs font-bold text-slate-700">Gender
                                    <select value={form.data.gender} onChange={(event) => form.setData('gender', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]">
                                        <option value="">Prefer not to say</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                                    </select>
                                </label>
                                <label className="block text-xs font-bold text-slate-700">Preferred batch (optional)
                                    <select value={form.data.batch_id} onChange={(event) => form.setData('batch_id', event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]">
                                        <option value="">Assign me to a batch later</option>
                                        {batches.filter((batch) => batch.course_id === selectedCourse.id && batch.enrolled_students_count < batch.capacity).map((batch) => <option key={batch.id} value={batch.id}>{batch.name} · starts {batch.start_date}</option>)}
                                    </select>
                                    {form.errors.batch_id && <span className="mt-1 block font-normal text-red-600">{form.errors.batch_id}</span>}
                                </label>
                                <FormField label="Guardian name" name="guardian_name" value={form.data.guardian_name} error={form.errors.guardian_name} onChange={(value) => form.setData('guardian_name', value)} />
                                <FormField label="Guardian mobile" name="guardian_mobile" value={form.data.guardian_mobile} error={form.errors.guardian_mobile} onChange={(value) => form.setData('guardian_mobile', value)} />
                                <FormField label="Education qualification" name="education_qualification" value={form.data.education_qualification} error={form.errors.education_qualification} onChange={(value) => form.setData('education_qualification', value)} />
                                <FormField label="Current address" name="current_address" value={form.data.current_address} error={form.errors.current_address} onChange={(value) => form.setData('current_address', value)} />
                                <FormField label="Permanent address" name="permanent_address" value={form.data.permanent_address} error={form.errors.permanent_address} onChange={(value) => form.setData('permanent_address', value)} />
                                <FormField label="Previous experience" name="previous_experience" value={form.data.previous_experience} error={form.errors.previous_experience} onChange={(value) => form.setData('previous_experience', value)} />
                            </div>

                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                                <button type="button" onClick={closeEnrollment} disabled={form.processing} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60">Cancel</button>
                                <button type="submit" disabled={form.processing} className="rounded-lg bg-[#FF5500] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:cursor-not-allowed disabled:opacity-60">{form.processing ? 'Submitting…' : 'Confirm Enrollment'}</button>
                            </div>
                        </form>
                    </section>
                </div>
            )}
        </PublicLayout>
    );
}

function FormField({ label, name, value, error, onChange, type = 'text', required = false }) {
    return (
        <label className="block text-xs font-bold text-slate-700">
            {label}
            <input type={type} name={name} value={value} onChange={(event) => onChange(event.target.value)} required={required} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />
            {error && <span className="mt-1 block font-normal text-red-600">{error}</span>}
        </label>
    );
}
