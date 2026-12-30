import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import type { UserRole } from "../types/auth.types";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  requiredPermission?: string;
  allowRoleless?: boolean;
  redirectTo?: string;
}

export default function ProtectedRoute({
  allowedRoles,
  requiredPermission,
  allowRoleless = false,
  redirectTo = "/admin/login",
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, isInitialized } = useAuthStore();

  if (!isInitialized || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={redirectTo} replace />;
  }

  if (
    allowedRoles &&
    (user.role
      ? !allowedRoles.includes(user.role.code)
      : !allowRoleless)
  ) {
    return <Navigate to="/admin/unauthorized" replace />;
  }

  if (
    requiredPermission &&
    !user.permissions.includes(requiredPermission)
  ) {
    return <Navigate to="/admin/unauthorized" replace />;
  }

  return <Outlet />;
}
