import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Users, BookOpen, School, Wallet, Award, CalendarCheck, UserPlus } from 'lucide-react';

export default function Dashboard({ stats, admissionsChart = [], recentStudents = [] }) {
    const maxAdmissions = Math.max(1, ...admissionsChart.map((item) => item.count));
    const cards = [
        ['Total Students', stats.total_students, Users, '/training/students'],
        ['New Admissions', stats.new_admissions, UserPlus, '/training/admissions'],
        ['Active Courses', stats.active_courses, BookOpen, '/training/courses'],
        ['Active Batches', stats.active_batches, School, '/training/batches'],
        ['Pending Fees', `NPR ${Number(stats.pending_fees).toLocaleString()}`, Wallet, '/training/fees'],
        ['Monthly Collection', `NPR ${Number(stats.monthly_collection).toLocaleString()}`, Wallet, '/training/fees'],
        ['Certificates Issued', stats.certificates_issued, Award, '/training/certificates'],
        ['Today’s Classes', stats.todays_classes, CalendarCheck, '/training/attendance'],
    ];
    return (
        <AdminLayout title="Training Dashboard">
            <Head title="Training Institute Dashboard" />
            <div className="flex items-center justify-between mb-6">
                <div><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Training Institute Dashboard</h1><p className="text-xs text-[#6B7280]">Live institute operations and enrollment analytics</p></div>
                <Link href="/training/admissions" className="inline-flex items-center justify-center rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E04B00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] focus-visible:ring-offset-2">New Admission</Link>
            </div>
            <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {cards.map(([label, value, Icon, href]) => (
                    <Link key={label} href={href} className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs transition hover:border-[#FFD6C0]">
                        <Icon className="mb-3 h-5 w-5 text-[#FF5500]" />
                        <p className="text-xl font-black text-[#202124]">{value}</p><p className="mt-0.5 text-[11px] font-semibold text-gray-500">{label}</p>
                    </Link>
                ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
                    <h2 className="mb-4 text-sm font-bold text-[#202124]">Monthly Admissions</h2>
                    {admissionsChart.map((item) => <div key={item.month} className="mb-3 flex items-center gap-3"><span className="w-16 text-xs text-gray-500">{item.month}</span><div className="h-2 flex-1 rounded bg-gray-100"><div className="h-2 rounded bg-[#FF5500]" style={{ width: `${(item.count / maxAdmissions) * 100}%` }} /></div><b className="w-6 text-right text-xs">{item.count}</b></div>)}
                </div>
                <div className="rounded-xl border border-[#E5E7EB] bg-white p-5">
                    <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-bold text-[#202124]">Recent Students</h2><Link href="/training/students" className="text-xs font-bold text-[#FF5500]">View all</Link></div>
                    {recentStudents.length ? recentStudents.map((student) => <Link key={student.id} href="/training/students" className="flex justify-between border-b border-gray-100 py-3 text-xs transition hover:bg-gray-50"><span className="font-bold">{student.full_name}</span><span className="font-mono text-gray-500">{student.student_id}</span></Link>) : <p className="py-4 text-center text-xs text-gray-400">No students registered yet.</p>}
                </div>
            </div>
        </AdminLayout>
    );
}
