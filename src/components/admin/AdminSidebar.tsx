import {
  LayoutDashboard,
  Inbox,
  FileText,
  CalendarCheck,
  Map,
  Route,
  Users,
  X,
  Compass,
  MapPin,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../features/auth/store/auth.store";

interface AdminSidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const navigation = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/admin/dashboard",
        permission: "dashboard:view",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        label: "Inquiries",
        path: "/admin/inquiries",
        permission: "inquiry:read",
        icon: Inbox,
      },
      {
        label: "Quotations",
        path: "/admin/quotations",
        permission: "quotation:read",
        icon: FileText,
      },
      {
        label: "Bookings",
        path: "/admin/bookings",
        permission: "booking:read",
        icon: CalendarCheck,
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        label: "Tours",
        path: "/admin/tours",
        permission: "tour:read",
        icon: Map,
      },
      {
        label: "Destinations",
        path: "/admin/destinations",
        permission: "destination:read",
        icon: MapPin,
      },
      {
        label: "Itineraries",
        path: "/admin/itineraries",
        permission: "itinerary:read",
        icon: Route,
      },
      {
        label: "Users & Roles",
        path: "/admin/users",
        permissions: ["user:read", "role:read"],
        icon: Users,
      },
    ],
  },
];

export default function AdminSidebar({
  mobileOpen,
  onClose,
}: AdminSidebarProps) {
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const user = useAuthStore((state) => state.user);

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-lg font-bold text-white">
              L
            </div>

            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                LaagGo
              </p>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-400">
                ADMINISTRATION
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3 rounded-xl bg-teal-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
              {user?.name?.charAt(0).toUpperCase() ?? "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user?.name}
              </p>
              <p className="text-xs text-teal-700">
                {user?.role?.name ?? "No system role"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((group) => {
            const visibleItems = group.items.filter((item) =>
              item.permission
                ? hasPermission(item.permission)
                : item.permissions?.some((permission) => hasPermission(permission)) ?? false,
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.label}>
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {group.label}
                </p>

                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                            isActive
                              ? "bg-teal-50 text-teal-800"
                              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`
                        }
                      >
                        <Icon size={18} strokeWidth={1.8} />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Compass size={15} />
            <span>Every Journey, Connected.</span>
          </div>
        </div>
      </aside>
    </>
  );
}
