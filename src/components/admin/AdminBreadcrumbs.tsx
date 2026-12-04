import { ChevronRight, Home } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const labels: Record<string, string> = {
  admin: "Administration",
  dashboard: "Dashboard",
  inquiries: "Inquiries",
  quotations: "Quotations",
  bookings: "Bookings",
  tours: "Tours",
  itineraries: "Itineraries",
  users: "Users & Roles",
  settings: "Settings",
};

export default function AdminBreadcrumbs() {
  const location = useLocation();

  const segments = location.pathname
    .split("/")
    .filter(Boolean);

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2">
      <Link
        to="/admin/dashboard"
        aria-label="Dashboard"
        className="text-slate-400 transition hover:text-teal-700"
      >
        <Home size={15} />
      </Link>

      {segments.slice(1).map((segment, index) => {
        const path = `/admin/${segments.slice(1, index + 2).join("/")}`;
        const isLast = index === segments.length - 2;
        const label = labels[segment] ?? "Details";

        return (
          <div key={`${segment}-${index}`} className="flex items-center gap-2">
            <ChevronRight size={14} className="text-slate-300" />

            {isLast ? (
              <span className="text-sm font-medium text-slate-800">
                {label}
              </span>
            ) : (
              <Link
                to={path}
                className="text-sm text-slate-400 hover:text-teal-700"
              >
                {label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}