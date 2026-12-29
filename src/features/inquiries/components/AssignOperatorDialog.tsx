import { useState } from "react";
import axios from "axios";
import { useAssignableUsers } from "../hooks/useInquiries";

interface AssignOperatorDialogProps {
  currentAssigneeId: string | null;
  onClose: () => void;
  onAssign: (operatorId: string) => Promise<void>;
  isPending: boolean;
  error: unknown;
}

export default function AssignOperatorDialog({ currentAssigneeId, onClose, onAssign, isPending, error }: AssignOperatorDialogProps) {
  const assignees = useAssignableUsers();
  const [operatorOverride, setOperatorOverride] = useState<string | null>(null);
  const [localError, setLocalError] = useState("");
  const apiError = axios.isAxiosError<{ message?: string }>(error) ? error.response?.data.message : undefined;
  const configuredDefaultAssigneeId = import.meta.env.VITE_DEFAULT_INQUIRY_ASSIGNEE_ID?.trim();
  const configuredDefaultAssignee = assignees.data?.find(
    (assignee) => assignee.id === configuredDefaultAssigneeId,
  );
  const defaultAssigneeId = currentAssigneeId ?? configuredDefaultAssignee?.id ?? "";
  const assigneeId = operatorOverride ?? defaultAssigneeId;
  const configuredDefaultIsUnavailable = Boolean(
    !currentAssigneeId && configuredDefaultAssigneeId && assignees.data && !configuredDefaultAssignee,
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="assign-operator-title" className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h2 id="assign-operator-title" className="text-lg font-semibold text-slate-900">Assign inquiry</h2>
        <p className="mt-1 text-sm text-slate-500">Choose an active operational Admin or Operator.</p>
        {configuredDefaultAssignee && !currentAssigneeId && <p role="status" className="mt-3 rounded-lg bg-teal-50 px-3 py-2 text-xs text-teal-800">Configured default assignee {configuredDefaultAssignee.name} is preselected.</p>}
        {configuredDefaultIsUnavailable && <p role="status" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">The configured default is not an active eligible assignee. Choose an Admin or Operator below.</p>}
        {assignees.isLoading ? <p className="mt-5 text-sm text-slate-500">Loading assignees…</p> : assignees.isError ? <div className="mt-5"><p role="alert" className="text-sm text-red-700">Unable to load assignees.</p><button type="button" onClick={() => void assignees.refetch()} className="mt-2 text-sm font-semibold text-teal-700">Try again</button></div> : assignees.data?.length ? <label className="mt-5 block text-sm font-medium text-slate-700">Assignee<select value={assigneeId} onChange={(event) => setOperatorOverride(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"><option value="">Choose an assignee</option>{assignees.data.map((assignee) => <option key={assignee.id} value={assignee.id}>{assignee.name} · {assignee.email} ({assignee.Role.code === "ADMIN" ? "Admin" : "Operator"})</option>)}</select></label> : <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No active Admins or Operators are available.</p>}
        {(localError || apiError) && <p role="alert" className="mt-3 text-sm text-red-700">{localError || apiError}</p>}
        <div className="mt-6 flex justify-end gap-2"><button type="button" disabled={isPending} onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button><button type="button" disabled={!assigneeId || isPending || assignees.isLoading || assignees.isError} onClick={() => { setLocalError(""); void onAssign(assigneeId).catch(() => setLocalError("Unable to assign this user.")); }} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{isPending ? "Assigning…" : "Assign user"}</button></div>
      </section>
    </div>
  );
}
