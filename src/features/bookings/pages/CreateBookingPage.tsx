import { useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../../auth/store/auth.store";
import { useQuotations } from "../../quotations/hooks/useQuotations";
import { useBookings, useCreateBooking } from "../hooks/useBookings";
import { bookingErrorMessage } from "../utils/bookingError";

const fieldClass = "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10";

export default function CreateBookingPage() {
  const [page, setPage] = useState(1);
  const [quotationId, setQuotationId] = useState("");
  const [providerCost, setProviderCost] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [validationError, setValidationError] = useState("");
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canCreate = hasPermission("booking:create");
  const canReadBookings = hasPermission("booking:read");
  const canReadQuotes = hasPermission("quotation:read");
  const quotations = useQuotations({ page, limit: 10, status: "ACCEPTED" });
  const createBooking = useCreateBooking();
  const selected = quotations.data?.items.find((item) => item.id === quotationId);
  const existingBooking = useBookings(
    { inquiryId: selected?.inquiryId, page: 1, limit: 1 },
    Boolean(selected && canReadBookings),
  );
  const alreadyBooked = Boolean(existingBooking.data?.bookings.length);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");
    const cost = Number(providerCost);
    if (!quotationId) return setValidationError("Choose an accepted quotation.");
    if (!Number.isFinite(cost) || cost < 0) return setValidationError("Provider cost must be zero or greater.");
    createBooking.mutate(
      { quotationId, providerCost: cost, internalNotes: internalNotes.trim() || null },
      { onSuccess: (booking) => navigate(`/admin/bookings/${booking.id}`, { state: { created: true } }) },
    );
  }

  if (!canCreate || !canReadQuotes) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">Creating a booking requires booking create and quotation read permissions.</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <button type="button" onClick={() => navigate("/admin/bookings")} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700"><ArrowLeft size={16} /> Bookings</button>
        <p className="text-sm font-semibold text-teal-700">NEW BOOKING</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Create booking</h1>
        <p className="mt-2 text-sm text-slate-500">A booking starts in pending confirmation after its quotation has been accepted.</p>
      </header>

      <form onSubmit={submit} className="space-y-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Accepted quotation</h2>
          <p className="mt-1 text-sm text-slate-500">Only accepted quotations are eligible. The API prevents a second booking for the same inquiry or quotation.</p>
          {quotations.isLoading ? <div className="flex min-h-32 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" /></div>
            : quotations.isError ? <div className="py-6"><p role="alert" className="text-sm text-red-600">{bookingErrorMessage(quotations.error, "Unable to load accepted quotations.")}</p><button type="button" onClick={() => void quotations.refetch()} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-sm">Try again</button></div>
              : quotations.data?.items.length ? <div className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-100">{quotations.data.items.map((quotation) => <label key={quotation.id} className={`flex cursor-pointer items-start gap-3 p-4 hover:bg-slate-50 ${quotationId === quotation.id ? "bg-teal-50/70" : ""}`}><input type="radio" name="quotation" value={quotation.id} checked={quotationId === quotation.id} onChange={() => setQuotationId(quotation.id)} className="mt-1 accent-teal-700" /><span className="min-w-0 flex-1"><span className="block font-semibold text-slate-800">{quotation.Inquiry.guestName} · quotation v{quotation.version}</span><span className="mt-1 block text-sm text-slate-500">{quotation.Inquiry.guestEmail} · {quotation.currency} {quotation.sellingTotal}</span><span className="mt-1 block break-all text-xs text-slate-400">{quotation.id}</span></span></label>)}</div>
                : <div className="py-8 text-center text-sm text-slate-500">No accepted quotations available.</div>}
          {quotations.data && quotations.data.pagination.totalPages > 1 && <div className="mt-4 flex items-center justify-between"><p className="text-xs text-slate-500">Page {quotations.data.pagination.page} of {quotations.data.pagination.totalPages}</p><div className="flex gap-2"><button type="button" disabled={page <= 1 || quotations.isFetching} onClick={() => setPage((current) => current - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40"><ChevronLeft size={15} /> Previous</button><button type="button" disabled={page >= quotations.data.pagination.totalPages || quotations.isFetching} onClick={() => setPage((current) => current + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40">Next <ChevronRight size={15} /></button></div></div>}
        </section>

        {selected && <div className={`rounded-xl border p-4 text-sm ${alreadyBooked ? "border-amber-200 bg-amber-50 text-amber-900" : "border-teal-100 bg-teal-50 text-teal-900"}`}>{alreadyBooked ? <>This inquiry already has booking {existingBooking.data?.bookings[0].id}. A second booking cannot be created.</> : <>Selected customer: <strong>{selected.Inquiry.guestName}</strong> · agreed total {selected.currency} {selected.sellingTotal}</>}</div>}
        {existingBooking.isError && canReadBookings && <p role="alert" className="text-sm text-red-700">{bookingErrorMessage(existingBooking.error, "Unable to check for an existing booking.")}</p>}
        <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5">
          <label className="text-sm font-medium text-slate-700">Provider cost<input type="number" min="0" step="any" required value={providerCost} onChange={(event) => setProviderCost(event.target.value)} className={fieldClass} /></label>
          <label className="text-sm font-medium text-slate-700">Internal notes<textarea value={internalNotes} onChange={(event) => setInternalNotes(event.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600" /></label>
        </section>
        {(validationError || createBooking.isError) && <p role="alert" className="text-sm text-red-700">{validationError || bookingErrorMessage(createBooking.error, "Unable to create booking.")}</p>}
        <div className="flex justify-end"><button type="submit" disabled={createBooking.isPending || quotations.isLoading || !selected || existingBooking.isLoading || existingBooking.isError || alreadyBooked} className="h-10 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50">{createBooking.isPending ? "Creating…" : "Create pending booking"}</button></div>
      </form>
    </div>
  );
}
