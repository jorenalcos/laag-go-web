import { Search, X } from "lucide-react";
import type { InquiryStatus } from "../types/inquiry.types";

interface InquiryFiltersProps {
  search: string;
  status: InquiryStatus | "";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: InquiryStatus | "") => void;
  onClear: () => void;
}

const statuses: { value: InquiryStatus | ""; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "NEW", label: "New" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "PROVIDER_ASSIGNED", label: "Provider Assigned" },
  { value: "QUOTED", label: "Quoted" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "LOST", label: "Lost" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function InquiryFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onClear,
}: InquiryFiltersProps) {
  const hasFilters = search.length > 0 || status !== "";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search guest name, email, or phone..."
          className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
        />
      </div>

      <select
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as InquiryStatus | "")
        }
        className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 sm:w-52"
      >
        {statuses.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <X size={16} />
          Clear
        </button>
      )}
    </div>
  );
}