import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { BookOpen, Users } from 'lucide-react';

export default function Placeholder({ title }) {
    return (
        <AdminLayout title={title}>
            <Head title={title} />
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xs sm:p-8">
                <h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">{title}</h1>
                <p className="mt-2 max-w-2xl text-xs leading-5 text-[#6B7280]">
                    This workflow is not available yet. Use the existing course and student registers while this section is being completed.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                    <Link href="/training/courses" className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 transition hover:border-[#FF5500] hover:text-[#FF5500]"><BookOpen className="h-4 w-4" /> Course Management</Link>
                    <Link href="/training/students" className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 transition hover:border-[#FF5500] hover:text-[#FF5500]"><Users className="h-4 w-4" /> Student Management</Link>
                </div>
            </div>
        </AdminLayout>
    );
}
