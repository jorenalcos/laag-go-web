import type { InquiryStatus } from "../types/inquiry.types";

const statusStyles: Record<InquiryStatus, string> = {
  NEW: "bg-blue-50 text-blue-700 ring-blue-600/20",
  REVIEWING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  PROVIDER_ASSIGNED: "bg-violet-50 text-violet-700 ring-violet-600/20",
  QUOTED: "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  ACCEPTED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  LOST: "bg-rose-50 text-rose-700 ring-rose-600/20",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

const statusLabels: Record<InquiryStatus, string> = {
  NEW: "New",
  REVIEWING: "Reviewing",
  PROVIDER_ASSIGNED: "Provider Assigned",
  QUOTED: "Quoted",
  ACCEPTED: "Accepted",
  LOST: "Lost",
  CANCELLED: "Cancelled",
};

interface InquiryStatusBadgeProps {
  status: InquiryStatus;
}

export default function InquiryStatusBadge({
  status,
}: InquiryStatusBadgeProps) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}