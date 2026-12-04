import {
  CalendarCheck,
  Inbox,
  FileText,
  Users,
  ArrowUpRight,
  Clock3,
} from "lucide-react";

const stats = [
  {
    label: "Total Inquiries",
    value: "—",
    description: "Inquiry records",
    icon: Inbox,
  },
  {
    label: "Active Quotations",
    value: "—",
    description: "Pending customer response",
    icon: FileText,
  },
  {
    label: "Total Bookings",
    value: "—",
    description: "Booking records",
    icon: CalendarCheck,
  },
  {
    label: "Active Operators",
    value: "—",
    description: "Registered operators",
    icon: Users,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-teal-700">
            OVERVIEW
          </p>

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
            {new Date().toLocaleDateString("en-PH", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <div className="rounded-lg bg-teal-50 p-2.5 text-teal-700">
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {stat.description}
              </p>
            </article>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-slate-900">
                Recent Inquiries
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Latest customer inquiries
              </p>
            </div>

            <button
              type="button"
              disabled
              className="flex items-center gap-1 text-sm font-medium text-teal-700 opacity-50"
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400">
              <Inbox size={25} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              Dashboard data not connected
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
              Recent inquiries will appear here once we connect the dashboard
              API.
            </p>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Booking Overview
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Booking status summary
            </p>
          </div>

          <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400">
              <CalendarCheck size={25} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              No dashboard data yet
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Booking statistics will appear here when the dashboard endpoint
              is connected.
            </p>
          </div>
        </article>
      </section>

      <section className="rounded-xl border border-teal-100 bg-teal-50/60 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2 text-teal-700">
            <FileText size={19} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              LaagGo Operations
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Manage inquiries, prepare quotations, coordinate bookings, and
              keep every journey connected from one place.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}