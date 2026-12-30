import { useState } from "react";
import axios from "axios";
import { ImagePlus, MapPin, Pencil, Plus } from "lucide-react";
import { destinationApi } from "../api/destination.api";
import { useAdminDestinations, useCreateDestination, useSetDestinationStatus, useUpdateDestination } from "../hooks/useDestinations";
import type { Destination, DestinationInput } from "../types/destination.types";

const empty: DestinationInput = { name: "", description: "", country: "", region: "", city: "", coverMediaId: null };
const fieldClass = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600";
function errorText(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) return error.response?.data?.message ?? error.message;
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function DestinationManagementPage() {
  const query = useAdminDestinations();
  const create = useCreateDestination();
  const update = useUpdateDestination();
  const setStatus = useSetDestinationStatus();
  const [editing, setEditing] = useState<Destination | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [input, setInput] = useState<DestinationInput>(empty);
  const [feedback, setFeedback] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  function openCreate() { setEditing(null); setInput(empty); setShowForm(true); setFeedback(""); }
  function openEdit(destination: Destination) {
    setEditing(destination);
    setInput({ name: destination.name, description: destination.description, country: destination.country, region: destination.region, city: destination.city, coverMediaId: destination.coverMediaId });
    setShowForm(true); setFeedback("");
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback("");
    const payload = {
      ...input,
      name: input.name.trim(), country: input.country.trim(),
      description: input.description?.trim() || null,
      region: input.region?.trim() || null, city: input.city?.trim() || null,
    };
    const onSuccess = () => { setShowForm(false); setEditing(null); setFeedback(editing ? "Destination updated." : "Destination created."); };
    if (editing) update.mutate({ id: editing.id, input: payload }, { onSuccess });
    else create.mutate(payload, { onSuccess });
  }

  async function uploadCover(file?: File) {
    if (!file) return;
    if (!new Set(["image/jpeg", "image/png", "image/webp"]).has(file.type) || file.size > 5 * 1024 * 1024) {
      setFeedback("Choose a JPEG, PNG, or WebP image no larger than 5 MB.");
      return;
    }
    setUploading(true); setUploadProgress(0); setFeedback("");
    try {
      const media = await destinationApi.uploadCover(file, setUploadProgress);
      if (media) setInput((current) => ({ ...current, coverMediaId: media.id }));
    } catch (error) { setFeedback(errorText(error)); }
    finally { setUploading(false); }
  }

  function archive(destination: Destination) {
    if (!window.confirm(`Archive ${destination.name}? It will disappear from public destination listings.`)) return;
    setStatus.mutate({ id: destination.id, status: "ARCHIVED" }, { onSuccess: () => setFeedback(`${destination.name} archived.`) });
  }

  const pending = create.isPending || update.isPending;
  const mutationError = create.isError ? create.error : update.isError ? update.error : setStatus.isError ? setStatus.error : null;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4"><div><div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-teal-700"><MapPin size={17} /> Management</div><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Destinations</h1><p className="mt-2 text-sm text-slate-500">Manage public destination details, cover images, and tour associations.</p></div><button type="button" onClick={openCreate} className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"><Plus size={16} /> New destination</button></header>
      {feedback && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{feedback}</p>}
      {mutationError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errorText(mutationError)}</p>}
      {showForm && <form onSubmit={save} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold text-slate-900">{editing ? "Edit destination" : "Create destination"}</h2><p className="mt-1 text-sm text-slate-500">The public slug is generated from the destination name.</p></div><button type="button" onClick={() => setShowForm(false)} className="text-sm text-slate-500">Close</button></div><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium text-slate-700">Name<input required minLength={2} maxLength={120} value={input.name} onChange={(event) => setInput({ ...input, name: event.target.value })} className={fieldClass} /></label><label className="text-sm font-medium text-slate-700">Country<input required minLength={2} maxLength={100} value={input.country} onChange={(event) => setInput({ ...input, country: event.target.value })} className={fieldClass} /></label><label className="text-sm font-medium text-slate-700">Region / province<input maxLength={120} value={input.region ?? ""} onChange={(event) => setInput({ ...input, region: event.target.value })} className={fieldClass} /></label><label className="text-sm font-medium text-slate-700">City<input maxLength={120} value={input.city ?? ""} onChange={(event) => setInput({ ...input, city: event.target.value })} className={fieldClass} /></label><label className="text-sm font-medium text-slate-700 sm:col-span-2">Description<textarea rows={3} maxLength={2000} value={input.description ?? ""} onChange={(event) => setInput({ ...input, description: event.target.value })} className={fieldClass} /></label></div><div className="flex flex-wrap items-center gap-4"><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"><ImagePlus size={17} />{uploading ? `Uploading ${uploadProgress}%` : "Upload cover image"}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading} onChange={(event) => { void uploadCover(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} /></label>{input.coverMediaId && <span className="text-xs text-slate-500">Cover image selected{editing?.CoverMedia?.id === input.coverMediaId ? "." : "; upload complete."}<button type="button" onClick={() => setInput({ ...input, coverMediaId: null })} className="ml-2 text-rose-700 underline">Remove</button></span>}{uploading && <progress max={100} value={uploadProgress} className="h-2 w-40 accent-teal-700" />}</div><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button><button type="submit" disabled={pending || uploading} className="rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : editing ? "Save destination" : "Create destination"}</button></div></form>}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">{query.isPending ? <p role="status" className="p-10 text-center text-slate-500">Loading destinations…</p> : query.isError ? <div className="p-10 text-center"><p role="alert" className="text-rose-700">{errorText(query.error)}</p><button type="button" onClick={() => void query.refetch()} className="mt-3 rounded-lg border px-4 py-2 text-sm">Retry</button></div> : query.data?.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400"><tr>{["Destination", "Location", "Tours", "Status", "Actions"].map((label) => <th key={label} className="px-5 py-3">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{query.data.map((item) => <tr key={item.id}><td className="px-5 py-4"><div className="flex items-center gap-3">{item.CoverMedia ? <img src={item.CoverMedia.secureUrl} alt="" className="h-12 w-16 rounded-lg object-cover" /> : <div className="h-12 w-16 rounded-lg bg-slate-100" />}<div><p className="font-semibold text-slate-800">{item.name}</p><p className="text-xs text-slate-500">/{item.slug}</p></div></div></td><td className="px-5 py-4 text-sm text-slate-600">{[item.city, item.region, item.country].filter(Boolean).join(", ")}</td><td className="px-5 py-4 text-sm">{item._count?.TourDestination ?? 0}</td><td className="px-5 py-4 text-sm">{item.status}</td><td className="px-5 py-4"><div className="flex gap-2"><button type="button" onClick={() => openEdit(item)} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold"><Pencil size={13} /> Edit</button>{item.status !== "ARCHIVED" && <button type="button" disabled={setStatus.isPending} onClick={() => archive(item)} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">Archive</button>}</div></td></tr>)}</tbody></table></div> : <div className="p-12 text-center"><h2 className="font-semibold text-slate-800">No destinations yet</h2><p className="mt-1 text-sm text-slate-500">Create a destination to use it on tours and the marketplace.</p></div>}</section>
    </div>
  );
}
