import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { Plus } from 'lucide-react';

export default function Index({ courses, categories = [], filters = {} }) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, put, processing, errors, reset } = useForm({
        course_code: '', name: '', course_category_id: '', level: 'beginner', description: '',
        duration: 1, duration_unit: 'months', total_classes: 0, class_duration_minutes: 60,
        total_training_hours: 0, course_fee: 0, admission_fee: 500, status: 'active',
    });
    const submit = (e) => { e.preventDefault(); post('/training/courses', { onSuccess: () => { reset(); setOpen(false); } }); };
    return (
        <AdminLayout title="Courses">
            <Head title="Course Management" />
            <div className="flex justify-between mb-5"><div><h1 className="text-2xl font-black">Course Management</h1><p className="text-sm text-gray-500">Create and maintain dynamic training courses</p></div><button onClick={() => setOpen(true)} className="h-10 px-4 bg-[#E87532] text-white rounded-lg text-sm font-bold flex items-center gap-2"><Plus className="h-4 w-4" />New Course</button></div>
            <div className="bg-white border border-[#E8ECE7] rounded-xl overflow-hidden">
                <table className="w-full text-sm"><thead className="bg-[#F7F7F3]"><tr><th className="p-3 text-left">Code</th><th className="p-3 text-left">Course</th><th className="p-3 text-left">Duration</th><th className="p-3 text-right">Fee</th><th className="p-3 text-left">Status</th></tr></thead><tbody>{courses.data.map(course => <tr key={course.id} className="border-t"><td className="p-3 font-bold">{course.course_code}</td><td className="p-3">{course.name}</td><td className="p-3">{course.duration} {course.duration_unit}</td><td className="p-3 text-right">{Number(course.course_fee).toLocaleString()}</td><td className="p-3">{course.status}</td></tr>)}</tbody></table>
                {!courses.data.length && <p className="p-8 text-center text-sm text-gray-400">No courses created yet.</p>}
            </div>
            <Pagination data={courses} />
            <Modal show={open} onClose={() => setOpen(false)} title="Create Course">
                <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
                    <Field label="Course Code" value={data.course_code} onChange={v=>setData('course_code',v)} error={errors.course_code}/>
                    <Field label="Course Name" value={data.name} onChange={v=>setData('name',v)} error={errors.name}/>
                    <label className="text-xs font-bold">Category<select className="mt-1 w-full border rounded-lg px-3 py-2" value={data.course_category_id} onChange={e=>setData('course_category_id',e.target.value)}><option value="">Select category</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                    <Field label="Duration" type="number" value={data.duration} onChange={v=>setData('duration',v)} />
                    <label className="text-xs font-bold">Duration Unit<select className="mt-1 w-full border rounded-lg px-3 py-2" value={data.duration_unit} onChange={e=>setData('duration_unit',e.target.value)}><option>days</option><option>weeks</option><option>months</option></select></label>
                    <Field label="Total Classes" type="number" value={data.total_classes} onChange={v=>setData('total_classes',v)} />
                    <Field label="Class Duration (minutes)" type="number" value={data.class_duration_minutes} onChange={v=>setData('class_duration_minutes',v)} />
                    <Field label="Training Hours" type="number" value={data.total_training_hours} onChange={v=>setData('total_training_hours',v)} />
                    <Field label="Course Fee" type="number" value={data.course_fee} onChange={v=>setData('course_fee',v)} />
                    <Field label="Admission Fee" type="number" value={data.admission_fee} onChange={v=>setData('admission_fee',v)} />
                    <label className="md:col-span-2 text-xs font-bold">Description<textarea className="mt-1 w-full border rounded-lg px-3 py-2" value={data.description} onChange={e=>setData('description',e.target.value)} /></label>
                    <div className="md:col-span-2 flex justify-end gap-2"><button type="button" onClick={()=>setOpen(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button><button disabled={processing} className="px-4 py-2 bg-[#E87532] text-white rounded-lg text-sm font-bold">Create Course</button></div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
function Field({label,type='text',value,onChange,error}) { return <label className="text-xs font-bold">{label}<input type={type} className="mt-1 w-full border rounded-lg px-3 py-2" value={value} onChange={e=>onChange(e.target.value)} />{error&&<span className="text-red-600">{error}</span>}</label>; }
