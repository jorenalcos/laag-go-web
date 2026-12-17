import axios from "axios";
import {
  ArrowUpRight,
  CalendarCheck,
  Clock3,
  FileText,
  Inbox,
  PhilippinePeso,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useDashboardSummary } from "../hooks/useDashboardSummary";

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.data.message) return error.response.data.message;
    if (error.response?.status === 403) {
      return "Your account is not authorized to view dashboard data.";
    }
    if (!error.response) return "Unable to connect to the server. Please try again.";
  }

  return error instanceof Error ? error.message : "Unable to load dashboard data.";
}

function formatCurrency(value: string, currency: string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return `${currency} ${value}`;

  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${value}`;
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: typeof Inbox;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className="rounded-lg bg-teal-50 p-2.5 text-teal-700">
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </article>
  );
}

export default function AdminDashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useDashboardSummary();

  const stats = data
    ? [
        {
          label: "Total Inquiries",
          value: data.overview.inquiries.total.toLocaleString("en-PH"),
          description: "Inquiry records",
          icon: Inbox,
        },
        {
          label: "Total Quotations",
          value: data.overview.quotations.total.toLocaleString("en-PH"),
          description: "Quotation records",
          icon: FileText,
        },
        {
          label: "Total Bookings",
          value: data.overview.bookings.total.toLocaleString("en-PH"),
          description: "Booking records",
          icon: CalendarCheck,
        },
        {
          label: "Booking Value",
          value: formatCurrency(data.revenue.total, data.revenue.currency),
          description: `${data.revenue.bookingCount.toLocaleString("en-PH")} confirmed or completed bookings`,
          icon: PhilippinePeso,
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-teal-700">OVERVIEW</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Here's an overview of your LaagGo operations.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Clock3 size={16} />
          <span>
            {data
              ? `Updated ${formatDate(data.generatedAt)}`
              : new Date().toLocaleDateString("en-PH", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
          </span>
          {isFetching && !isLoading && <span className="text-xs">Refreshing…</span>}
        </div>
      </section>

      {isError && (
        <section className="rounded-xl border border-red-200 bg-red-50 p-5" role="alert">
          <h2 className="font-semibold text-red-900">Dashboard data unavailable</h2>
          <p className="mt-1 text-sm text-red-800">{getErrorMessage(error)}</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-900 transition hover:bg-red-100"
          >
            Try again
          </button>
        </section>
      )}

      {isLoading && (
        <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-slate-500" role="status" aria-live="polite">
          <span className="h-6 w-6 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
          Loading dashboard data…
        </div>
      )}

      {data && !isError && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
          </section>

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <article className="rounded-xl border border-slate-200 bg-white xl:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h2 className="font-semibold text-slate-900">Recent Inquiries</h2>
                  <p className="mt-1 text-xs text-slate-400">Latest customer inquiries</p>
                </div>
                <Link
                  to="/admin/inquiries"
                  className="flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-900"
                >
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>

              {data.recentActivity.inquiries.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="rounded-full bg-slate-100 p-4 text-slate-400"><Inbox size={25} /></div>
                  <h3 className="mt-4 text-sm font-semibold text-slate-800">No inquiries yet</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">New customer inquiries will appear here.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.recentActivity.inquiries.map((inquiry) => (
                    <li key={inquiry.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{inquiry.guestName}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {inquiry.Tour?.title ?? "General inquiry"} · {inquiry.guestCount} guest{inquiry.guestCount === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                        <span className="rounded-full bg-teal-50 px-2.5 py-1 font-medium text-teal-800">{inquiry.status.replaceAll("_", " ")}</span>
                        <time dateTime={inquiry.createdAt}>{formatDate(inquiry.createdAt)}</time>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="font-semibold text-slate-900">Booking Overview</h2>
                <p className="mt-1 text-xs text-slate-400">Booking status summary</p>
              </div>
              <div className="space-y-4 p-5">
                {Object.entries(data.overview.bookings.byStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-slate-600">{status.replaceAll("_", " ")}</span>
                    <span className="font-semibold tabular-nums text-slate-900">{count.toLocaleString("en-PH")}</span>
                  </div>
                ))}
                {data.overview.bookings.total === 0 && (
                  <p className="py-8 text-center text-sm text-slate-500">No booking records yet.</p>
                )}
              </div>
            </article>
          </section>
        </>
      )}

      <section className="rounded-xl border border-teal-100 bg-teal-50/60 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2 text-teal-700"><FileText size={19} /></div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">LaagGo Operations</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Manage inquiries, prepare quotations, coordinate bookings, and keep every journey connected from one place.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
