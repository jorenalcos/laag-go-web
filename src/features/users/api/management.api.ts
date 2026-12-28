import api from "../../../lib/axios";
import type {
  CreateManagedUserInput,
  ManagedPermission,
  ManagedRole,
  ManagedUser,
  ManagedUserStatus,
  UpdateManagedUserInput,
  UserListParams,
  UserListResult,
} from "../types/management.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const managementApi = {
  async listUsers(params: UserListParams = {}) {
    const { data } = await api.get<ApiResponse<UserListResult>>("/admin/users", { params });
    return data.data;
  },
  async getUser(id: string) {
    const { data } = await api.get<ApiResponse<{ user: ManagedUser }>>(`/admin/users/${id}`);
    return data.data.user;
  },
  async createUser(input: CreateManagedUserInput) {
    const { data } = await api.post<ApiResponse<{ user: ManagedUser }>>("/admin/users", input);
    return data.data.user;
  },
  async updateUser(id: string, input: UpdateManagedUserInput) {
    const { data } = await api.patch<ApiResponse<{ user: ManagedUser }>>(`/admin/users/${id}`, input);
    return data.data.user;
  },
  async updateStatus(id: string, status: ManagedUserStatus) {
    const { data } = await api.patch<ApiResponse<{ user: ManagedUser }>>(`/admin/users/${id}/status`, { status });
    return data.data.user;
  },
  async assignRole(id: string, roleId: string | null) {
    const { data } = await api.patch<ApiResponse<{ user: ManagedUser }>>(`/admin/users/${id}/role`, { roleId });
    return data.data.user;
  },
  async listRoles() {
    const { data } = await api.get<ApiResponse<{ roles: ManagedRole[] }>>("/admin/roles");
    return data.data.roles;
  },
  async getRole(id: string) {
    const { data } = await api.get<ApiResponse<{ role: ManagedRole }>>(`/admin/roles/${id}`);
    return data.data.role;
  },
  async listPermissions() {
    const { data } = await api.get<ApiResponse<{ permissions: ManagedPermission[] }>>("/admin/permissions");
    return data.data.permissions;
  },
};
