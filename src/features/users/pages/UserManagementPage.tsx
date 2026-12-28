import { useState, type FormEvent } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight, RefreshCw, Users } from "lucide-react";
import { useAuthStore } from "../../auth/store/auth.store";
import {
  useAssignSystemRole,
  useCreateManagedUser,
  useManagedUser,
  useManagedUsers,
  useSystemPermissions,
  useSystemRole,
  useSystemRoles,
  useUpdateManagedUser,
  useUpdateManagedUserStatus,
} from "../hooks/useManagement";
import type { ManagedUserStatus } from "../types/management.types";

const statusOptions: { value: "" | ManagedUserStatus; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "SUSPENDED", label: "Suspended" },
];
const inputClass = "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10";

function errorText(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
  }
  return error instanceof Error ? error.message : fallback;
}
function date(value: string) {
  return new Date(value).toLocaleDateString("en-PH", { day: "numeric", month: "short", year: "numeric" });
}

export default function UserManagementPage() {
  const user = useAuthStore((state) => state.user);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canReadUsers = hasPermission("user:read");
  const canManageUsers = hasPermission("user:manage");
  const canReadRoles = hasPermission("role:read");
  const [tab, setTab] = useState<"users" | "roles">(canReadUsers ? "users" : "roles");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | ManagedUserStatus>("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [actionError, setActionError] = useState("");
  const users = useManagedUsers({ page, limit: 10, ...(search.trim() ? { search: search.trim() } : {}), ...(status ? { status } : {}) }, canReadUsers && tab === "users");
  const roles = useSystemRoles(canReadRoles);
  const permissions = useSystemPermissions(canReadRoles && tab === "roles");
  const detail = useManagedUser(selectedId);
  const roleDetail = useSystemRole(selectedRoleId);
  const createMutation = useCreateManagedUser();
  const updateMutation = useUpdateManagedUser();
  const statusMutation = useUpdateManagedUserStatus();
  const assignMutation = useAssignSystemRole();

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setActionError("");
    try {
      await createMutation.mutateAsync({
        name: String(form.get("name")).trim(),
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
        phone: String(form.get("phone")).trim() || null,
        ...(canReadRoles ? { roleId: String(form.get("roleId") || "") || null } : {}),
      });
      formElement.reset();
      setCreating(false);
      setFeedback("User created successfully.");
    } catch (error) { setActionError(errorText(error, "Unable to create user.")); }
  }

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    const form = new FormData(event.currentTarget);
    setActionError("");
    try {
      await updateMutation.mutateAsync({ id: selectedId, input: { name: String(form.get("name")).trim(), email: String(form.get("email")).trim(), phone: String(form.get("phone")).trim() || null } });
      setFeedback("User details updated.");
    } catch (error) { setActionError(errorText(error, "Unable to update user.")); }
  }

  async function changeStatus(target: ManagedUserStatus) {
    if (!selectedId || !detail.data) return;
    const action = target === "ACTIVE" ? "activate" : "deactivate or suspend";
    if (!window.confirm(`Are you sure you want to ${action} ${detail.data.name}?`)) return;
    setActionError("");
    try {
      await statusMutation.mutateAsync({ id: selectedId, status: target });
      setFeedback(`Account status changed to ${target.toLowerCase()}.`);
    } catch (error) { setActionError(errorText(error, "Unable to change account status.")); }
  }

  async function assignRole(roleId: string | null) {
    if (!selectedId || selectedId === user?.id) return;
    if (!window.confirm("Assign this system role to the selected user? Their access and data scope may change.")) return;
    setActionError("");
    try {
      await assignMutation.mutateAsync({ id: selectedId, roleId });
      setFeedback("System role assignment updated.");
    } catch (error) { setActionError(errorText(error, "Unable to assign system role.")); }
  }

  const isPending = createMutation.isPending || updateMutation.isPending || statusMutation.isPending || assignMutation.isPending;
  if (!canReadUsers && !canReadRoles) return <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">You don’t have permission to view users or roles.</div>;

  return <div className="space-y-6">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="text-sm font-semibold text-teal-700">MANAGEMENT</p><h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Users &amp; Roles</h1><p className="mt-2 text-sm text-slate-500">Manage platform accounts and inspect system role permissions.</p></div>
      {tab === "users" && canManageUsers && <button type="button" onClick={() => { setCreating(true); setFeedback(""); setActionError(""); }} className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800">Create user</button>}
    </header>

    {(canReadUsers || canReadRoles) && <div className="flex gap-2 border-b border-slate-200">
      {canReadUsers && <button type="button" onClick={() => setTab("users")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${tab === "users" ? "border-teal-700 text-teal-800" : "border-transparent text-slate-500"}`}>Users</button>}
      {canReadRoles && <button type="button" onClick={() => setTab("roles")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${tab === "roles" ? "border-teal-700 text-teal-800" : "border-transparent text-slate-500"}`}>System roles &amp; permissions</button>}
    </div>}
    {feedback && <p role="status" className="rounded-lg border border-teal-100 bg-teal-50 px-4 py-3 text-sm text-teal-800">{feedback}</p>}
    {actionError && <p role="alert" className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}

    {tab === "users" && canReadUsers && <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-end sm:justify-between"><h2 className="text-sm font-semibold text-slate-800">User accounts</h2><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm text-slate-600">Search<input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Name or email" className={inputClass} /></label><label className="text-sm text-slate-600">Status<select value={status} onChange={(event) => { setStatus(event.target.value as "" | ManagedUserStatus); setPage(1); }} className={inputClass}>{statusOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label></div></div>
      {users.isLoading ? <div className="flex min-h-56 items-center justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" /></div> : users.isError ? <div className="p-10 text-center"><p className="font-semibold text-slate-800">Unable to load users</p><p role="alert" className="mt-2 text-sm text-red-600">{errorText(users.error, "Something went wrong.")}</p><button type="button" onClick={() => void users.refetch()} className="mt-3 rounded-lg bg-teal-700 px-4 py-2 text-sm text-white">Try again</button></div> : users.data?.items.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400"><tr>{["User", "System role", "Status", "Created", ""].map((heading, index) => <th key={heading || index} className="px-4 py-3">{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{users.data.items.map((item) => <tr key={item.id} className="hover:bg-slate-50"><td className="px-4 py-4"><p className="font-semibold text-slate-800">{item.name}</p><p className="mt-1 text-xs text-slate-500">{item.email}</p></td><td className="px-4 py-4 text-sm text-slate-600">{item.systemRole ? `${item.systemRole.name} · ${item.systemRole.dataScope}` : "Unassigned"}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{item.status}</span></td><td className="px-4 py-4 text-sm text-slate-500">{date(item.createdAt)}</td><td className="px-4 py-4 text-right"><button type="button" onClick={() => { setSelectedId(item.id); setActionError(""); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-teal-50">View</button></td></tr>)}</tbody></table></div> : <div className="p-12 text-center"><Users className="mx-auto text-slate-300" size={28} /><h3 className="mt-3 font-semibold text-slate-800">No users found</h3><p className="mt-2 text-sm text-slate-500">Try changing the search or status filter.</p></div>}
      {!users.isLoading && !users.isError && users.data && <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-slate-500">Page {users.data.pagination.page} of {Math.max(users.data.pagination.totalPages, 1)} · {users.data.pagination.total} users</p><div className="flex gap-2"><button type="button" disabled={page <= 1 || users.isFetching} onClick={() => setPage((value) => value - 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40"><ChevronLeft size={16} />Previous</button><button type="button" disabled={page >= users.data.pagination.totalPages || users.isFetching} onClick={() => setPage((value) => value + 1)} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm disabled:opacity-40">Next<ChevronRight size={16} /></button></div></div>}
    </section>}

    {tab === "roles" && canReadRoles && <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 p-4"><h2 className="text-sm font-semibold text-slate-800">System roles</h2><button type="button" onClick={() => void roles.refetch()} disabled={roles.isFetching} aria-label="Refresh roles" className="rounded-lg border border-slate-200 p-2 text-slate-500 disabled:opacity-50"><RefreshCw size={15} className={roles.isFetching ? "animate-spin" : ""} /></button></div>{roles.isLoading ? <div className="p-10 text-center text-sm text-slate-500">Loading roles…</div> : roles.isError ? <div className="p-8 text-center"><p className="text-sm text-red-600">{errorText(roles.error, "Unable to load roles.")}</p></div> : roles.data?.length ? <div className="divide-y divide-slate-100">{roles.data.map((role) => <button key={role.id} type="button" onClick={() => setSelectedRoleId(role.id)} className={`flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 ${selectedRoleId === role.id ? "bg-teal-50" : ""}`}><span><span className="block font-semibold text-slate-800">{role.name} <span className="text-xs font-normal text-slate-400">({role.code})</span></span><span className="mt-1 block text-xs text-slate-500">{role.description || `${role.dataScope} data scope`}</span></span><span className="whitespace-nowrap text-xs text-slate-500">{role.assignedUserCount} users</span></button>)}</div> : <p className="p-8 text-center text-sm text-slate-500">No system roles found.</p>}</div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">{roleDetail.isLoading ? <p className="text-sm text-slate-500">Loading role details…</p> : roleDetail.isError ? <p role="alert" className="text-sm text-red-600">{errorText(roleDetail.error, "Unable to load role details.")}</p> : roleDetail.data ? <><p className="text-xs font-semibold uppercase tracking-wide text-teal-700">Read only</p><h2 className="mt-2 text-xl font-bold text-slate-900">{roleDetail.data.name}</h2><p className="mt-1 text-sm text-slate-500">{roleDetail.data.description || roleDetail.data.code}</p><dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-slate-400">Data scope</dt><dd className="font-medium text-slate-700">{roleDetail.data.dataScope}</dd></div><div><dt className="text-slate-400">Assigned users</dt><dd className="font-medium text-slate-700">{roleDetail.data.assignedUserCount}</dd></div></dl><h3 className="mt-6 text-sm font-semibold text-slate-800">Assigned permissions</h3>{roleDetail.data.permissions?.length ? <ul className="mt-3 space-y-2">{roleDetail.data.permissions.map((permission) => <li key={permission.id} className="rounded-lg bg-slate-50 px-3 py-2"><span className="block text-sm font-medium text-slate-700">{permission.name}</span><code className="text-xs text-slate-500">{permission.code}</code></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No permissions assigned.</p>}<p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">{permissions.data?.length ?? 0} permissions are available in the system. Role and permission editing is not exposed by the backend.</p></> : <p className="text-sm text-slate-500">Choose a role to view its assigned permissions.</p>}</div>
    </section>}

    {creating && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="create-user-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl"><h2 id="create-user-title" className="text-xl font-bold text-slate-900">Create user</h2><p className="mt-1 text-sm text-slate-500">Creates an active platform account.</p><form onSubmit={(event) => void create(event)} className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm text-slate-600">Name<input name="name" required maxLength={120} className={inputClass} /></label><label className="text-sm text-slate-600">Email<input name="email" type="email" required maxLength={254} className={inputClass} /></label><label className="text-sm text-slate-600">Phone<input name="phone" maxLength={40} className={inputClass} /></label><label className="text-sm text-slate-600">Temporary password<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" className={inputClass} /><span className="mt-1 block text-xs text-slate-400">At least 12 characters.</span></label>{canReadRoles && <label className="text-sm text-slate-600 sm:col-span-2">System role<select name="roleId" className={inputClass}><option value="">No system role</option>{roles.data?.map((role) => <option key={role.id} value={role.id}>{role.name} ({role.dataScope})</option>)}</select></label>}<div className="sm:col-span-2">{actionError && <p role="alert" className="mb-3 text-sm text-red-600">{actionError}</p>}<div className="flex justify-end gap-2"><button type="button" disabled={isPending} onClick={() => setCreating(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button><button type="submit" disabled={isPending} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{createMutation.isPending ? "Creating…" : "Create user"}</button></div></div></form></section></div>}

    {selectedId && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="user-detail-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-teal-700">User account</p><h2 id="user-detail-title" className="mt-1 text-xl font-bold text-slate-900">{detail.data?.name ?? "User details"}</h2></div><button type="button" onClick={() => setSelectedId(null)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600">Close</button></div>
      {detail.isLoading ? <div className="py-12 text-center text-sm text-slate-500">Loading user…</div> : detail.isError ? <p role="alert" className="py-8 text-sm text-red-600">{errorText(detail.error, "Unable to load user details.")}</p> : detail.data && <div className="mt-5 space-y-5"><form onSubmit={(event) => void updateProfile(event)} className="grid gap-3 sm:grid-cols-2"><label className="text-sm text-slate-600">Name<input name="name" defaultValue={detail.data.name} required maxLength={120} disabled={!canManageUsers || isPending} className={inputClass} /></label><label className="text-sm text-slate-600">Email<input name="email" type="email" defaultValue={detail.data.email} required maxLength={254} disabled={!canManageUsers || isPending} className={inputClass} /></label><label className="text-sm text-slate-600">Phone<input name="phone" defaultValue={detail.data.phone ?? ""} maxLength={40} disabled={!canManageUsers || isPending} className={inputClass} /></label><div className="flex items-end"><button type="submit" disabled={!canManageUsers || isPending} className="h-10 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white disabled:opacity-50">Save profile</button></div></form>
      {canManageUsers && canReadRoles && <div className="rounded-lg border border-slate-100 p-4"><label className="block text-sm text-slate-600">System role<select value={detail.data.roleId ?? ""} onChange={(event) => void assignRole(event.target.value || null)} disabled={isPending || detail.data.id === user?.id} className={inputClass}><option value="">No system role</option>{roles.data?.map((role) => <option key={role.id} value={role.id}>{role.name} ({role.dataScope})</option>)}</select></label>{detail.data.id === user?.id && <p className="mt-2 text-xs text-slate-500">You cannot change your own system role.</p>}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><div><p className="text-sm font-semibold text-slate-800">{detail.data.status}</p><p className="mt-1 text-xs text-slate-500">Created {date(detail.data.createdAt)} · System role: {detail.data.systemRole?.name ?? "None"}</p></div>{canManageUsers && <button type="button" disabled={isPending || (detail.data.id === user?.id && detail.data.status === "ACTIVE")} onClick={() => void changeStatus(detail.data.status === "ACTIVE" ? "INACTIVE" : "ACTIVE")} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50">{statusMutation.isPending ? "Updating…" : detail.data.status === "ACTIVE" ? "Deactivate account" : "Activate account"}</button>}</div>
      <div className="border-t border-slate-100 pt-4"><h3 className="text-sm font-semibold text-slate-800">Organization memberships</h3>{detail.data.organizationMemberships.length ? <ul className="mt-2 divide-y divide-slate-100">{detail.data.organizationMemberships.map((membership) => <li key={membership.id} className="flex justify-between gap-3 py-2 text-sm"><span className="text-slate-700">{membership.Organization.name}<span className="ml-2 text-xs text-slate-400">{membership.Organization.status}</span></span><span className="text-slate-500">{membership.role}</span></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No organization memberships.</p>}<p className="mt-3 text-xs text-slate-400">Organization membership roles are separate from the system role above.</p></div></div>}</section></div>}
  </div>;
}
