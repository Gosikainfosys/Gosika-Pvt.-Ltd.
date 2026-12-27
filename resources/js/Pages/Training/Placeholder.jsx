import React from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Placeholder({ title }) {
    return (
        <AdminLayout title={title}>
            <Head title={title} />
            <div className="bg-white border border-[#E8ECE7] rounded-xl p-8">
                <h1 className="text-2xl font-black text-[#252D29]">{title}</h1>
                <p className="mt-2 text-sm text-gray-500">
                    This section is integrated with Training Institute permissions and will be expanded using the shared course and student records.
                </p>
            </div>
        </AdminLayout>
    );
}
