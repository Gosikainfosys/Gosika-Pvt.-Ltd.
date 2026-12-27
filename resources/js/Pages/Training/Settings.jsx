import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Settings({ setting }) {
    const [gradingText, setGradingText] = useState(JSON.stringify(setting.grading_rules || [], null, 2));
    const [eligibilityText, setEligibilityText] = useState(JSON.stringify(setting.certificate_eligibility_rules || {}, null, 2));
    const [jsonError, setJsonError] = useState('');
    const form = useForm({
        student_id_format: setting.student_id_format,
        admission_number_format: setting.admission_number_format,
        certificate_number_format: setting.certificate_number_format,
        default_admission_fee: setting.default_admission_fee,
        minimum_attendance_percentage: setting.minimum_attendance_percentage,
        grading_rules: setting.grading_rules || [],
        certificate_eligibility_rules: setting.certificate_eligibility_rules || {},
    });

    const submit = (event) => {
        event.preventDefault();
        let grading;
        let eligibility;
        try {
            grading = JSON.parse(gradingText || '[]');
            eligibility = JSON.parse(eligibilityText || '{}');
            if (!Array.isArray(grading)) throw new Error('Grading rules must be a JSON array.');
            if (!eligibility || Array.isArray(eligibility) || typeof eligibility !== 'object') throw new Error('Certificate rules must be a JSON object.');
        } catch (error) {
            setJsonError(error.message || 'Settings must be valid JSON.');
            return;
        }
        setJsonError('');
        form.transform((data) => ({ ...data, grading_rules: grading, certificate_eligibility_rules: eligibility }));
        form.put('/training/settings', { preserveScroll: true });
    };

    return (
        <AdminLayout title="Training Settings">
            <Head title="Training Settings" />
            <div className="mb-6"><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Training Settings</h1><p className="text-xs text-[#6B7280]">Configure institute identifiers, fees and completion requirements</p></div>
            <form onSubmit={submit} className="space-y-6">
                <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
                    <h2 className="mb-4 text-sm font-bold text-[#202124]">Numbering & Default Fees</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field label="Student ID Format" help="Use {YEAR} and {NUMBER} placeholders." name="student_id_format" form={form} />
                        <Field label="Admission Number Format" help="Use {YEAR} and {NUMBER} placeholders." name="admission_number_format" form={form} />
                        <Field label="Certificate Number Format" help="Use {YEAR} and {NUMBER} placeholders." name="certificate_number_format" form={form} />
                        <Field label="Default Admission Fee (NPR)" type="number" min="0" step="0.01" name="default_admission_fee" form={form} />
                        <Field label="Minimum Attendance for Certificate (%)" type="number" min="0" max="100" step="0.01" name="minimum_attendance_percentage" form={form} />
                    </div>
                </section>

                <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
                    <h2 className="mb-1 text-sm font-bold text-[#202124]">Grading Rules</h2>
                    <p className="mb-3 text-xs text-gray-500">JSON array sorted from highest minimum score to lowest. Example: <code className="rounded bg-gray-100 px-1">[{'{"minimum":80,"grade":"A"}'}, {'{"minimum":0,"grade":"F"}'}]</code>.</p>
                    <textarea rows="8" value={gradingText} onChange={(event) => setGradingText(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 font-mono text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />
                </section>

                <section className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs">
                    <h2 className="mb-1 text-sm font-bold text-[#202124]">Certificate Eligibility Rules</h2>
                    <p className="mb-3 text-xs text-gray-500">JSON object. Supported rule: <code className="rounded bg-gray-100 px-1">require_fee_clearance</code> (boolean).</p>
                    <textarea rows="5" value={eligibilityText} onChange={(event) => setEligibilityText(event.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 font-mono text-xs focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />
                </section>

                {(jsonError || form.errors.grading_rules || form.errors.certificate_eligibility_rules) && <p className="text-xs text-red-600">{jsonError || form.errors.grading_rules || form.errors.certificate_eligibility_rules}</p>}
                <div className="flex justify-end"><button disabled={form.processing} className="rounded-lg bg-[#FF5500] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Saving…' : 'Save Training Settings'}</button></div>
            </form>
        </AdminLayout>
    );
}

function Field({ label, help, name, form, ...props }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<input {...props} value={form.data[name] ?? ''} onChange={(event) => form.setData(name, event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{help && <span className="mt-1 block text-[10px] font-normal text-gray-500">{help}</span>}{form.errors[name] && <span className="mt-1 block text-[10px] font-normal text-red-600">{form.errors[name]}</span>}</label>;
}
