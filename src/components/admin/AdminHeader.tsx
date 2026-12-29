import { Bell, Menu, LogOut } from "lucide-react";
import AdminBreadcrumbs from "./AdminBreadcrumbs";
import { useAuthStore } from "../../features/auth/store/auth.store";

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export default function AdminHeader({
  onMenuClick,
}: AdminHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  function handleLogout() {
    logout();
    window.location.replace("/admin/login");
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="hidden sm:block">
          <AdminBreadcrumbs />
        </div>

        <div className="sm:hidden">
          <p className="text-sm font-semibold text-slate-900">
            LaagGo Admin
          </p>
          <p className="max-w-36 truncate text-xs text-slate-500">
            {user?.organization?.name ?? "No organization membership"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          title="Notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={19} />
        </button>

        <div className="hidden h-8 w-px bg-slate-200 sm:block" />

        <div className="hidden text-right sm:block">
          <p className="max-w-40 truncate text-sm font-semibold text-slate-800">
            {user?.name}
          </p>
          <p className="max-w-52 truncate text-xs text-slate-500" title={user?.organization?.name ?? "No organization membership"}>
            {user?.organization?.name ?? "No organization membership"}
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
          {user?.name?.charAt(0).toUpperCase() ?? "U"}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
