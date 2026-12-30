import { useState } from "react";
import { ArrowLeft, CalendarDays, Mail, Pencil, UserRound } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { useAuthStore } from "../../auth/store/auth.store";
import { useBooking, useChangeBookingStatus, useUpdateBooking } from "../hooks/useBookings";
import { bookingErrorMessage } from "../utils/bookingError";
import BookingPayments from "../components/BookingPayments";

import type { BookingStatus } from "../types/booking.types";

const transitions: Record<BookingStatus, BookingStatus[]> = {
  PENDING_CONFIRMATION: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};
const labels: Record<BookingStatus, string> = {
  PENDING_CONFIRMATION: "Pending confirmation",
  CONFIRMED: "Confirm booking",
  COMPLETED: "Mark completed",
  CANCELLED: "Cancel booking",
};
function date(value: string | null) {
  if (!value) return "Not recorded";
  return new Date(value).toLocaleString("en-PH", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}
function money(currency: string, value: string | null) {
  if (value === null) return "Not set";
  const number = Number(value);
  return Number.isFinite(number) ? `${currency} ${number.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : `${currency} ${value}`;
}

export default function BookingDetailsPage() {
  const { id = "" } = useParams();
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState("");
  const [confirmStatus, setConfirmStatus] = useState<BookingStatus | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canRead = hasPermission("booking:read");
  const canUpdate = hasPermission("booking:update");
  const query = useBooking(id);
  const update = useUpdateBooking();
  const changeStatus = useChangeBookingStatus();
  const booking = query.data;
  const created = location.state !== null && typeof location.state === "object" && "created" in location.state && location.state.created === true;

  if (!canRead) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">You donâ€™t have permission to view bookings.</div>;
  if (query.isLoading) return <div className="flex min-h-64 items-center justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" /></div>;
  if (query.isError || !booking) return <div className="rounded-xl border border-slate-200 bg-white p-8 text-center"><h1 className="font-semibold text-slate-900">Unable to load booking</h1><p role="alert" className="mt-2 text-sm text-red-600">{bookingErrorMessage(query.error, "Booking not found.")}</p><button type="button" onClick={() => void query.refetch()} className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm text-white">Try again</button></div>;

  const actions = canUpdate ? transitions[booking.status] : [];
  const error = update.isError ? bookingErrorMessage(update.error, "Unable to update booking.") : changeStatus.isError ? bookingErrorMessage(changeStatus.error, "Unable to change booking status.") : "";
  function saveNotes(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    update.mutate({ id, payload: { internalNotes: notes.trim() || null } }, { onSuccess: () => setEditingNotes(false) });
  }
  function performStatusChange() {
    if (!confirmStatus) return;
    changeStatus.mutate({ id, status: confirmStatus }, { onSettled: () => setConfirmStatus(null) });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><button type="button" onClick={() => navigate("/admin/bookings")} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700"><ArrowLeft size={16} /> Bookings</button><div className="flex flex-wrap items-center gap-3"><h1 className="break-all text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Booking {booking.id}</h1><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">{booking.status.replaceAll("_", " ")}</span></div><p className="mt-2 text-sm text-slate-500">Created {date(booking.createdAt)}</p></div>{canUpdate && actions.length > 0 && <div className="flex flex-wrap gap-2">{actions.map((status) => <button key={status} type="button" disabled={changeStatus.isPending} onClick={() => setConfirmStatus(status)} className={`h-10 rounded-lg border px-4 text-sm font-semibold disabled:opacity-50 ${status === "CANCELLED" ? "border-rose-200 text-rose-700 hover:bg-rose-50" : "border-teal-200 text-teal-800 hover:bg-teal-50"}`}>{labels[status]}</button>)}</div>}</header>

      {created && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Booking created in pending confirmation.</p>}
      {changeStatus.isSuccess && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Booking status updated.</p>}
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-col justify-between gap-5 sm:flex-row"><div><div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><UserRound size={17} className="text-teal-700" /> Inquiry customer</div><p className="mt-3 text-lg font-semibold text-slate-900">{booking.Inquiry.guestName}</p><p className="mt-1 flex items-center gap-2 text-sm text-slate-500"><Mail size={15} /> {booking.Inquiry.guestEmail}</p>{booking.Inquiry.guestPhone && <p className="mt-1 text-sm text-slate-500">{booking.Inquiry.guestPhone}</p>}</div><div className="grid gap-2 text-sm text-slate-600"><p>Inquiry: <span className="break-all font-medium text-slate-800">{booking.inquiryId}</span></p><p>Inquiry status: <span className="font-medium text-slate-800">{booking.Inquiry.status.replaceAll("_", " ")}</span></p><p>Guests: <span className="font-medium text-slate-800">{booking.Inquiry.guestCount}</span></p><p className="flex items-center gap-2"><CalendarDays size={15} /> Travel: {date(booking.Inquiry.startDate)}</p></div></div></section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div><h2 className="font-semibold text-slate-900">Booking financials</h2><p className="mt-1 text-sm text-slate-500">Quotation v{booking.Quotation.version} Â· {booking.quotationId}</p></div></div><dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><div><dt className="text-xs font-semibold uppercase text-slate-400">Agreed total</dt><dd className="mt-1 text-lg font-bold text-slate-900">{money(booking.currency, booking.agreedTotal)}</dd></div><div><dt className="text-xs font-semibold uppercase text-slate-400">Provider cost</dt><dd className="mt-1 font-semibold text-slate-800">{money(booking.currency, booking.providerCost)}</dd></div><div><dt className="text-xs font-semibold uppercase text-slate-400">Required deposit</dt><dd className="mt-1 font-semibold text-slate-800">{money(booking.currency, booking.requiredDeposit)}</dd></div><div><dt className="text-xs font-semibold uppercase text-slate-400">Commission method</dt><dd className="mt-1 font-semibold text-slate-800">{booking.commissionMethod?.replaceAll("_", " ") ?? "Not set"}</dd></div><div><dt className="text-xs font-semibold uppercase text-slate-400">Commission rate</dt><dd className="mt-1 font-semibold text-slate-800">{booking.commissionRate ?? "Not set"}</dd></div><div><dt className="text-xs font-semibold uppercase text-slate-400">Commission amount</dt><dd className="mt-1 font-semibold text-slate-800">{money(booking.currency, booking.commissionAmount)}</dd></div></dl><h3 className="mt-6 border-t border-slate-100 pt-5 text-sm font-semibold text-slate-800">Accepted quotation items</h3><div className="mt-3 overflow-x-auto"><table className="w-full min-w-[520px] text-left"><thead className="text-xs uppercase text-slate-400"><tr><th className="py-2">Description</th><th className="py-2 text-right">Qty</th><th className="py-2 text-right">Line total</th></tr></thead><tbody className="divide-y divide-slate-100">{booking.Quotation.QuotationItem.map((item) => <tr key={item.id}><td className="py-3 text-sm text-slate-800">{item.description}</td><td className="py-3 text-right text-sm text-slate-600">{item.quantity}</td><td className="py-3 text-right text-sm font-medium text-slate-800">{money(booking.currency, item.lineTotal)}</td></tr>)}</tbody></table></div></section>

      <BookingPayments bookingId={booking.id} cancelled={booking.status === "CANCELLED"} />

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Internal notes</h2><p className="mt-1 text-sm text-slate-500">Visible to staff with booking read access.</p></div>{canUpdate && !editingNotes && booking.status !== "COMPLETED" && booking.status !== "CANCELLED" && <button type="button" onClick={() => { update.reset(); setNotes(booking.internalNotes ?? ""); setEditingNotes(true); }} className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700"><Pencil size={14} /> Edit</button>}</div>{editingNotes ? <form onSubmit={saveNotes} className="mt-4"><label className="sr-only" htmlFor="booking-notes">Internal notes</label><textarea id="booking-notes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} className="w-full rounded-lg border border-slate-200 p-3 text-sm" /><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => setEditingNotes(false)} disabled={update.isPending} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button><button type="submit" disabled={update.isPending} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{update.isPending ? "Savingâ€¦" : "Save notes"}</button></div></form> : <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">{booking.internalNotes || "No internal notes."}</p>}</section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-semibold text-slate-900">Status dates</h2><dl className="mt-4 grid gap-3 sm:grid-cols-3"><div><dt className="text-xs uppercase text-slate-400">Confirmed</dt><dd className="mt-1 text-sm text-slate-700">{date(booking.confirmedAt)}</dd></div><div><dt className="text-xs uppercase text-slate-400">Completed</dt><dd className="mt-1 text-sm text-slate-700">{date(booking.completedAt)}</dd></div><div><dt className="text-xs uppercase text-slate-400">Cancelled</dt><dd className="mt-1 text-sm text-slate-700">{date(booking.cancelledAt)}</dd></div></dl><p className="mt-4 text-xs text-slate-400">Booking status history is not returned by the current booking API.</p></section>

      {confirmStatus && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !changeStatus.isPending) setConfirmStatus(null); }}><section role="alertdialog" aria-modal="true" aria-labelledby="booking-confirm-title" aria-describedby="booking-confirm-description" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"><h2 id="booking-confirm-title" className="text-lg font-semibold text-slate-900">{confirmStatus === "CANCELLED" ? "Cancel this booking?" : `${labels[confirmStatus]}?`}</h2><p id="booking-confirm-description" className="mt-2 text-sm text-slate-600">This will change the booking status to {confirmStatus.replaceAll("_", " ").toLowerCase()}. The backend will validate that transition.</p><div className="mt-6 flex justify-end gap-2"><button type="button" disabled={changeStatus.isPending} onClick={() => setConfirmStatus(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Keep booking</button><button type="button" disabled={changeStatus.isPending} onClick={performStatusChange} className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${confirmStatus === "CANCELLED" ? "bg-rose-700" : "bg-teal-700"}`}>{changeStatus.isPending ? "Updatingâ€¦" : "Confirm"}</button></div></section></div>}
    </div>
  );
}
