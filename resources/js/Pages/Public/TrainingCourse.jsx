import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, BookOpen, Clock3, GraduationCap, Users } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

const currency = (amount) => `NPR ${Number(amount || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 })}`;
const duration = (value) => Number(value || 0).toLocaleString('en-NP', { maximumFractionDigits: 2 });

export default function TrainingCourse({ course }) {
    const details = [
        ['Duration', `${duration(course.duration)} ${course.duration_unit}`],
        ['Total classes', course.total_classes || 0],
        ['Class duration', `${course.class_duration_minutes || 0} minutes`],
        ['Training hours', course.total_training_hours || 0],
        ['Course level', course.level],
        ['Course code', course.course_code],
    ];

    return (
        <PublicLayout>
            <Head title={`${course.name} | Training Courses`}>
                <meta name="description" content={course.description || `Explore ${course.name} and enroll online with Gosika Infosys.`} />
            </Head>
            <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Link href="/training" className="inline-flex items-center gap-2 text-sm font-bold text-[#0F2347] hover:text-[#FF5500]">
                    <ArrowLeft className="h-4 w-4" /> All training courses
                </Link>

                <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <article>
                        {course.cover_image_url ? (
                            <img src={course.cover_image_url} alt={`${course.name} course cover`} className="h-56 w-full rounded-2xl object-cover sm:h-80" />
                        ) : (
                            <div className="flex h-56 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 to-blue-50 text-[#FF5500] sm:h-80">
                                <BookOpen className="h-16 w-16" aria-hidden="true" />
                            </div>
                        )}
                        <div className="mt-6">
                            <div className="flex flex-wrap items-center gap-2">
                                {course.category?.name && <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold uppercase text-[#D84A00]">{course.category.name}</span>}
                                <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase text-[#0F2347]">{course.level}</span>
                            </div>
                            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0F2347] sm:text-4xl">{course.name}</h1>
                            {course.description && <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">{course.description}</p>}
                        </div>

                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                            {details.map(([label, value], index) => (
                                <div key={label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#FF5500]">
                                        {index === 0 ? <Clock3 className="h-5 w-5" /> : index === 1 ? <Users className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
                                    </span>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
                                        <p className="mt-0.5 text-sm font-bold text-[#0F2347]">{value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 space-y-7">
                            <DetailSection title="Course objectives" content={course.objectives} />
                            <DetailSection title="Prerequisites" content={course.prerequisites} />
                            <DetailSection title="Minimum enrollment requirements" content={course.minimum_enrollment_requirements} />
                            <DetailSection title="Practical requirements" content={course.practical_requirements} />
                        </div>
                    </article>

                    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Course fee</p>
                        <p className="mt-1 text-2xl font-black text-[#0F2347]">{currency(course.course_fee)}</p>
                        <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-sm">
                            <span className="text-slate-600">Admission fee</span>
                            <strong className="text-[#0F2347]">{currency(course.admission_fee)}</strong>
                        </div>
                        <Link href={`/training?course=${course.id}`} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF5500] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#E04B00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] focus-visible:ring-offset-2">
                            Enroll in this course <ArrowRight className="h-4 w-4" />
                        </Link>
                        <p className="mt-3 text-center text-xs leading-5 text-slate-500">No online payment is collected during enrollment. Our training office will follow up with you.</p>
                    </aside>
                </div>
            </main>
        </PublicLayout>
    );
}

function DetailSection({ title, content }) {
    if (!content) return null;
    return (
        <section>
            <h2 className="text-lg font-black text-[#0F2347]">{title}</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">{content}</p>
        </section>
    );
}
