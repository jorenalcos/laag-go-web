import { Eye, Mail, Phone, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { Inquiry } from "../types/inquiry.types";
import InquiryStatusBadge from "./InquiryStatusBadge";

interface InquiryTableProps {
  inquiries: Inquiry[];
  canRead: boolean;
}

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  return new Date(value).toLocaleDateString("en-PH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function InquiryTable({
  inquiries,
  canRead,
}: InquiryTableProps) {
  const navigate = useNavigate();

  if (inquiries.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
        <div className="rounded-full bg-slate-100 p-4 text-slate-400">
          <Mail size={24} />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-800">
          No inquiries found
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Try changing your search or status filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left">
        <thead className="border-b border-slate-100 bg-slate-50/80">
          <tr>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Guest
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Tour
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Travel date
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Guests
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Status
            </th>
            <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Received
            </th>
            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
              Action
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {inquiries.map((inquiry) => (
            <tr
              key={inquiry.id}
              className="transition hover:bg-slate-50/70"
            >
              <td className="px-5 py-4">
                <div className="font-semibold text-slate-800">
                  {inquiry.guestName}
                </div>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <Mail size={13} />
                  <span>{inquiry.guestEmail}</span>
                </div>

                {inquiry.guestPhone && (
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <Phone size={13} />
                    <span>{inquiry.guestPhone}</span>
                  </div>
                )}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {inquiry.Tour?.title ?? "Custom inquiry"}
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CalendarDays size={15} className="text-slate-400" />
                  {formatDate(inquiry.startDate)}
                </div>

                {inquiry.endDate && (
                  <p className="mt-1 pl-5 text-xs text-slate-400">
                    to {formatDate(inquiry.endDate)}
                  </p>
                )}
              </td>

              <td className="px-5 py-4 text-sm text-slate-600">
                {inquiry.guestCount}
              </td>

              <td className="px-5 py-4">
                <InquiryStatusBadge status={inquiry.status} />
              </td>

              <td className="px-5 py-4 text-sm text-slate-500">
                {formatDate(inquiry.createdAt)}
              </td>

              <td className="px-5 py-4 text-right">
                {canRead && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/admin/inquiries/${inquiry.id}`)
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                  >
                    <Eye size={15} />
                    View
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
