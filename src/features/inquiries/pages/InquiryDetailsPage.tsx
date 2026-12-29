import { useState, type FormEvent } from "react";
import axios from "axios";
import { ArrowLeft, CalendarDays, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "../../auth/store/auth.store";
import { useAssignInquiry, useInquiry, useInquiryAssignmentHistory, useUpdateInquiry } from "../hooks/useInquiries";
import AssignOperatorDialog from "../components/AssignOperatorDialog";
import InquiryStatusBadge from "../components/InquiryStatusBadge";
import type { InquiryStatus } from "../types/inquiry.types";

const statuses: InquiryStatus[] = ["NEW", "REVIEWING", "PROVIDER_ASSIGNED", "QUOTED", "ACCEPTED", "LOST", "CANCELLED"];
const inputClass = "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10";

function errorText(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error) && error.response?.data.message) return error.response.data.message;
  return error instanceof Error ? error.message : fallback;
}
function date(value: string | null) {
  return value ? new Date(value).toLocaleDateString("en-PH", { day: "numeric", month: "short", year: "numeric" }) : "Not specified";
}

export default function InquiryDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canRead = hasPermission("inquiry:read");
  const canUpdate = hasPermission("inquiry:update");
  const canAssign = hasPermission("inquiry:assign");
  const canCreateQuotation = hasPermission("quotation:create");
  const query = useInquiry(id);
  const history = useInquiryAssignmentHistory(id);
  const update = useUpdateInquiry();
  const assign = useAssignInquiry();
  const [statusDraft, setStatusDraft] = useState<{ id: string; value: InquiryStatus } | null>(null);
  const [notesDraft, setNotesDraft] = useState<{ id: string; value: string } | null>(null);
  const [showAssign, setShowAssign] = useState(false);
  const [success, setSuccess] = useState("");
  const [formError, setFormError] = useState("");
  const inquiry = query.data;
  const status = statusDraft?.id === id ? statusDraft.value : inquiry?.status ?? "NEW";
  const internalNotes = notesDraft?.id === id ? notesDraft.value : inquiry?.internalNotes ?? "";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inquiry) return;
    const payload = {
      ...(status !== inquiry.status ? { status } : {}),
      ...(internalNotes.trim() !== (inquiry.internalNotes ?? "") ? { internalNotes: internalNotes.trim() || null } : {}),
    };
    if (Object.keys(payload).length === 0) return;
    setFormError(""); setSuccess("");
    try { await update.mutateAsync({ id, payload }); setSuccess("Inquiry updated successfully."); }
    catch (error) { setFormError(errorText(error, "Unable to update inquiry.")); }
  }

  async function assignOperator(operatorId: string) {
    setFormError(""); setSuccess("");
    await assign.mutateAsync({ id, payload: { assignedUserId: operatorId } });
    setShowAssign(false); setSuccess("Inquiry assigned successfully.");
    void history.refetch();
  }

  if (!canRead) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">You don’t have permission to view inquiries.</div>;
  if (query.isLoading) return <div className="flex min-h-56 items-center justify-center text-sm text-slate-500">Loading inquiry…</div>;
  if (query.isError || !inquiry) return <section className="rounded-xl border border-slate-200 bg-white p-10 text-center"><h1 className="font-semibold text-slate-800">Unable to load inquiry</h1><p role="alert" className="mt-2 text-sm text-rose-700">{errorText(query.error, "Inquiry not found.")}</p><button type="button" onClick={() => void query.refetch()} className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white">Try again</button></section>;

  return <div className="mx-auto max-w-5xl space-y-6">
    <header><button type="button" onClick={() => navigate("/admin/inquiries")} className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-teal-700"><ArrowLeft size={16} /> Inquiries</button><div className="flex flex-wrap items-center gap-3"><div><p className="text-sm font-semibold text-teal-700">INQUIRY DETAILS</p><h1 className="mt-1 text-2xl font-bold text-slate-900">{inquiry.guestName}</h1></div><InquiryStatusBadge status={inquiry.status} /></div><p className="mt-2 text-sm text-slate-500">Received {new Date(inquiry.createdAt).toLocaleString("en-PH")}</p></header>
    {success && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{success}</p>}
    {formError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{formError}</p>}
    <section className="grid gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2"><div><h2 className="flex items-center gap-2 font-semibold text-slate-900"><UserRound size={17} /> Guest details</h2><p className="mt-3 text-lg font-semibold">{inquiry.guestName}</p><a className="mt-1 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-teal-700" href={`mailto:${inquiry.guestEmail}`}><Mail size={14} />{inquiry.guestEmail}</a>{inquiry.guestPhone && <p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><Phone size={14} />{inquiry.guestPhone}</p>}</div><div className="space-y-2 text-sm text-slate-600"><p><strong>Tour:</strong> {inquiry.Tour?.title ?? "Custom inquiry"}</p><p><strong>Guests:</strong> {inquiry.guestCount}</p><p className="flex items-center gap-2"><CalendarDays size={14} />{date(inquiry.startDate)} – {date(inquiry.endDate)}</p>{inquiry.pickupLocation && <p className="flex items-center gap-2"><MapPin size={14} />{inquiry.pickupLocation}</p>}</div>{inquiry.specialRequests && <div className="sm:col-span-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Special requests</h3><p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{inquiry.specialRequests}</p></div>}</section>
    {inquiry.GuestItinerary && <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">Requested itinerary: {inquiry.GuestItinerary.name}</h2><p className="mt-1 text-sm text-slate-500">{inquiry.GuestItinerary.durationDays} days</p><ol className="mt-4 space-y-3">{inquiry.GuestItinerary.GuestItineraryStop.map((stop) => <li key={stop.id} className="rounded-lg bg-slate-50 p-3"><p className="text-xs font-semibold text-teal-700">Day {stop.dayNumber}</p><p className="mt-1 text-sm font-semibold text-slate-800">{stop.name}</p>{stop.description && <p className="mt-1 text-sm text-slate-600">{stop.description}</p>}</li>)}</ol></section>}
    <section className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Inquiry assignment</h2><p className="mt-1 text-sm text-slate-500">{inquiry.assignedUserId ? "An Admin or Operator is assigned." : "Not assigned."}</p></div>{canAssign && <button type="button" onClick={() => setShowAssign(true)} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800">{inquiry.assignedUserId ? "Change assignee" : "Assign inquiry"}</button>}</div><h3 className="mt-5 border-t border-slate-100 pt-4 text-sm font-semibold text-slate-800">Assignment history</h3>{history.isLoading ? <p className="mt-3 text-sm text-slate-500">Loading history…</p> : history.isError ? <p role="alert" className="mt-3 text-sm text-rose-700">{errorText(history.error, "Unable to load assignment history.")}</p> : history.data?.assignments.length ? <ul className="mt-3 divide-y divide-slate-100">{history.data.assignments.map((item) => <li key={item.id} className="py-3 text-sm"><p className="font-medium text-slate-800">Assigned to {item.AssignedUser.name}</p><p className="mt-1 text-xs text-slate-500">By {item.AssignedBy.name} · {new Date(item.assignedAt).toLocaleString("en-PH")}</p></li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No assignment history.</p>}</section>
    <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">Operations</h2><form onSubmit={(event) => void save(event)} className="mt-4 grid gap-4"><label className="text-sm text-slate-600">Status<select value={status} onChange={(event) => setStatusDraft({ id, value: event.target.value as InquiryStatus })} disabled={!canUpdate || update.isPending} className={inputClass}>{statuses.map((value) => <option key={value} value={value} disabled={value === "NEW" && inquiry.status !== "NEW"}>{value.replaceAll("_", " ")}</option>)}</select></label><label className="text-sm text-slate-600">Internal notes<textarea value={internalNotes} onChange={(event) => setNotesDraft({ id, value: event.target.value })} maxLength={5000} rows={5} disabled={!canUpdate || update.isPending} className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-sm disabled:bg-slate-50" /></label>{canUpdate && <button type="submit" disabled={update.isPending || (status === inquiry.status && internalNotes.trim() === (inquiry.internalNotes ?? ""))} className="justify-self-start rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{update.isPending ? "Saving…" : "Save inquiry"}</button>}</form>{!canUpdate && <p className="mt-3 text-xs text-slate-500">You have read-only inquiry access.</p>}</section>
    {canCreateQuotation && <Link to="/admin/quotations/new" className="inline-flex rounded-lg border border-teal-200 px-4 py-2.5 text-sm font-semibold text-teal-800">Create quotation</Link>}
    {showAssign && canAssign && <AssignOperatorDialog currentAssigneeId={inquiry.assignedUserId} onClose={() => setShowAssign(false)} onAssign={assignOperator} isPending={assign.isPending} error={assign.error} />}
  </div>;
}
