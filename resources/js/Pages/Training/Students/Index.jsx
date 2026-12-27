import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';

export default function Index({ students, filters = {} }) {
    const [open,setOpen]=useState(false);
    const {data,setData,post,processing,errors,reset}=useForm({full_name:'',mobile:'',email:'',gender:'',status:'active',education_qualification:'',guardian_name:''});
    const submit=e=>{e.preventDefault();post('/training/students',{onSuccess:()=>{reset();setOpen(false)}})};
    return <AdminLayout title="Students"><Head title="Student Management"/>
      <div className="flex justify-between mb-5"><div><h1 className="text-2xl font-black">Student Management</h1><p className="text-sm text-gray-500">Central student directory and profiles</p></div><button onClick={()=>setOpen(true)} className="px-4 py-2 bg-[#E87532] text-white rounded-lg text-sm font-bold">Register Student</button></div>
      <div className="bg-white border rounded-xl overflow-hidden"><table className="w-full text-sm"><thead className="bg-[#F7F7F3]"><tr><th className="p-3 text-left">Student ID</th><th className="p-3 text-left">Name</th><th className="p-3 text-left">Mobile</th><th className="p-3 text-left">Status</th></tr></thead><tbody>{students.data.map(s=><tr key={s.id} className="border-t"><td className="p-3 font-bold">{s.student_id}</td><td className="p-3">{s.full_name}</td><td className="p-3">{s.mobile}</td><td className="p-3">{s.status}</td></tr>)}</tbody></table>{!students.data.length&&<p className="p-8 text-center text-gray-400">No students registered yet.</p>}</div><Pagination data={students}/>
      <Modal show={open} onClose={()=>setOpen(false)} title="Register Student"><form onSubmit={submit} className="grid md:grid-cols-2 gap-4">{['full_name','mobile','email','gender','education_qualification','guardian_name'].map(key=><label key={key} className="text-xs font-bold capitalize">{key.replaceAll('_',' ')}<input className="mt-1 w-full border rounded-lg px-3 py-2" value={data[key]} onChange={e=>setData(key,e.target.value)} />{errors[key]&&<span className="text-red-600">{errors[key]}</span>}</label>)}<div className="md:col-span-2 flex justify-end"><button disabled={processing} className="px-4 py-2 bg-[#E87532] text-white rounded-lg text-sm font-bold">Register</button></div></form></Modal>
    </AdminLayout>
}
