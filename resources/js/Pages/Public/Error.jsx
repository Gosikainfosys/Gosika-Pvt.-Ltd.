import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';

export default function Error({ status = 404 }) {
    const title = status === 404
        ? 'Page not found'
        : status === 403
            ? 'Access denied'
            : 'The website is temporarily unavailable';

    return (
        <PublicLayout>
            <section className="min-h-[55vh] flex items-center">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <p className="text-sm font-black tracking-widest text-[#FF5500]">{status}</p>
                    <h1 className="mt-3 text-3xl sm:text-5xl font-black text-[#0F2347]">{title}</h1>
                    <p className="mt-4 text-slate-600">
                        The requested page could not be found or is not available.
                    </p>
                    <Link
                        href="/"
                        className="mt-7 inline-flex px-6 py-3 rounded-full bg-[#0F2347] text-white text-sm font-bold"
                    >
                        Return to Homepage
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}
