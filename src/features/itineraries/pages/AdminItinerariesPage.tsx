import axios from "axios";
import { useState, type FormEvent } from "react";
import { Plus, Route, Search, Star } from "lucide-react";
import { z } from "zod";

import { useAuthStore } from "../../auth/store/auth.store";
import { useManagedTours, useSetTourItinerary } from "../../tours/hooks/useManagedTours";
import {
  useAddItineraryStop,
  useArchiveItinerary,
  useCreateItinerary,
  useDeleteItineraryStop,
  useItineraries,
  useUpdateItinerary,
  useUpdateItineraryStatus,
  useUpdateItineraryStop,
} from "../hooks/useItineraries";
import type {
  CreateItineraryInput,
  ItineraryListParams,
  ItineraryStatus,
  ItineraryStop,
  ItineraryStopInput,
  ItineraryTemplate,
  UpdateItineraryStopInput,
} from "../types/itinerary.types";

const createSchema = z.object({
  name: z.string().trim().min(3, "Name must have at least 3 characters.").max(160),
  description: z.string().trim().max(5000),
  durationDays: z.number().int().min(1).max(365),
  isFeatured: z.boolean(),
  stops: z.array(z.object({
    dayNumber: z.number().int().min(1).max(365),
    sortOrder: z.number().int().min(0),
    name: z.string().trim().min(2, "Stop name must have at least 2 characters.").max(160),
    description: z.string().trim().max(3000),
    location: z.string().trim().max(250),
    durationMinutes: z.number().int().positive().max(100000).nullable(),
  })).min(1, "Add at least one stop.").max(500),
}).superRefine((values, context) => values.stops.forEach((stop, index) => {
  if (stop.dayNumber > values.durationDays) context.addIssue({ code: "custom", path: ["stops", index, "dayNumber"], message: "Stop day cannot exceed itinerary duration." });
}));

const stopSchema = z.object({
  dayNumber: z.number().int().min(1).max(365),
  sortOrder: z.number().int().min(0),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(3000),
  location: z.string().trim().max(250),
  durationMinutes: z.number().int().positive().max(100000).nullable(),
});

function errorText(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.data.message) return error.response.data.message;
    if (error.response?.status === 403) return "Your account is not authorized to do this.";
    if (!error.response) return "Unable to connect to the server. Please try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

const fieldClass = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 disabled:bg-slate-100";

function MutationError({ error }: { error: unknown }) {
  return error ? <p className="mt-2 text-sm text-red-700" role="alert">{errorText(error)}</p> : null;
}

