import React,{useState} from 'react';
import {Head,useForm} from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
export default function Index({enrollments,students=[],courses=[],batches=[]}) {
 const [open,setOpen]=useState(false); const {data,setData,post,processing,errors,reset}=useForm({student_id:'',course_id:'',batch_id:'',enrollment_date:new Date().toISOString().slice(0,10),initial_payment:0,payment_method:'cash',course_fee:'',admission_fee:''});
 const submit=e=>{e.preventDefault();post('/training/admissions',{onSuccess:()=>{reset();setOpen(false)}})};
 return <AdminLayout title="Admissions"><Head title="Admissions"/>
 <div className="flex justify-between mb-5"><div><h1 className="text-2xl font-black">Admissions & Enrollment</h1><p className="text-sm text-gray-500">Convert inquiries and enroll students into batches</p></div><button onClick={()=>setOpen(true)} className="px-4 py-2 bg-[#E87532] text-white rounded-lg text-sm font-bold">New Admission</button></div>
 <div className="bg-white border rounded-xl overflow-hidden"><table className="w-full text-sm"><thead className="bg-[#F7F7F3]"><tr><th className="p-3 text-left">Admission</th><th className="p-3 text-left">Student</th><th className="p-3 text-left">Course</th><th className="p-3 text-left">Status</th></tr></thead><tbody>{enrollments.data.map(e=><tr key={e.id} className="border-t"><td className="p-3 font-bold">{e.admission_number}</td><td className="p-3">{e.student?.full_name}</td><td className="p-3">{e.course?.name}</td><td className="p-3">{e.status}</td></tr>)}</tbody></table>{!enrollments.data.length&&<p className="p-8 text-center text-gray-400">No admissions yet.</p>}</div><Pagination data={enrollments}/>
 <Modal show={open} onClose={()=>setOpen(false)} title="Create Admission"><form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
  <label className="text-xs font-bold">Student<select className="mt-1 w-full border rounded-lg px-3 py-2" value={data.student_id} onChange={e=>setData('student_id',e.target.value)}><option value="">Select student</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name} — {s.student_id}</option>)}</select></label>
  <label className="text-xs font-bold">Course<select className="mt-1 w-full border rounded-lg px-3 py-2" value={data.course_id} onChange={e=>{setData('course_id',e.target.value);const c=courses.find(x=>String(x.id)==e.target.value);if(c){setData('course_fee',c.course_fee);setData('admission_fee',c.admission_fee)}}}><option value="">Select course</option>{courses.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
  <label className="text-xs font-bold">Batch<select className="mt-1 w-full border rounded-lg px-3 py-2" value={data.batch_id} onChange={e=>setData('batch_id',e.target.value)}><option value="">Select batch</option>{batches.filter(b=>String(b.course_id)==data.course_id).map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
  <label className="text-xs font-bold">Enrollment Date<input type="date" className="mt-1 w-full border rounded-lg px-3 py-2" value={data.enrollment_date} onChange={e=>setData('enrollment_date',e.target.value)} /></label>
  {['course_fee','admission_fee','initial_payment'].map(key=><label key={key} className="text-xs font-bold capitalize">{key.replaceAll('_',' ')}<input type="number" className="mt-1 w-full border rounded-lg px-3 py-2" value={data[key]} onChange={e=>setData(key,e.target.value)} /></label>)}
  {Object.entries(errors).map(([k,v])=><p key={k} className="md:col-span-2 text-xs text-red-600">{v}</p>)}
  <div className="md:col-span-2 flex justify-end"><button disabled={processing} className="px-4 py-2 bg-[#E87532] text-white rounded-lg text-sm font-bold">Confirm Enrollment</button></div>
 </form></Modal></AdminLayout>
}
