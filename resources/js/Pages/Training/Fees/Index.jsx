import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import Pagination from '@/Components/Pagination';
import Modal from '@/Components/Modal';
import { CircleDollarSign } from 'lucide-react';

const today = () => new Date().toISOString().slice(0, 10);

export default function Index({ accounts, payments = [] }) {
    const [selectedAccount, setSelectedAccount] = useState(null);
    const form = useForm({ amount: '', payment_date: today(), payment_method: 'cash', reference_no: '', notes: '', idempotency_key: '' });

    const openPayment = (account) => {
        form.reset();
        form.clearErrors();
        form.setData({ amount: '', payment_date: today(), payment_method: 'cash', reference_no: '', notes: '', idempotency_key: '' });
        setSelectedAccount(account);
    };

    const submit = (event) => {
        event.preventDefault();
        const idempotencyKey = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
        form.transform((data) => ({ ...data, idempotency_key: idempotencyKey }));
        form.post(`/training/enrollments/${selectedAccount.enrollment_id}/payments`, {
            onSuccess: () => { form.reset(); setSelectedAccount(null); },
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout title="Fee Management">
            <Head title="Fee Management" />
            <div className="mb-6"><h1 className="text-xl font-black tracking-tight text-[#202124] sm:text-2xl">Fee Management</h1><p className="text-xs text-[#6B7280]">Student fee accounts, balances and payment history</p></div>
            <div className="mb-6 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="border-b border-gray-100 px-5 py-4"><h2 className="text-sm font-bold text-[#202124]">Enrollment Fee Accounts</h2></div>
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs">
                    <thead className="bg-[#F7F8FA]"><tr>{['Student', 'Course', 'Gross Fee', 'Discount', 'Net Payable', 'Paid', 'Balance', 'Status', 'Action'].map((heading) => <th key={heading} className="px-4 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead>
                    <tbody className="divide-y divide-gray-100">{accounts.data.map((account) => (
                        <tr key={account.id} className="transition hover:bg-gray-50/70">
                            <td className="px-4 py-3"><p className="font-bold text-gray-900">{account.enrollment?.student?.full_name}</p><p className="text-[10px] text-gray-500">{account.enrollment?.admission_number}</p></td>
                            <td className="px-4 py-3 text-gray-700">{account.enrollment?.course_snapshot?.name || account.enrollment?.course?.name}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-gray-700">NPR {Number(Number(account.gross_course_fee) + Number(account.admission_fee) + Number(account.additional_charges)).toLocaleString()}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-gray-600">NPR {Number(account.discount).toLocaleString()}</td>
                            <td className="whitespace-nowrap px-4 py-3 font-bold text-gray-800">NPR {Number(account.net_payable).toLocaleString()}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-emerald-700">NPR {Number(account.amount_paid).toLocaleString()}</td>
                            <td className="whitespace-nowrap px-4 py-3 font-bold text-red-600">NPR {Number(account.remaining_balance).toLocaleString()}</td>
                            <td className="px-4 py-3"><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase text-gray-600">{account.status}</span></td>
                            <td className="px-4 py-3">{Number(account.remaining_balance) > 0 && <button type="button" onClick={() => openPayment(account)} className="inline-flex items-center gap-1 rounded-lg bg-[#FF5500] px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-[#E04B00]"><CircleDollarSign className="h-3.5 w-3.5" /> Record Payment</button>}</td>
                        </tr>
                    ))}{!accounts.data.length && <tr><td colSpan="9" className="py-10 text-center text-xs text-gray-400">No student fee accounts found.</td></tr>}</tbody>
                </table></div>
                <Pagination links={accounts.links} />
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xs">
                <div className="border-b border-gray-100 px-5 py-4"><h2 className="text-sm font-bold text-[#202124]">Recent Payments</h2></div>
                <div className="overflow-x-auto"><table className="min-w-full divide-y divide-gray-200 text-xs"><thead className="bg-[#F7F8FA]"><tr>{['Reference', 'Student', 'Date', 'Method', 'Amount', 'Status'].map((heading) => <th key={heading} className="px-5 py-3 text-left font-bold uppercase text-gray-500">{heading}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{payments.map((payment) => <tr key={payment.id}><td className="px-5 py-3 font-mono font-bold">{payment.payment_reference}</td><td className="px-5 py-3">{payment.enrollment?.student?.full_name}</td><td className="px-5 py-3">{payment.payment_date}</td><td className="px-5 py-3 capitalize">{payment.payment_method?.replaceAll('_', ' ')}</td><td className="px-5 py-3 font-bold text-emerald-700">NPR {Number(payment.amount).toLocaleString()}</td><td className="px-5 py-3 uppercase">{payment.status}</td></tr>)}{!payments.length && <tr><td colSpan="6" className="py-8 text-center text-xs text-gray-400">No payments recorded yet.</td></tr>}</tbody></table></div>
            </div>

            <Modal isOpen={Boolean(selectedAccount)} onClose={() => setSelectedAccount(null)} title="Record Student Payment">
                {selectedAccount && <form onSubmit={submit} className="space-y-4">
                    <div className="rounded-xl bg-[#F7F8FA] p-4 text-xs"><p className="font-bold text-gray-900">{selectedAccount.enrollment?.student?.full_name}</p><p className="mt-1 text-gray-500">{selectedAccount.enrollment?.course_snapshot?.name || selectedAccount.enrollment?.course?.name}</p><p className="mt-2 font-bold text-red-600">Outstanding: NPR {Number(selectedAccount.remaining_balance).toLocaleString()}</p></div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Field label="Amount (NPR) *" type="number" min="0.01" max={selectedAccount.remaining_balance} step="0.01" required value={form.data.amount} error={form.errors.amount} onChange={(value) => form.setData('amount', value)} />
                        <Field label="Payment Date *" type="date" required value={form.data.payment_date} error={form.errors.payment_date} onChange={(value) => form.setData('payment_date', value)} />
                        <SelectField label="Payment Method *" value={form.data.payment_method} error={form.errors.payment_method} onChange={(value) => form.setData('payment_method', value)} options={['cash', 'bank_transfer', 'digital_wallet', 'other'].map((item) => [item, item.replaceAll('_', ' ')])} />
                        <Field label="Transaction Reference" value={form.data.reference_no} error={form.errors.reference_no} onChange={(value) => form.setData('reference_no', value)} />
                        <TextArea label="Notes" value={form.data.notes} onChange={(value) => form.setData('notes', value)} />
                    </div>
                    {form.errors.idempotency_key && <p className="text-xs text-red-600">{form.errors.idempotency_key}</p>}
                    <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setSelectedAccount(null)} className="rounded-lg border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50">Cancel</button><button disabled={form.processing} className="rounded-lg bg-[#FF5500] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E04B00] disabled:opacity-60">{form.processing ? 'Saving…' : 'Record Payment'}</button></div>
                </form>}
            </Modal>
        </AdminLayout>
    );
}

function Field({ label, value, onChange, error, ...props }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<input {...props} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" />{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}

function SelectField({ label, value, onChange, options, error }) {
    return <label className="block text-xs font-bold text-gray-700">{label}<select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]"><option value="">Select...</option>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select>{error && <span className="mt-1 block text-[10px] font-normal text-red-600">{error}</span>}</label>;
}

function TextArea({ label, value, onChange }) {
    return <label className="block text-xs font-bold text-gray-700 sm:col-span-2">{label}<textarea rows="2" value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-normal focus:border-[#FF5500] focus:outline-none focus:ring-1 focus:ring-[#FF5500]" /></label>;
}
