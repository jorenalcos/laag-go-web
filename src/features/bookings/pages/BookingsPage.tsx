import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../../auth/store/auth.store";
import { useBookings } from "../hooks/useBookings";
import { bookingErrorMessage } from "../utils/bookingError";

import type { BookingStatus } from "../types/booking.types";

const statuses: { value: BookingStatus | ""; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "PENDING_CONFIRMATION", label: "Pending confirmation" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-PH", { day: "numeric", month: "short", year: "numeric" });
}

function amount(currency: string, value: string) {
  const number = Number(value);
  return Number.isFinite(number)
    ? `${currency} ${number.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `${currency} ${value}`;
}

export default function BookingsPage() {
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [inquiryId, setInquiryId] = useState("");
  const [quotationId, setQuotationId] = useState("");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canRead = hasPermission("booking:read");
  const canCreate = hasPermission("booking:create");
  const query = useBookings({
    page,
    limit: 10,
    ...(status ? { status } : {}),
    ...(inquiryId.trim() ? { inquiryId: inquiryId.trim() } : {}),
    ...(quotationId.trim() ? { quotationId: quotationId.trim() } : {}),
  });
  const pagination = query.data?.pagination;

  if (!canRead) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">You don’t have permission to view bookings.</div>;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-teal-700">OPERATIONS</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Bookings</h1>
          <p className="mt-2 text-sm text-slate-500">Track confirmed quotation conversions and booking progress.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void query.refetch()} disabled={query.isFetching} aria-label="Refresh bookings" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50"><RefreshCw size={16} className={query.isFetching ? "animate-spin" : ""} /></button>
          {canCreate && <button type="button" onClick={() => navigate("/admin/bookings/new")} className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"><Plus size={16} /> New booking</button>}
        </div>
      </header>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-sm font-semibold text-slate-800">Booking records</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-sm text-slate-600">Status<select value={status} onChange={(event) => { const selected = statuses.find((item) => item.value === event.target.value); setStatus(selected?.value ?? ""); setPage(1); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3">{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
            <label className="text-sm text-slate-600">Inquiry ID<input value={inquiryId} onChange={(event) => { setInquiryId(event.target.value); setPage(1); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="text-sm text-slate-600">Quotation ID<input value={quotationId} onChange={(event) => { setQuotationId(event.target.value); setPage(1); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label>
          </div>
        </div>
        {query.isLoading ? <div className="flex min-h-56 items-center justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" /></div>
          : query.isError ? <div className="p-10 text-center"><p className="font-semibold text-slate-800">Unable to load bookings</p><p role="alert" className="mt-2 text-sm text-red-600">{bookingErrorMessage(query.error, "Something went wrong.")}</p><button type="button" onClick={() => void query.refetch()} className="mt-3 rounded-lg bg-teal-700 px-4 py-2 text-sm text-white">Try again</button></div>
            : query.data?.bookings.length ? <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400"><tr>{["Booking", "Customer", "Quotation", "Agreed total", "Created", "Status", ""].map((label) => <th key={label || "action"} className="px-4 py-3">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{query.data.bookings.map((booking) => <tr key={booking.id} className="hover:bg-slate-50"><td className="px-4 py-4"><p className="font-semibold text-slate-800">{booking.id}</p><p className="mt-1 text-xs text-slate-500">{formatDate(booking.confirmedAt)}</p></td><td className="px-4 py-4"><p className="font-medium text-slate-800">{booking.Inquiry.guestName}</p><p className="mt-1 text-xs text-slate-500">{booking.Inquiry.guestEmail}</p></td><td className="px-4 py-4 text-sm text-slate-600">v{booking.Quotation.version}<p className="mt-1 text-xs text-slate-400">{booking.quotationId}</p></td><td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-800">{amount(booking.currency, booking.agreedTotal)}</td><td className="px-4 py-4 text-sm text-slate-500">{formatDate(booking.createdAt)}</td><td className="px-4 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{booking.status.replaceAll("_", " ")}</span></td><td className="px-4 py-4 text-right"><button type="button" onClick={() => navigate(`/admin/bookings/${booking.id}`)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-teal-50">View</button></td></tr>)}</tbody></table></div>
              : <div className="p-12 text-center"><h3 className="font-semibold text-slate-800">No bookings found</h3><p className="mt-2 text-sm text-slate-500">{status || inquiryId.trim() || quotationId.trim() ? "Try changing or clearing the filters." : "Accepted quotations can be converted into bookings."}</p></div>}
        {!query.isLoading && !query.isError && Boolean(query.data?.bookings.length) && pagination && <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-slate-500">Page {pagination.page} of {Math.max(pagination.totalPages, 1)} · {pagination.total} bookings</p><div className="flex gap-2"><button type="button" disabled={page <= 1 || query.isFetching} onClick={() => setPage((current) => current - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40"><ChevronLeft size={16} /> Previous</button><button type="button" disabled={page >= pagination.totalPages || query.isFetching} onClick={() => setPage((current) => current + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40">Next <ChevronRight size={16} /></button></div></div>}
      </section>
    </div>
  );
}
