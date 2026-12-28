import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { managementApi } from "../api/management.api";
import type {
  CreateManagedUserInput,
  ManagedUserStatus,
  UpdateManagedUserInput,
  UserListParams,
} from "../types/management.types";

const keys = {
  users: ["management", "users"] as const,
  user: (id: string) => ["management", "users", id] as const,
  roles: ["management", "roles"] as const,
  role: (id: string) => ["management", "roles", id] as const,
  permissions: ["management", "permissions"] as const,
};

export function useManagedUsers(params: UserListParams, enabled = true) {
  return useQuery({ queryKey: [...keys.users, params], queryFn: () => managementApi.listUsers(params), enabled });
}
export function useManagedUser(id: string | null) {
  return useQuery({ queryKey: keys.user(id ?? ""), queryFn: () => managementApi.getUser(id ?? ""), enabled: Boolean(id) });
}
export function useSystemRoles(enabled = true) {
  return useQuery({ queryKey: keys.roles, queryFn: managementApi.listRoles, enabled });
}
export function useSystemRole(id: string | null) {
  return useQuery({ queryKey: keys.role(id ?? ""), queryFn: () => managementApi.getRole(id ?? ""), enabled: Boolean(id) });
}
export function useSystemPermissions(enabled = true) {
  return useQuery({ queryKey: keys.permissions, queryFn: managementApi.listPermissions, enabled });
}

function useRefreshUsers() {
  const client = useQueryClient();
  return (id?: string) => {
    void client.invalidateQueries({ queryKey: keys.users });
    if (id) void client.invalidateQueries({ queryKey: keys.user(id) });
  };
}
export function useCreateManagedUser() {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: (input: CreateManagedUserInput) => managementApi.createUser(input), onSuccess: (user) => refresh(user.id) });
}
export function useUpdateManagedUser() {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: ({ id, input }: { id: string; input: UpdateManagedUserInput }) => managementApi.updateUser(id, input), onSuccess: (user) => refresh(user.id) });
}
export function useUpdateManagedUserStatus() {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: ({ id, status }: { id: string; status: ManagedUserStatus }) => managementApi.updateStatus(id, status), onSuccess: (user) => refresh(user.id) });
}
export function useAssignSystemRole() {
  const refresh = useRefreshUsers();
  return useMutation({ mutationFn: ({ id, roleId }: { id: string; roleId: string | null }) => managementApi.assignRole(id, roleId), onSuccess: (user) => refresh(user.id) });
}
