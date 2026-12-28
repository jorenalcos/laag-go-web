export type ManagedUserStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";
export type SystemDataScope = "ALL" | "ASSIGNED";

export interface SystemRoleSummary {
  id: string;
  code: string;
  name: string;
  dataScope: SystemDataScope;
}

export interface OrganizationMembershipSummary {
  id: string;
  role: "OWNER" | "ADMIN" | "STAFF";
  createdAt: string;
  updatedAt: string;
  Organization: {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: ManagedUserStatus;
  roleId: string | null;
  createdAt: string;
  updatedAt: string;
  systemRole: SystemRoleSummary | null;
  organizationMemberships: OrganizationMembershipSummary[];
}

export interface UserListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ManagedUserStatus;
}

export interface UserListResult {
  items: ManagedUser[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface CreateManagedUserInput {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  roleId?: string | null;
}

export interface UpdateManagedUserInput {
  name?: string;
  email?: string;
  phone?: string | null;
}

export interface ManagedRole {
  id: string;
  code: string;
  name: string;
  description: string | null;
  dataScope: SystemDataScope;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  assignedUserCount: number;
  permissions?: ManagedPermission[];
}

export interface ManagedPermission {
  id: string;
  code: string;
  name: string;
  description: string | null;
  createdAt?: string;
  updatedAt?: string;
}
