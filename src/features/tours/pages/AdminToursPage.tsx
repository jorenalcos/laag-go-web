import { useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight, ExternalLink, Image, Pencil, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuthStore } from "../../auth/store/auth.store";
import { useAllItineraryTemplates } from "../../itineraries/hooks/useItineraries";
import TourForm from "../components/TourForm";
import TourMediaGallery from "../components/TourMediaGallery";
import {
  useArchiveManagedTour,
  useCreateManagedTour,
  useManagedTourList,
  useUpdateManagedTour,
  useUpdateManagedTourStatus,
  useSetTourDestinations,
} from "../hooks/useManagedTours";
import { useAdminDestinations } from "../../destinations/hooks/useDestinations";
import type { CreateTourInput, ManagedTourSummary, TourPriceBasis, TourStatus } from "../types/tour.types";

const statuses: { value: TourStatus | ""; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "ARCHIVED", label: "Archived" },
];
const priceBases: { value: TourPriceBasis | ""; label: string }[] = [
  { value: "", label: "All pricing" },
  { value: "PER_PERSON", label: "Per person" },
  { value: "PER_GROUP", label: "Per group" },
  { value: "CUSTOM_QUOTE", label: "Custom quote" },
];

function errorMessage(error: unknown, fallback: string) {
  if (!axios.isAxiosError<{ message?: string; errors?: { fieldErrors?: Record<string, string[]>; formErrors?: string[] } }>(error)) {
    return error instanceof Error ? error.message : fallback;
  }
  const response = error.response?.data;
  const fieldErrors = response?.errors?.fieldErrors;
  const details = fieldErrors ? Object.entries(fieldErrors).flatMap(([field, messages]) => messages.map((message) => `${field}: ${message}`)).join(" ") : "";
  return details || response?.message || error.message || fallback;
}

function formatPrice(tour: ManagedTourSummary) {
  if (tour.priceBasis === "CUSTOM_QUOTE" || tour.basePrice === null) return "Custom quote";
  const value = Number(tour.basePrice);
  return Number.isFinite(value)
    ? new Intl.NumberFormat("en-PH", { style: "currency", currency: tour.currency, maximumFractionDigits: 2 }).format(value)
    : `${tour.currency} ${tour.basePrice}`;
}

