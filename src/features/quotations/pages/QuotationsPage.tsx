import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../../auth/store/auth.store";
import QuotationStatusBadge from "../components/QuotationStatusBadge";
import { useQuotations } from "../hooks/useQuotations";
import { quotationErrorMessage } from "../utils/quotationError";

import type { QuotationStatus } from "../types/quotation.types";

const PAGE_SIZE = 20;

const statusOptions: { value: QuotationStatus | ""; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "SENT", label: "Sent" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(value: string | null) {
  if (!value) return "Not set";

  return new Date(value).toLocaleDateString("en-PH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function QuotationsPage() {
  const [status, setStatus] = useState<QuotationStatus | "">("");
  const [inquiryId, setInquiryId] = useState("");
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canRead = hasPermission("quotation:read");
  const canCreate =
    hasPermission("quotation:create") && hasPermission("inquiry:read");
  const params = {
    page,
    limit: PAGE_SIZE,
    ...(status ? { status } : {}),
    ...(inquiryId.trim() ? { inquiryId: inquiryId.trim() } : {}),
  };
  const { data, isLoading, isFetching, isError, error, refetch } =
    useQuotations(params);

  if (!canRead) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="font-semibold text-slate-900">Access denied</h2>
        <p className="mt-2 text-sm text-slate-500">
          You don't have permission to view quotations.
        </p>
      </div>
    );
  }

  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-teal-700">
            <FileText size={17} />
            OPERATIONS
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quotations
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review quotation versions, pricing, and status for guest inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh quotations"
            title="Refresh quotations"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </button>
          {canCreate && (
            <button
              type="button"
              onClick={() => navigate("/admin/quotations/new")}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              <Plus size={16} />
              New quotation
            </button>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Quotations matching filters</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {isLoading ? "—" : (pagination?.total ?? 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
            <FileText size={22} />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-100/50">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold text-slate-800">Quotation records</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="text-sm text-slate-600">
              Inquiry ID
              <input
                value={inquiryId}
                onChange={(event) => {
                  setInquiryId(event.target.value);
                  setPage(1);
                }}
                placeholder="Filter by inquiry ID"
                className="ml-2 h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
              />
            </label>
            <label className="text-sm text-slate-600">
              Status
              <select
                value={status}
                onChange={(event) => {
                  const selected = statusOptions.find(
                    (option) => option.value === event.target.value,
                  );
                  setStatus(selected?.value ?? "");
                  setPage(1);
                }}
                className="ml-2 h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
          </div>
        ) : isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <p className="font-semibold text-slate-800">Unable to load quotations</p>
            <p role="alert" className="mt-2 text-sm text-red-600">
              {quotationErrorMessage(error, "Something went wrong.")}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Try again
            </button>
          </div>
        ) : data?.items.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/80">
                <tr>
                  {[
                    "Quotation",
                    "Inquiry guest",
                    "Inquiry status",
                    "Total",
                    "Valid until",
                    "Status",
                    "",
                  ].map((heading) => (
                    <th
                      key={heading || "action"}
                      className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((quotation) => (
                  <tr key={quotation.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        Version {quotation.version}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Created {formatDate(quotation.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {quotation.Inquiry.guestName}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {quotation.Inquiry.guestEmail}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {quotation.Inquiry.status.replaceAll("_", " ")}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-800">
                      {quotation.currency} {quotation.sellingTotal}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(quotation.validUntil)}
                    </td>
                    <td className="px-5 py-4">
                      <QuotationStatusBadge status={quotation.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/admin/quotations/${quotation.id}`)
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400">
              <FileText size={24} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              No quotations found
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              {status || inquiryId.trim()
                ? "Try changing or clearing the filters."
                : "Create a draft from an existing inquiry to get started."}
            </p>
          </div>
        )}

        {!isLoading && !isError && data?.items.length ? (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Showing {(pagination!.page - 1) * pagination!.limit + 1}–
              {Math.min(pagination!.page * pagination!.limit, pagination!.total)}
              {" of "}{pagination!.total} quotations
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination || page <= 1 || isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span className="px-2 text-sm text-slate-500">
                {pagination?.page ?? 1} / {Math.max(pagination?.totalPages ?? 1, 1)}
              </span>
              <button
                type="button"
                disabled={!pagination || page >= pagination.totalPages || isFetching}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