function CreateItineraryForm({ onCancel }: { onCancel: () => void }) {
  const create = useCreateItinerary();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [durationDays, setDurationDays] = useState(1);
  const [isFeatured, setIsFeatured] = useState(false);
  const [stops, setStops] = useState<ItineraryStopInput[]>([{ dayNumber: 1, sortOrder: 0, name: "", description: "", location: "", durationMinutes: null }]);
  const [validationError, setValidationError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = createSchema.safeParse({ name, description, durationDays, isFeatured, stops });
    if (!result.success) { setValidationError(result.error.issues[0]?.message ?? "Check the itinerary fields."); return; }
    setValidationError("");
    const parsed = result.data;
    const input: CreateItineraryInput = {
      name: parsed.name,
      durationDays: parsed.durationDays,
      isFeatured: parsed.isFeatured,
      ...(parsed.description ? { description: parsed.description } : {}),
      stops: parsed.stops.map((stop) => ({
        dayNumber: stop.dayNumber,
        sortOrder: stop.sortOrder,
        name: stop.name,
        ...(stop.description ? { description: stop.description } : {}),
        ...(stop.location ? { location: stop.location } : {}),
        ...(stop.durationMinutes ? { durationMinutes: stop.durationMinutes } : {}),
      })),
    };
    try { await create.mutateAsync(input); onCancel(); } catch { /* Form displays mutation error. */ }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-xl border border-teal-200 bg-white p-5">
      <div className="flex justify-between"><div><h2 className="font-semibold text-slate-900">Create itinerary</h2><p className="mt-1 text-sm text-slate-500">Add a template with at least one stop.</p></div><button type="button" onClick={onCancel} className="text-sm text-slate-600">Cancel</button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">Name<input required minLength={3} maxLength={160} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} /></label>
        <label className="text-sm font-medium text-slate-700">Duration (days)<input required type="number" min={1} max={365} value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} className={fieldClass} /></label>
      </div>
      <label className="block text-sm font-medium text-slate-700">Description (optional)<textarea rows={2} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} className={fieldClass} /></label>
      <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />Feature this itinerary</label>
      <div className="space-y-3">
        <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-slate-800">Stops</h3><button type="button" onClick={() => setStops((items) => [...items, { dayNumber: 1, sortOrder: items.length, name: "", description: "", location: "", durationMinutes: null }])} className="text-sm font-semibold text-teal-700">Add stop</button></div>
        {stops.map((stop, index) => <div key={index} className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-6">
          <label className="text-xs font-medium text-slate-600 sm:col-span-3">Stop name<input required minLength={2} maxLength={160} value={stop.name} onChange={(e) => setStops((items) => items.map((item, i) => i === index ? { ...item, name: e.target.value } : item))} className={fieldClass} /></label>
          <label className="text-xs font-medium text-slate-600">Day<input required type="number" min={1} max={durationDays} value={stop.dayNumber} onChange={(e) => setStops((items) => items.map((item, i) => i === index ? { ...item, dayNumber: Number(e.target.value) } : item))} className={fieldClass} /></label>
          <label className="text-xs font-medium text-slate-600">Order<input required type="number" min={0} value={stop.sortOrder} onChange={(e) => setStops((items) => items.map((item, i) => i === index ? { ...item, sortOrder: Number(e.target.value) } : item))} className={fieldClass} /></label>
          {stops.length > 1 && <button type="button" onClick={() => setStops((items) => items.filter((_, i) => i !== index))} className="self-end pb-2 text-left text-xs font-semibold text-red-700">Remove</button>}
          <label className="text-xs font-medium text-slate-600 sm:col-span-3">Location (optional)<input maxLength={250} value={stop.location ?? ""} onChange={(e) => setStops((items) => items.map((item, i) => i === index ? { ...item, location: e.target.value } : item))} className={fieldClass} /></label>
          <label className="text-xs font-medium text-slate-600 sm:col-span-3">Duration in minutes<input type="number" min={1} max={100000} value={stop.durationMinutes ?? ""} onChange={(e) => setStops((items) => items.map((item, i) => i === index ? { ...item, durationMinutes: e.target.value ? Number(e.target.value) : null } : item))} className={fieldClass} /></label>
          <label className="text-xs font-medium text-slate-600 sm:col-span-6">Description (optional)<textarea rows={2} maxLength={3000} value={stop.description ?? ""} onChange={(e) => setStops((items) => items.map((item, i) => i === index ? { ...item, description: e.target.value } : item))} className={fieldClass} /></label>
        </div>)}
      </div>
      {validationError && <p className="text-sm text-red-700" role="alert">{validationError}</p>}
      <MutationError error={create.error} />
      <button type="submit" disabled={create.isPending} className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60">{create.isPending ? "Creating…" : "Create itinerary"}</button>
    </form>
  );
}

type TourOption = { id: string; title: string; durationDays: number; status: string; defaultItineraryTemplateId: string | null };

