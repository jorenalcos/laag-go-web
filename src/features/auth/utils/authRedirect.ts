import type { AuthUser } from "../types/auth.types";

export function getAuthDestination(user: AuthUser) {
  return user.role === null || user.role.code === "TRAVELER"
    ? "/account"
    : "/admin/dashboard";
}
