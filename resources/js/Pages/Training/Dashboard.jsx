import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { GraduationCap, Users, BookOpen, School, Wallet, Award, CalendarCheck } from 'lucide-react';

export default function Dashboard({ stats, admissionsChart = [], recentStudents = [] }) {
    const cards = [
        ['Total Students', stats.total_students, Users],
        ['Active Courses', stats.active_courses, BookOpen],
        ['Active Batches', stats.active_batches, School],
        ['Pending Fees', Number(stats.pending_fees).toLocaleString(), Wallet],
        ['Monthly Collection', Number(stats.monthly_collection).toLocaleString(), Wallet],
        ['Certificates Issued', stats.certificates_issued, Award],
        ['Today’s Classes', stats.todays_classes, CalendarCheck],
    ];
    return (
        <AdminLayout title="Training Dashboard">
            <Head title="Training Institute Dashboard" />
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-2xl font-black text-[#252D29]">Training Institute Dashboard</h1><p className="text-sm text-gray-500">Live institute operations and enrollment analytics</p></div>
                <Link href="/training/admissions" className="px-4 py-2 bg-[#E87532] text-white rounded-lg text-sm font-bold">New Admission</Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {cards.map(([label, value, Icon]) => (
                    <div key={label} className="bg-white border border-[#E8ECE7] rounded-xl p-4">
                        <Icon className="h-5 w-5 text-[#E87532] mb-3" />
                        <p className="text-2xl font-black text-[#252D29]">{value}</p><p className="text-xs text-gray-500">{label}</p>
                    </div>
                ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white border border-[#E8ECE7] rounded-xl p-5">
                    <h2 className="font-bold text-[#252D29] mb-4">Monthly Admissions</h2>
                    {admissionsChart.map((item) => <div key={item.month} className="flex items-center gap-3 mb-2"><span className="w-16 text-xs text-gray-500">{item.month}</span><div className="flex-1 h-2 bg-gray-100 rounded"><div className="h-2 bg-[#E87532] rounded" style={{width: `${Math.min(100, item.count * 10)}%`}} /></div><b className="text-xs">{item.count}</b></div>)}
                </div>
                <div className="bg-white border border-[#E8ECE7] rounded-xl p-5">
                    <h2 className="font-bold text-[#252D29] mb-4">Recent Students</h2>
                    {recentStudents.length ? recentStudents.map((student) => <Link key={student.id} href="/training/students" className="flex justify-between border-b py-3 text-sm"><span className="font-bold">{student.full_name}</span><span className="text-gray-500">{student.student_id}</span></Link>) : <p className="text-sm text-gray-400">No students registered yet.</p>}
                </div>
            </div>
        </AdminLayout>
    );
}