function ItineraryCard({ itinerary, canUpdate, canArchive, canAssignTour, tours }: { itinerary: ItineraryTemplate; canUpdate: boolean; canArchive: boolean; canAssignTour: boolean; tours: TourOption[] }) {
  const update = useUpdateItinerary();
  const statusMutation = useUpdateItineraryStatus();
  const archive = useArchiveItinerary();
  const addStop = useAddItineraryStop();
  const saveStopMutation = useUpdateItineraryStop();
  const removeStop = useDeleteItineraryStop();
  const setTour = useSetTourItinerary();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(itinerary.name);
  const [description, setDescription] = useState(itinerary.description ?? "");
  const [durationDays, setDurationDays] = useState(itinerary.durationDays);
  const [featured, setFeatured] = useState(itinerary.isFeatured);
  const [stopDrafts, setStopDrafts] = useState<Record<string, UpdateItineraryStopInput>>({});
  const [newStop, setNewStop] = useState<ItineraryStopInput>({ dayNumber: 1, sortOrder: 0, name: "", durationMinutes: null });
  const [success, setSuccess] = useState("");
  const [validationError, setValidationError] = useState("");
  const [stopValidationError, setStopValidationError] = useState("");
  const mutable = itinerary.status !== "ARCHIVED";
  const stops = [...itinerary.ItineraryTemplateStop].sort((a, b) => a.dayNumber - b.dayNumber || a.sortOrder - b.sortOrder);

  const saveDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = z.object({ name: z.string().trim().min(3).max(160), description: z.string().trim().max(5000), durationDays: z.number().int().min(1).max(365) }).safeParse({ name, description, durationDays });
    if (!parsed.success) { setValidationError(parsed.error.issues[0]?.message ?? "Check the itinerary fields."); return; }
    setValidationError("");
    try { await update.mutateAsync({ id: itinerary.id, input: { name: parsed.data.name, description: parsed.data.description || null, durationDays: parsed.data.durationDays, isFeatured: featured } }); setEditing(false); setSuccess("Details saved."); } catch { /* Display API error. */ }
  };

  const saveStop = async (stop: ItineraryStop) => {
    const draft = stopDrafts[stop.id] ?? {};
    const parsed = stopSchema.safeParse({ ...stop, ...draft, description: draft.description ?? stop.description ?? "", location: draft.location ?? stop.location ?? "", durationMinutes: draft.durationMinutes === undefined ? stop.durationMinutes : draft.durationMinutes });
    if (!parsed.success) { setStopValidationError(parsed.error.issues[0]?.message ?? "Check the stop fields."); return; }
    setStopValidationError("");
    try { await saveStopMutation.mutateAsync({ id: itinerary.id, stopId: stop.id, input: parsed.data }); setStopDrafts((items) => { const next = { ...items }; delete next[stop.id]; return next; }); setSuccess("Stop saved."); } catch { /* Display API error. */ }
  };

  const addNewStop = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = stopSchema.safeParse({ ...newStop, description: newStop.description ?? "", location: newStop.location ?? "" });
    if (!parsed.success) { setStopValidationError(parsed.error.issues[0]?.message ?? "Check the stop fields."); return; }
    setStopValidationError("");
    const { description: stopDescription, location, durationMinutes, ...required } = parsed.data;
    try { await addStop.mutateAsync({ id: itinerary.id, input: { ...required, ...(stopDescription ? { description: stopDescription } : {}), ...(location ? { location } : {}), ...(durationMinutes ? { durationMinutes } : {}) } }); setNewStop({ dayNumber: 1, sortOrder: stops.length, name: "", durationMinutes: null }); setSuccess("Stop added."); } catch { /* Display API error. */ }
  };

  const saveStatus = async (status: ItineraryStatus) => {
    try { await statusMutation.mutateAsync({ id: itinerary.id, status }); setSuccess(status === "PUBLISHED" ? "Itinerary published." : "Itinerary returned to draft."); } catch { /* Display API error. */ }
  };

  return <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-start lg:justify-between">
      <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold text-slate-900">{itinerary.name}</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{itinerary.status}</span>{itinerary.isFeatured && <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800"><Star size={13} /> Featured</span>}</div><p className="mt-1 text-sm text-slate-500">{itinerary.durationDays} day{itinerary.durationDays === 1 ? "" : "s"} · {stops.length} stops</p>{itinerary.description && <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{itinerary.description}</p>}</div>
      <div className="flex flex-wrap gap-2">{canUpdate && mutable && <button type="button" onClick={() => { setName(itinerary.name); setDescription(itinerary.description ?? ""); setDurationDays(itinerary.durationDays); setFeatured(itinerary.isFeatured); setEditing((value) => !value); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700">{editing ? "Close editor" : "Edit details"}</button>}{canUpdate && itinerary.status === "DRAFT" && <button type="button" disabled={statusMutation.isPending} onClick={() => void saveStatus("PUBLISHED")} className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">Publish</button>}{canUpdate && itinerary.status === "PUBLISHED" && <button type="button" disabled={statusMutation.isPending} onClick={() => void saveStatus("DRAFT")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 disabled:opacity-60">Return to draft</button>}{canArchive && mutable && <button type="button" disabled={archive.isPending} onClick={() => void archive.mutateAsync(itinerary.id).then(() => setSuccess("Itinerary archived.")).catch(() => undefined)} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 disabled:opacity-60">{archive.isPending ? "Archiving…" : "Archive"}</button>}</div>
    </div>

    {editing && <form onSubmit={saveDetails} noValidate className="grid gap-4 border-b border-slate-100 bg-slate-50 p-5 sm:grid-cols-2"><label className="text-sm font-medium text-slate-700">Name<input required minLength={3} maxLength={160} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} /></label><label className="text-sm font-medium text-slate-700">Duration (days)<input required type="number" min={1} max={365} value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} className={fieldClass} /></label><label className="text-sm font-medium text-slate-700 sm:col-span-2">Description<textarea rows={2} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} className={fieldClass} /></label><label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />Feature this itinerary</label>{validationError && <p className="text-sm text-red-700" role="alert">{validationError}</p>}<MutationError error={update.error} /><div className="sm:col-span-2"><button type="submit" disabled={update.isPending} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{update.isPending ? "Saving…" : "Save details"}</button></div></form>}

    <div className="p-5"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-slate-800">Itinerary stops</h3></div>
      {stops.length === 0 ? <p className="mt-4 text-sm text-slate-500">No stops have been added.</p> : <ol className="mt-3 divide-y divide-slate-100">{stops.map((stop) => { const draft = stopDrafts[stop.id] ?? {}; return <li key={stop.id} className="grid gap-3 py-4 sm:grid-cols-12 sm:items-end">
        <label className="text-xs font-medium text-slate-500 sm:col-span-3">Stop<input disabled={!canUpdate || !mutable} value={draft.name ?? stop.name} onChange={(e) => setStopDrafts((items) => ({ ...items, [stop.id]: { ...items[stop.id], name: e.target.value } }))} className={fieldClass} /></label>
        <label className="text-xs font-medium text-slate-500 sm:col-span-1">Day<input disabled={!canUpdate || !mutable} type="number" min={1} max={itinerary.durationDays} value={draft.dayNumber ?? stop.dayNumber} onChange={(e) => setStopDrafts((items) => ({ ...items, [stop.id]: { ...items[stop.id], dayNumber: Number(e.target.value) } }))} className={fieldClass} /></label>
        <label className="text-xs font-medium text-slate-500 sm:col-span-1">Order<input disabled={!canUpdate || !mutable} type="number" min={0} value={draft.sortOrder ?? stop.sortOrder} onChange={(e) => setStopDrafts((items) => ({ ...items, [stop.id]: { ...items[stop.id], sortOrder: Number(e.target.value) } }))} className={fieldClass} /></label>
        <label className="text-xs font-medium text-slate-500 sm:col-span-2">Location<input disabled={!canUpdate || !mutable} maxLength={250} value={draft.location ?? stop.location ?? ""} onChange={(e) => setStopDrafts((items) => ({ ...items, [stop.id]: { ...items[stop.id], location: e.target.value } }))} className={fieldClass} /></label>
        <label className="text-xs font-medium text-slate-500 sm:col-span-2">Minutes<input disabled={!canUpdate || !mutable} type="number" min={1} max={100000} value={draft.durationMinutes === undefined ? (stop.durationMinutes ?? "") : (draft.durationMinutes ?? "")} onChange={(e) => setStopDrafts((items) => ({ ...items, [stop.id]: { ...items[stop.id], durationMinutes: e.target.value ? Number(e.target.value) : null } }))} className={fieldClass} /></label>
        <div className="flex gap-2 sm:col-span-3">{canUpdate && mutable && <button type="button" disabled={saveStopMutation.isPending} onClick={() => void saveStop(stop)} className="rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-800 disabled:opacity-50">Save stop</button>}{canUpdate && mutable && <button type="button" disabled={removeStop.isPending} onClick={() => void removeStop.mutateAsync({ id: itinerary.id, stopId: stop.id }).then(() => setSuccess("Stop removed.")).catch(() => undefined)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Remove</button>}</div>
        <label className="text-xs font-medium text-slate-500 sm:col-span-12">Description<textarea disabled={!canUpdate || !mutable} rows={2} maxLength={3000} value={draft.description ?? stop.description ?? ""} onChange={(e) => setStopDrafts((items) => ({ ...items, [stop.id]: { ...items[stop.id], description: e.target.value } }))} className={fieldClass} /></label>
      </li>; })}</ol>}
      {canUpdate && mutable && <form onSubmit={addNewStop} noValidate className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-6"><h4 className="text-sm font-semibold text-slate-800 sm:col-span-6">Add a stop</h4><label className="text-xs font-medium text-slate-600 sm:col-span-3">Name<input required minLength={2} maxLength={160} value={newStop.name} onChange={(e) => setNewStop((value) => ({ ...value, name: e.target.value }))} className={fieldClass} /></label><label className="text-xs font-medium text-slate-600">Day<input required type="number" min={1} max={itinerary.durationDays} value={newStop.dayNumber} onChange={(e) => setNewStop((value) => ({ ...value, dayNumber: Number(e.target.value) }))} className={fieldClass} /></label><label className="text-xs font-medium text-slate-600">Order<input required type="number" min={0} value={newStop.sortOrder} onChange={(e) => setNewStop((value) => ({ ...value, sortOrder: Number(e.target.value) }))} className={fieldClass} /></label><button type="submit" disabled={addStop.isPending} className="self-end rounded-lg bg-teal-700 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{addStop.isPending ? "Adding…" : "Add stop"}</button><label className="text-xs font-medium text-slate-600 sm:col-span-2">Location<input maxLength={250} value={newStop.location ?? ""} onChange={(e) => setNewStop((value) => ({ ...value, location: e.target.value }))} className={fieldClass} /></label><label className="text-xs font-medium text-slate-600 sm:col-span-2">Minutes<input type="number" min={1} max={100000} value={newStop.durationMinutes ?? ""} onChange={(e) => setNewStop((value) => ({ ...value, durationMinutes: e.target.value ? Number(e.target.value) : null }))} className={fieldClass} /></label><label className="text-xs font-medium text-slate-600 sm:col-span-6">Description<textarea rows={2} maxLength={3000} value={newStop.description ?? ""} onChange={(e) => setNewStop((value) => ({ ...value, description: e.target.value }))} className={fieldClass} /></label></form>}
      {stopValidationError && <p className="mt-3 text-sm text-red-700" role="alert">{stopValidationError}</p>}<MutationError error={addStop.error ?? saveStopMutation.error ?? removeStop.error ?? statusMutation.error ?? archive.error} />{success && <p className="mt-3 text-sm text-emerald-700" role="status">{success}</p>}
    </div>

    {canAssignTour && <div className="border-t border-slate-100 bg-slate-50/60 p-5"><h3 className="text-sm font-semibold text-slate-800">Tour association</h3><p className="mt-1 text-xs text-slate-500">A tour’s duration must match the itinerary’s last scheduled stop day.</p>{tours.filter((tour) => tour.defaultItineraryTemplateId === itinerary.id).length === 0 ? <p className="mt-3 text-sm text-slate-500">Not assigned to a tour.</p> : <ul className="mt-2 space-y-1 text-sm text-slate-700">{tours.filter((tour) => tour.defaultItineraryTemplateId === itinerary.id).map((tour) => <li key={tour.id}>{tour.title} ({tour.durationDays} days){tour.status !== "ARCHIVED" && <button type="button" disabled={setTour.isPending} onClick={() => void setTour.mutateAsync({ tourId: tour.id, itineraryId: null }).catch(() => undefined)} className="ml-2 text-xs text-red-700">Unassign</button>}</li>)}</ul>}<label className="mt-3 flex flex-col gap-2 text-sm text-slate-700 sm:flex-row sm:items-center">Assign or replace on a tour<select disabled={setTour.isPending || itinerary.status === "ARCHIVED"} value="" onChange={(e) => { if (e.target.value) void setTour.mutateAsync({ tourId: e.target.value, itineraryId: itinerary.id }).catch(() => undefined); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2"><option value="">Choose a tour…</option>{tours.filter((tour) => tour.status !== "ARCHIVED").map((tour) => <option key={tour.id} value={tour.id}>{tour.title} ({tour.durationDays} days)</option>)}</select></label><MutationError error={setTour.error} /></div>}
  </article>;
}

export default function AdminItinerariesPage() {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canRead = hasPermission("itinerary:read");
  const canCreate = hasPermission("itinerary:create");
  const canUpdate = hasPermission("itinerary:update");
  const canArchive = hasPermission("itinerary:archive");
  const canAssignTour = hasPermission("tour:read") && hasPermission("tour:update");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ItineraryStatus | "">("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const params: ItineraryListParams = { page, limit: 20, ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status } : {}) };
  const query = useItineraries(params, canRead);
  const tours = useManagedTours(canAssignTour);

  if (!canRead) return <section className="rounded-xl border border-amber-200 bg-amber-50 p-6"><h1 className="text-xl font-semibold text-amber-900">Itinerary access unavailable</h1><p className="mt-2 text-sm text-amber-800">Your account does not have the itinerary:read permission.</p></section>;

  return <div className="space-y-6">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-teal-700">MANAGEMENT</p><h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Itineraries</h1><p className="mt-2 text-sm text-slate-500">Build and maintain reusable trip plans and their stops.</p></div>{canCreate && <button type="button" onClick={() => setCreating((value) => !value)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"><Plus size={17} />{creating ? "Close form" : "New itinerary"}</button>}</header>
    {creating && canCreate && <CreateItineraryForm onCancel={() => setCreating(false)} />}
    <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search itineraries</span><Search size={17} className="absolute left-3 top-3 text-slate-400" /><input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search itinerary name" className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-700" /></label><label className="sm:w-52"><span className="sr-only">Filter status</span><select value={status} onChange={(e) => { setStatus(e.target.value as ItineraryStatus | ""); setPage(1); }} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label></section>
    {query.isLoading && <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-slate-500" role="status" aria-live="polite"><span className="h-6 w-6 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />Loading itineraries…</div>}
    {query.isError && <section className="rounded-xl border border-red-200 bg-red-50 p-5" role="alert"><h2 className="font-semibold text-red-900">Unable to load itineraries</h2><p className="mt-1 text-sm text-red-800">{errorText(query.error)}</p><button type="button" onClick={() => void query.refetch()} className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-900">Try again</button></section>}
    {canAssignTour && tours.isError && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800" role="status">Tour association controls are unavailable: {errorText(tours.error)}</p>}
    {query.data && !query.isError && (query.data.items.length === 0 ? <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700"><Route size={22} /></div><h2 className="mt-4 font-semibold text-slate-900">No itineraries found</h2><p className="mt-2 text-sm text-slate-500">{search || status ? "Try changing the search or status filter." : "Create an itinerary template to start planning trips."}</p>{canCreate && !search && !status && <button type="button" onClick={() => setCreating(true)} className="mt-4 font-semibold text-teal-700">Create itinerary</button>}</section> : <div className="space-y-4">{query.data.items.map((itinerary) => <ItineraryCard key={itinerary.id} itinerary={itinerary} canUpdate={canUpdate} canArchive={canArchive} canAssignTour={canAssignTour && !tours.isError} tours={tours.data ?? []} />)}{query.data.pagination.totalPages > 1 && <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"><p className="text-sm text-slate-500">Page {page} of {query.data.pagination.totalPages} · {query.data.pagination.total} itineraries</p><div className="flex gap-2"><button type="button" disabled={page <= 1 || query.isFetching} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Previous</button><button type="button" disabled={page >= query.data.pagination.totalPages || query.isFetching} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Next</button></div></div>}</div>)}
  </div>;
}
