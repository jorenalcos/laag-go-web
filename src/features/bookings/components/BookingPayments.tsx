import { useState } from "react";
import { useAuthStore } from "../../auth/store/auth.store";
import { useBookingPayments, useRecordBookingPayment } from "../hooks/useBookings";
import { bookingErrorMessage } from "../utils/bookingError";
import type { PaymentMethod } from "../types/booking.types";

const methods: { value: PaymentMethod; label: string }[] = [
  { value: "CASH", label: "Cash" }, { value: "BANK_TRANSFER", label: "Bank transfer" }, { value: "GCASH", label: "GCash" }, { value: "OTHER", label: "Other" },
];
function money(currency: string, value: string) {
  const amount = Number(value);
  return `${currency} ${Number.isFinite(amount) ? amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : value}`;
}
function localDateTime() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function BookingPayments({ bookingId, cancelled }: { bookingId: string; cancelled: boolean }) {
  const canRead = useAuthStore((state) => state.hasPermission("booking:payment:read"));
  const canRecord = useAuthStore((state) => state.hasPermission("booking:payment:record"));
  const query = useBookingPayments(bookingId, canRead);
  const record = useRecordBookingPayment();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [paidAt, setPaidAt] = useState(localDateTime);
  const [referenceNo, setReferenceNo] = useState("");
  const [notes, setNotes] = useState("");
  if (!canRead) return null;
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0 || !paidAt) return;
    record.mutate({ id: bookingId, payload: { amount: numeric, method, paidAt: new Date(paidAt).toISOString(), referenceNo: referenceNo.trim() || null, notes: notes.trim() || null } }, { onSuccess: () => { setAmount(""); setReferenceNo(""); setNotes(""); } });
  }

  return <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Payments</h2><p className="mt-1 text-sm text-slate-500">Recorded manual payments and outstanding balance.</p></div>{query.isError && <button type="button" onClick={() => void query.refetch()} className="text-sm font-medium text-teal-700">Retry</button>}</div>
    {query.isLoading ? <p className="mt-5 text-sm text-slate-500">Loading payments…</p> : query.isError ? <p role="alert" className="mt-4 text-sm text-rose-700">{bookingErrorMessage(query.error, "Unable to load payment information.")}</p> : query.data && <>
      <dl className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs font-semibold uppercase text-slate-400">Booking total</dt><dd className="mt-1 font-bold text-slate-900">{money(query.data.currency, query.data.bookingTotal)}</dd></div><div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs font-semibold uppercase text-slate-400">Amount paid</dt><dd className="mt-1 font-bold text-slate-900">{money(query.data.currency, query.data.totalPaid)}</dd></div><div className="rounded-lg bg-slate-50 p-3"><dt className="text-xs font-semibold uppercase text-slate-400">Remaining balance</dt><dd className="mt-1 font-bold text-slate-900">{money(query.data.currency, query.data.balance)}</dd></div></dl>
      {record.isSuccess && <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Payment recorded successfully.</p>}
      {canRecord && !cancelled && Number(query.data.balance) > 0 && <form onSubmit={submit} className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
        <h3 className="sm:col-span-2 text-sm font-semibold text-slate-800">Record payment</h3>
        <label className="text-sm text-slate-700">Amount<input aria-label="Payment amount" type="number" min="0.01" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-700">Payment method<select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2">{methods.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="text-sm text-slate-700">Payment date<input aria-label="Payment date" type="datetime-local" required value={paidAt} onChange={(e) => setPaidAt(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-700">Reference number (optional)<input value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} maxLength={120} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
        <label className="text-sm text-slate-700 sm:col-span-2">Internal notes (optional)<textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} rows={2} className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" /></label>
        {record.isError && <p role="alert" className="sm:col-span-2 text-sm text-rose-700">{bookingErrorMessage(record.error, "Unable to record payment.")}</p>}
        <div className="sm:col-span-2"><button type="submit" disabled={record.isPending || !amount || Number(amount) <= 0} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{record.isPending ? "Recording…" : "Record payment"}</button></div>
      </form>}
      {cancelled && <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-500">Payments cannot be recorded for a cancelled booking.</p>}
      <div className="mt-5 border-t border-slate-100 pt-4"><h3 className="text-sm font-semibold text-slate-800">Payment history</h3>{query.data.payments.length === 0 ? <p className="mt-3 text-sm text-slate-500">No payments have been recorded.</p> : <ul className="mt-3 divide-y divide-slate-100">{query.data.payments.map((payment) => <li key={payment.id} className="py-3"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-semibold text-slate-900">{money(payment.currency, payment.amount)} · {payment.method.replaceAll("_", " ")}</p><p className="mt-1 text-xs text-slate-500">{new Date(payment.paidAt).toLocaleString("en-PH")} · recorded by {payment.RecordedBy.name}</p>{payment.referenceNo && <p className="mt-1 text-xs text-slate-600">Reference: {payment.referenceNo}</p>}{payment.notes && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{payment.notes}</p>}</div><span className={`rounded-full px-2 py-1 text-xs font-semibold ${payment.status === "RECORDED" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{payment.status}</span></div></li>)}</ul>}</div>
    </>}
  </section>;
}
