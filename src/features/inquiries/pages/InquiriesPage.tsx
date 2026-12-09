import { useState } from "react";
import { Inbox, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";

import { useInquiries } from "../hooks/useInquiries";
import { useAuthStore } from "../../auth/store/auth.store";

import InquiryFilters from "../components/InquiryFilters";
import InquiryTable from "../components/InquiryTable";

import type {
  InquiryStatus,
  InquiryListParams,
} from "../types/inquiry.types";

const PAGE_SIZE = 20;

export default function InquiriesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InquiryStatus | "">("");
  const [page, setPage] = useState(1);

  const hasPermission = useAuthStore(
    (state) => state.hasPermission,
  );

  const canRead = hasPermission("inquiry:read");

  const params: InquiryListParams = {
    page,
    limit: PAGE_SIZE,
    ...(status ? { status } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useInquiries(params);

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value: InquiryStatus | "") {
    setStatus(value);
    setPage(1);
  }

  function handleClear() {
    setSearch("");
    setStatus("");
    setPage(1);
  }

  if (!canRead) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="font-semibold text-slate-900">
          Access denied
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          You don't have permission to view inquiries.
        </p>
      </div>
    );
  }

  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-teal-700">
            <Inbox size={17} />
            OPERATIONS
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Inquiries
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage customer inquiries, review travel requests, and coordinate assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">
              Total inquiries matching filters
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {isLoading ? "—" : (pagination?.total ?? 0).toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
            <Inbox size={22} />
          </div>
        </div>
      </section>

      {/* Filters and table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-100/50">
        <div className="border-b border-slate-100 p-5">
          <InquiryFilters
            search={search}
            status={status}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onClear={handleClear}
          />
        </div>

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
          </div>
        ) : isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <p className="font-semibold text-slate-800">
              Unable to load inquiries
            </p>

            <p className="mt-2 text-sm text-red-600">
              {error instanceof Error
                ? error.message
                : "Something went wrong."}
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <InquiryTable
              inquiries={data?.items ?? []}
              canRead={canRead}
            />

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                {pagination && pagination.total > 0 ? (
                  <>
                    Showing{" "}
                    {(pagination.page - 1) * pagination.limit + 1}
                    {"–"}
                    {Math.min(
                      pagination.page * pagination.limit,
                      pagination.total,
                    )}
                    {" "}of {pagination.total} inquiries
                  </>
                ) : (
                  "No inquiries to display"
                )}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination || page <= 1 || isFetching}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="px-2 text-sm text-slate-500">
                  {pagination?.page ?? 1} / {Math.max(pagination?.totalPages ?? 1, 1)}
                </span>

                <button
                  type="button"
                  disabled={
                    !pagination ||
                    page >= pagination.totalPages ||
                    isFetching
                  }
                  onClick={() => setPage((current) => current + 1)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}