export default function AdminToursPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TourStatus | "">("");
  const [priceBasis, setPriceBasis] = useState<TourPriceBasis | "">("");
  const [selectedTourId, setSelectedTourId] = useState("");
  const [editingTourId, setEditingTourId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [statusConfirmation, setStatusConfirmation] = useState<{ id: string; status: TourStatus } | null>(null);
  const [feedback, setFeedback] = useState("");
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canRead = hasPermission("tour:read");
  const canCreate = hasPermission("tour:create");
  const canUpdate = hasPermission("tour:update");
  const canArchive = hasPermission("tour:archive");
  const canReadDestinations = hasPermission("destination:read");
  const canReadItineraries = hasPermission("itinerary:read");
  const user = useAuthStore((state) => state.user);
  const hasAllScope = user?.role?.dataScope === "ALL";
  const toursQuery = useManagedTourList({ page, limit: 10, ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status } : {}), ...(priceBasis ? { priceBasis } : {}) }, canRead && hasAllScope);
  const itinerariesQuery = useAllItineraryTemplates(canReadItineraries && hasAllScope);
  const createTour = useCreateManagedTour();
  const updateTour = useUpdateManagedTour();
  const updateStatus = useUpdateManagedTourStatus();
  const archiveTour = useArchiveManagedTour();
  const tours = toursQuery.data?.items ?? [];
  const pagination = toursQuery.data?.pagination;
  const selectedTour = tours.find((tour) => tour.id === selectedTourId);
  const editingTour = tours.find((tour) => tour.id === editingTourId);
  const formError = createTour.isError
    ? errorMessage(createTour.error, "Unable to create tour.")
    : updateTour.isError
      ? errorMessage(updateTour.error, "Unable to update tour.")
      : "";

  function submitTour(input: CreateTourInput) {
    setFeedback("");
    if (editingTour) {
      updateTour.mutate({ id: editingTour.id, payload: input }, {
        onSuccess: (tour) => {
          setEditingTourId(null);
          setSelectedTourId(tour.id);
          setFeedback("Tour updated successfully.");
        },
      });
    } else {
      createTour.mutate(input, {
        onSuccess: (tour) => {
          setShowCreate(false);
          setSelectedTourId(tour.id);
          setFeedback("Draft tour created successfully.");
        },
      });
    }
  }

  function runStatusAction() {
    if (!statusConfirmation) return;
    const { id, status: nextStatus } = statusConfirmation;
    setFeedback("");
    if (nextStatus === "ARCHIVED") {
      archiveTour.mutate(id, {
        onSuccess: () => {
          setStatusConfirmation(null);
          setFeedback("Tour archived.");
        },
      });
    } else {
      updateStatus.mutate({ id, status: nextStatus }, {
        onSuccess: () => {
          setStatusConfirmation(null);
          setFeedback(nextStatus === "PUBLISHED" ? "Tour published." : "Tour returned to draft.");
        },
      });
    }
  }

  const statusPending = updateStatus.isPending || archiveTour.isPending;

  if (!canRead) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">You don’t have permission to view tours.</div>;
  if (!hasAllScope) return <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-center"><h1 className="font-semibold text-amber-950">Tour data scope unavailable</h1><p className="mt-2 text-sm text-amber-900">The current tour APIs do not filter tours by assigned scope. Tour management is limited to accounts with ALL data scope until the backend supports scoped tour queries.</p></div>;

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="flex items-center gap-2 text-sm font-semibold text-teal-700"><Image size={17} /> MANAGEMENT</div><h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Tours</h1><p className="mt-2 text-sm text-slate-500">Create and maintain tours, itineraries, publishing status, and image galleries.</p></div>{canCreate && <button type="button" onClick={() => { setEditingTourId(null); setShowCreate(true); createTour.reset(); }} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"><Plus size={16} /> New tour</button>}</header>

      {feedback && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{feedback}</p>}
      {updateStatus.isError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errorMessage(updateStatus.error, "Unable to update tour status.")}</p>}
      {archiveTour.isError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errorMessage(archiveTour.error, "Unable to archive tour.")}</p>}

      {showCreate && <TourForm key="new-tour" itineraries={itinerariesQuery.data} pending={createTour.isPending} errorMessage={formError} onCancel={() => { setShowCreate(false); createTour.reset(); }} onSubmit={submitTour} />}
      {editingTour && <><TourForm key={editingTour.id} tour={editingTour} itineraries={itinerariesQuery.data} pending={updateTour.isPending} errorMessage={formError} onCancel={() => { setEditingTourId(null); updateTour.reset(); }} onSubmit={submitTour} />{canUpdate && <DestinationAssignment key={`edit-${editingTour.id}`} tourId={editingTour.id} assigned={editingTour.TourDestination.map((item) => item.destinationId)} assignedNames={editingTour.TourDestination.map((item) => item.Destination.name)} canUpdate={canUpdate} canRead={canReadDestinations} />}</>}
      {canReadItineraries && itinerariesQuery.isError && (showCreate || editingTour) && <p role="alert" className="text-sm text-amber-800">Itinerary templates could not be loaded. Existing assignment is preserved where possible; choose no itinerary or retry before assigning one.</p>}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-end lg:justify-between"><div><h2 className="font-semibold text-slate-900">Tour records</h2><p className="mt-1 text-sm text-slate-500">Search and filter the managed tour catalog.</p></div><div className="grid gap-3 sm:grid-cols-3"><label className="text-sm text-slate-600">Search<input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Title or slug" className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" /></label><label className="text-sm text-slate-600">Status<select value={status} onChange={(event) => { const item = statuses.find((option) => option.value === event.target.value); setStatus(item?.value ?? ""); setPage(1); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3">{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label><label className="text-sm text-slate-600">Pricing<select value={priceBasis} onChange={(event) => { const item = priceBases.find((option) => option.value === event.target.value); setPriceBasis(item?.value ?? ""); setPage(1); }} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3">{priceBases.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label></div></div>
        {toursQuery.isLoading ? <div className="flex min-h-48 items-center justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" /></div>
          : toursQuery.isError ? <div className="p-10 text-center"><p className="font-semibold text-slate-800">Unable to load tours</p><p role="alert" className="mt-2 text-sm text-rose-700">{errorMessage(toursQuery.error, "Something went wrong.")}</p><button type="button" onClick={() => void toursQuery.refetch()} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-sm">Try again</button></div>
            : tours.length ? <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-left"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400"><tr>{["Tour", "Duration", "Price", "Itinerary", "Status", "Actions"].map((label) => <th key={label} className="px-5 py-3">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{tours.map((tour) => <tr key={tour.id} className={selectedTourId === tour.id ? "bg-teal-50/50" : "hover:bg-slate-50/70"}><td className="px-5 py-4"><div className="flex items-center gap-3">{tour.TourMedia[0] ? <img src={tour.TourMedia[0].MediaAsset.secureUrl} alt="" className="h-12 w-16 rounded-lg object-cover" /> : <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><Image size={18} /></div>}<div><p className="font-semibold text-slate-800">{tour.title}</p><p className="mt-1 text-xs text-slate-500">{tour.slug}</p></div></div></td><td className="px-5 py-4 text-sm text-slate-600">{tour.durationDays} day(s)</td><td className="px-5 py-4 text-sm font-medium text-slate-800">{formatPrice(tour)}</td><td className="px-5 py-4 text-sm text-slate-600">{itinerariesQuery.data?.find((item) => item.id === tour.defaultItineraryTemplateId)?.name ?? (tour.defaultItineraryTemplateId ? "Assigned itinerary" : "None")}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tour.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-800" : tour.status === "ARCHIVED" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-800"}`}>{tour.status}</span></td><td className="px-5 py-4"><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setSelectedTourId(tour.id); setShowCreate(false); setEditingTourId(null); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">Gallery</button>{canUpdate && tour.status !== "ARCHIVED" && <button type="button" onClick={() => { setEditingTourId(tour.id); setShowCreate(false); updateTour.reset(); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"><Pencil size={13} /> Edit</button>}{canUpdate && tour.status === "DRAFT" && <button type="button" onClick={() => setStatusConfirmation({ id: tour.id, status: "PUBLISHED" })} className="rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-800">Publish</button>}{canUpdate && tour.status === "PUBLISHED" && <button type="button" onClick={() => setStatusConfirmation({ id: tour.id, status: "DRAFT" })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">Return to draft</button>}{canArchive && tour.status !== "ARCHIVED" && <button type="button" onClick={() => setStatusConfirmation({ id: tour.id, status: "ARCHIVED" })} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">Archive</button>}{tour.status === "PUBLISHED" && <Link to={`/tours/${tour.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">Preview <ExternalLink size={12} /></Link>}</div></td></tr>)}</tbody></table></div>
              : <div className="p-12 text-center"><h3 className="font-semibold text-slate-800">No tours found</h3><p className="mt-1 text-sm text-slate-500">{search || status || priceBasis ? "Try changing or clearing the filters." : "Create a tour draft to get started."}</p></div>}
        {!toursQuery.isLoading && !toursQuery.isError && pagination && pagination.totalPages > 1 && <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4"><p className="text-xs text-slate-500">Page {pagination.page} of {pagination.totalPages} · {pagination.total} tour(s)</p><div className="flex gap-2"><button type="button" disabled={page <= 1 || toursQuery.isFetching} onClick={() => setPage((current) => current - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40"><ChevronLeft size={16} /> Previous</button><button type="button" disabled={page >= pagination.totalPages || toursQuery.isFetching} onClick={() => setPage((current) => current + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40">Next <ChevronRight size={16} /></button></div></div>}
      </section>

      {selectedTour && !showCreate && !editingTour && <div className="space-y-3"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><h2 className="text-lg font-semibold text-slate-900">{selectedTour.title}</h2>{selectedTour.status === "PUBLISHED" && <Link to={`/tours/${selectedTour.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700">Open public preview <ExternalLink size={15} /></Link>}</div><DestinationAssignment key={selectedTour.id} tourId={selectedTour.id} assigned={selectedTour.TourDestination.map((item) => item.destinationId)} assignedNames={selectedTour.TourDestination.map((item) => item.Destination.name)} canUpdate={canUpdate} canRead={canReadDestinations} /><TourMediaGallery key={selectedTour.id} tourId={selectedTour.id} /></div>}

      {statusConfirmation && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="tour-status-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"><h2 id="tour-status-title" className="text-lg font-semibold text-slate-900">{statusConfirmation.status === "ARCHIVED" ? "Archive this tour?" : statusConfirmation.status === "PUBLISHED" ? "Publish this tour?" : "Return this tour to draft?"}</h2><p className="mt-2 text-sm text-slate-600">{statusConfirmation.status === "PUBLISHED" ? "The tour will appear in public tour listings." : statusConfirmation.status === "ARCHIVED" ? "Archived tours cannot be edited or republished through the current API." : "The tour will no longer appear in public listings."}</p><div className="mt-6 flex justify-end gap-2"><button type="button" disabled={statusPending} onClick={() => setStatusConfirmation(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button><button type="button" disabled={statusPending} onClick={runStatusAction} className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${statusConfirmation.status === "ARCHIVED" ? "bg-rose-700" : "bg-teal-700"}`}>{statusPending ? "Updating…" : "Confirm"}</button></div></section></div>}
    </div>
  );
}

function DestinationAssignment({ tourId, assigned, assignedNames, canUpdate, canRead }: { tourId: string; assigned: string[]; assignedNames: string[]; canUpdate: boolean; canRead: boolean }) {
  const [selected, setSelected] = useState<string[]>(assigned);
  const destinations = useAdminDestinations(canRead);
  const save = useSetTourDestinations();
  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }
  const unchanged = selected.length === assigned.length && selected.every((id) => assigned.includes(id));
  return <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold text-slate-900">Destinations</h3><p className="mt-1 text-sm text-slate-500">Choose every destination this tour visits.</p></div>{canUpdate && canRead && <button type="button" disabled={save.isPending || unchanged || destinations.isError} onClick={() => save.mutate({ tourId, destinationIds: selected })} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{save.isPending ? "Saving…" : "Save destinations"}</button>}</div>{!canRead ? <div className="mt-4"><p className="text-sm text-amber-800">You need destination:read permission to view available destinations.</p>{assignedNames.length > 0 && <p className="mt-2 text-sm text-slate-600">Currently assigned: {assignedNames.join(", ")}</p>}</div> : destinations.isPending ? <p role="status" className="mt-4 text-sm text-slate-500">Loading destinations…</p> : destinations.isError ? <div className="mt-4"><p role="alert" className="text-sm text-rose-700">{errorMessage(destinations.error, "Unable to load destinations.")}</p><button type="button" onClick={() => void destinations.refetch()} className="mt-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">Try again</button></div> : destinations.data?.length ? <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{destinations.data.map((item) => { const isAssigned = selected.includes(item.id); const unavailable = item.status !== "ACTIVE"; return <label key={item.id} className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm"><input type="checkbox" checked={isAssigned} disabled={!canUpdate || unavailable && !isAssigned || save.isPending} onChange={() => { save.reset(); toggle(item.id); }} className="accent-teal-700" /><span>{item.name}</span><span className={`ml-auto text-xs ${unavailable ? "text-amber-700" : "text-slate-400"}`}>{unavailable ? `${item.status.toLowerCase()}${isAssigned ? " · assigned" : " · unavailable"}` : item.status.toLowerCase()}</span></label>; })}</div> : <p className="mt-4 text-sm text-slate-500">No destinations are available. Create a destination before assigning one.</p>}{save.isError && <p role="alert" className="mt-3 text-sm text-rose-700">{errorMessage(save.error, "Unable to update destinations.")}</p>}{save.isSuccess && <p role="status" className="mt-3 text-sm text-emerald-700">Destinations saved.</p>}</section>;
}
