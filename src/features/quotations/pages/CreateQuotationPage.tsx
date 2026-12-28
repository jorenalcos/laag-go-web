import { useState } from "react";
import { ArrowLeft, FileText, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuthStore } from "../../auth/store/auth.store";
import { useInquiries } from "../../inquiries/hooks/useInquiries";
import type { Inquiry } from "../../inquiries/types/inquiry.types";
import QuotationForm from "../components/QuotationForm";
import { useCreateQuotation } from "../hooks/useQuotations";
import { quotationErrorMessage } from "../utils/quotationError";

import type { CreateQuotationInput } from "../types/quotation.types";

function formatDate(value: string | null) {
  if (!value) return "Date not specified";
  return new Date(value).toLocaleDateString("en-PH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function CreateQuotationPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const navigate = useNavigate();
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canReadInquiries = hasPermission("inquiry:read");
  const inquiryQuery = useInquiries({
    page,
    limit: 20,
    ...(search.trim() ? { search: search.trim() } : {}),
  });
  const createQuotation = useCreateQuotation();
  function handleSubmit(payload: CreateQuotationInput) {
    createQuotation.mutate(payload, {
      onSuccess: (quotation) =>
        navigate(`/admin/quotations/${quotation.id}`, {
          state: { created: true },
        }),
    });
  }

  if (!canReadInquiries) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="font-semibold text-slate-900">Access denied</h2>
        <p className="mt-2 text-sm text-slate-500">
          You need inquiry read access to choose an existing inquiry.
        </p>
      </div>
    );
  }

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
          <div className="flex items-center gap-2 text-sm font-medium text-teal-700">
            <FileText size={17} /> NEW DRAFT
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Create quotation
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Choose a scoped inquiry, then enter its quotation items and terms.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Select inquiry
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Results follow your inquiry access scope.
            </p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search inquiries</span>
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search guest, email, phone..."
              className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
            />
          </label>
        </div>

        {inquiryQuery.isLoading ? (
          <div className="flex min-h-40 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
          </div>
        ) : inquiryQuery.isError ? (
          <div className="py-8 text-center">
            <p className="font-medium text-slate-800">Unable to load inquiries</p>
            <p role="alert" className="mt-2 text-sm text-red-600">
              {quotationErrorMessage(
                inquiryQuery.error,
                "Something went wrong.",
              )}
            </p>
            <button
              type="button"
              onClick={() => void inquiryQuery.refetch()}
              className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Try again
            </button>
          </div>
        ) : inquiryQuery.data?.items.length ? (
          <>
            <div className="mt-5 divide-y divide-slate-100 rounded-lg border border-slate-100">
              {inquiryQuery.data.items.map((inquiry) => (
                <label
                  key={inquiry.id}
                  className={`flex cursor-pointer items-start gap-3 p-4 transition hover:bg-slate-50 ${
                    selectedInquiry?.id === inquiry.id ? "bg-teal-50/70" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="inquiry"
                    value={inquiry.id}
                    checked={selectedInquiry?.id === inquiry.id}
                    onChange={() => setSelectedInquiry(inquiry)}
                    className="mt-1 accent-teal-700"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-800">
                      {inquiry.guestName}
                    </span>
                    <span className="mt-1 block text-sm text-slate-500">
                      {inquiry.guestEmail}
                      {inquiry.guestPhone ? ` · ${inquiry.guestPhone}` : ""}
                    </span>
                    <span className="mt-1 block text-xs text-slate-400">
                      {inquiry.status.replaceAll("_", " ")} · {inquiry.guestCount} guest(s)
                      {" · "}{formatDate(inquiry.startDate)}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            {inquiryQuery.data.pagination.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Page {inquiryQuery.data.pagination.page} of {inquiryQuery.data.pagination.totalPages}
                  {" · "}{inquiryQuery.data.pagination.total} inquiries
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || inquiryQuery.isFetching}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={
                      page >= inquiryQuery.data.pagination.totalPages ||
                      inquiryQuery.isFetching
                    }
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="py-10 text-center">
            <p className="font-semibold text-slate-800">No inquiries found</p>
            <p className="mt-1 text-sm text-slate-500">
              Search for another guest or check back when an inquiry is available in your scope.
            </p>
          </div>
        )}
      </section>

      {selectedInquiry && (
        <section>
          <div className="mb-4 rounded-lg border border-teal-100 bg-teal-50/60 p-4 text-sm text-teal-900">
            Draft for <strong>{selectedInquiry.guestName}</strong> · {selectedInquiry.guestEmail}
          </div>
          <QuotationForm
            inquiryId={selectedInquiry.id}
            pending={createQuotation.isPending}
            submitError={
              createQuotation.isError
                ? quotationErrorMessage(
                    createQuotation.error,
                    "Unable to create quotation.",
                  )
                : undefined
            }
            onSubmit={(payload) => {
              if ("inquiryId" in payload) handleSubmit(payload);
            }}
          />
        </section>
      )}
    </div>
  );
}