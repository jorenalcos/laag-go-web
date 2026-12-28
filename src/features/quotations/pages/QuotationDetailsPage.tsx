import { useState } from "react";
import { ArrowLeft, CalendarDays, Mail, Pencil, UserRound } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { useAuthStore } from "../../auth/store/auth.store";
import QuotationForm from "../components/QuotationForm";
import QuotationStatusBadge from "../components/QuotationStatusBadge";
import {
  useChangeQuotationStatus,
  useQuotation,
  useUpdateQuotation,
} from "../hooks/useQuotations";
import { quotationErrorMessage } from "../utils/quotationError";

import type {
  Quotation,
  QuotationStatus,
  UpdateQuotationInput,
} from "../types/quotation.types";

function formatDate(value: string | null) {
  if (!value) return "Not set";
  return new Date(value).toLocaleString("en-PH", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function availableTransitions(quotation: Quotation): QuotationStatus[] {
  if (quotation.status === "DRAFT") return ["SENT", "CANCELLED"];
  if (quotation.status !== "SENT") return [];

  const validityPassed = Boolean(
    quotation.validUntil &&
    new Date(quotation.validUntil).getTime() <= Date.now()
  );
  const transitions: QuotationStatus[] = ["REJECTED", "CANCELLED"];
  if (validityPassed) transitions.push("EXPIRED");
  else transitions.unshift("ACCEPTED");
  return transitions;
}

const transitionLabels: Record<QuotationStatus, string> = {
  DRAFT: "Draft",
  SENT: "Mark as sent",
  ACCEPTED: "Mark accepted",
  REJECTED: "Mark rejected",
  EXPIRED: "Mark expired",
  CANCELLED: "Cancel quotation",
};

export default function QuotationDetailsPage() {
  const { id = "" } = useParams();
  const [isEditing, setIsEditing] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canUpdate = hasPermission("quotation:update");
  const quotationQuery = useQuotation(id);
  const updateQuotation = useUpdateQuotation();
  const changeStatus = useChangeQuotationStatus();
  const quotation = quotationQuery.data;
  const created =
    location.state !== null &&
    typeof location.state === "object" &&
    "created" in location.state &&
    location.state.created === true;

  function handleUpdate(payload: UpdateQuotationInput) {
    updateQuotation.mutate(
      { id, payload },
      { onSuccess: () => setIsEditing(false) },
    );
  }

  if (quotationQuery.isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
      </div>
    );
  }

  if (quotationQuery.isError || !quotation) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="font-semibold text-slate-900">Unable to load quotation</h1>
        <p role="alert" className="mt-2 text-sm text-red-600">
          {quotationErrorMessage(quotationQuery.error, "Quotation not found.")}
        </p>
        <button
          type="button"
          onClick={() => void quotationQuery.refetch()}
          className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Try again
        </button>
      </div>
    );
  }

  const actions = canUpdate ? availableTransitions(quotation) : [];
  const mutationError = updateQuotation.isError
    ? quotationErrorMessage(updateQuotation.error, "Unable to update quotation.")
    : changeStatus.isError
      ? quotationErrorMessage(changeStatus.error, "Unable to change quotation status.")
      : undefined;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <button
            type="button"
            onClick={() => navigate("/admin/quotations")}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-teal-700"
          >
            <ArrowLeft size={16} /> Quotations
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Quotation v{quotation.version}
            </h1>
            <QuotationStatusBadge status={quotation.status} />
          </div>
          <p className="mt-2 text-sm text-slate-500">
            Inquiry {quotation.inquiryId} · Created {formatDate(quotation.createdAt)}
          </p>
        </div>
        {canUpdate && quotation.status === "DRAFT" && !isEditing && (
          <button
            type="button"
            onClick={() => {
              updateQuotation.reset();
              setIsEditing(true);
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil size={15} /> Edit draft
          </button>
        )}
      </section>

      {created && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Draft quotation created.
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <UserRound size={17} className="text-teal-700" /> Inquiry guest
            </div>
            <p className="mt-3 text-lg font-semibold text-slate-900">
              {quotation.Inquiry.guestName}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
              <Mail size={15} /> {quotation.Inquiry.guestEmail}
            </p>
            {quotation.Inquiry.guestPhone && (
              <p className="mt-1 text-sm text-slate-500">
                {quotation.Inquiry.guestPhone}
              </p>
            )}
          </div>
          <div className="grid gap-3 text-sm sm:min-w-64">
            <p className="text-slate-600">
              Inquiry status: <strong className="text-slate-800">{quotation.Inquiry.status.replaceAll("_", " ")}</strong>
            </p>
            <p className="text-slate-600">
              Guests: <strong className="text-slate-800">{quotation.Inquiry.guestCount}</strong>
            </p>
            <p className="flex items-center gap-2 text-slate-600">
              <CalendarDays size={15} className="text-slate-400" />
              Travel: {formatDate(quotation.Inquiry.startDate)}
            </p>
          </div>
        </div>
      </section>

      {isEditing ? (
        <QuotationForm
          key={quotation.id}
          quotation={quotation}
          pending={updateQuotation.isPending}
          submitError={mutationError}
          onCancel={() => setIsEditing(false)}
          onSubmit={(payload) => {
            if (!("inquiryId" in payload)) handleUpdate(payload);
          }}
        />
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-100/50">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Pricing</h2>
              <p className="mt-1 text-sm text-slate-500">
                {quotation.QuotationItem.length} item(s) · {quotation.currency}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Quotation total
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {quotation.currency} {quotation.sellingTotal}
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/80">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase text-slate-400">Description</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-400">Quantity</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-400">Unit price</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase text-slate-400">Line total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotation.QuotationItem.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-4 text-sm font-medium text-slate-800">{item.description}</td>
                    <td className="px-5 py-4 text-right text-sm text-slate-600">{item.quantity}</td>
                    <td className="px-5 py-4 text-right text-sm text-slate-600">{quotation.currency} {item.unitPrice}</td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-slate-800">{quotation.currency} {item.lineTotal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {quotation.terms && (
            <div className="border-t border-slate-100 p-5">
              <h3 className="text-sm font-semibold text-slate-800">Terms</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{quotation.terms}</p>
            </div>
          )}
          <div className="grid gap-3 border-t border-slate-100 p-5 text-sm sm:grid-cols-3">
            <p className="text-slate-500">Valid until: <span className="font-medium text-slate-800">{formatDate(quotation.validUntil)}</span></p>
            <p className="text-slate-500">Sent: <span className="font-medium text-slate-800">{formatDate(quotation.sentAt)}</span></p>
            <p className="text-slate-500">Accepted: <span className="font-medium text-slate-800">{formatDate(quotation.acceptedAt)}</span></p>
          </div>
        </section>
      )}

      {!isEditing && actions.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50">
          <h2 className="text-base font-semibold text-slate-900">Status actions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Changes are checked against the quotation's current status and validity date.
          </p>
          {mutationError && (
            <p role="alert" className="mt-3 text-sm text-red-700">{mutationError}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {actions.map((status) => (
              <button
                key={status}
                type="button"
                disabled={changeStatus.isPending}
                onClick={() => changeStatus.mutate({ id, status })}
                className={`h-10 rounded-lg border px-4 text-sm font-semibold transition disabled:opacity-50 ${
                  status === "CANCELLED" || status === "REJECTED"
                    ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                    : "border-teal-200 text-teal-800 hover:bg-teal-50"
                }`}
              >
                {changeStatus.isPending ? "Updating..." : transitionLabels[status]}
              </button>
            ))}
          </div>
        </section>
      )}

      {mutationError && !(actions.length > 0) && (
        <p role="alert" className="text-sm text-red-700">{mutationError}</p>
      )}
    </div>
  );
}