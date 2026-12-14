// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { taskService } from "@/services/taskService";
// import { showToast } from "@/utils-components/toast";

// type Task = {
//   id: string;
//   taskId?: string;
//   projectId?: string;
//   parentTaskId?: string | null;
//   taskTypeId?: string | null;
//   taskName?: string | null;
//   taskStatus?: string | null;
//   priority?: string | null;
//   assigneeId?: string | null;
//   plannedStartDate?: string | null;
//   plannedEndDate?: string | null;
// };

// type MoveToModalProps = {
//   /** Current project id to fetch parent tasks */
//   projectId: string;

//   /** (Not used in bulk flow, kept for backward compatibility with caller) */
//   movingTaskShortId?: string;

//   /** Open/close */
//   isOpen: boolean;
//   onClose: () => void;

//   /** The current/old parent short id */
//   defaultParentTaskId: string;

//   /** Callback after success */
//   onSave?: (newParent: Task | null, previewChildren: Task[]) => void;

//   /** Header title */
//   title?: string;
// };

// const COMPLETED_STATUSES = [
//   "done",
//   "completed",
//   "closed",
//   "resolved",
//   "finished",
// ];

// export default function MoveToModal({
//   projectId,
//   movingTaskShortId,
//   isOpen,
//   onClose,
//   defaultParentTaskId,
//   onSave,
//   title = "Move To",
// }: MoveToModalProps) {
//   const [loadingParents, setLoadingParents] = useState(false);
//   const [parents, setParents] = useState<Task[]>([]);
//   const [selectedParentId, setSelectedParentId] = useState<string>("");

//   const [loadingChildren, setLoadingChildren] = useState(false);
//   const [children, setChildren] = useState<Task[]>([]);

//   const [query, setQuery] = useState("");
//   const [open, setOpen] = useState(false);

//   const [saving, setSaving] = useState(false);
//   const [inlineMessage, setInlineMessage] = useState<string | null>(null);

//   const currentParent = useMemo(
//     () => parents.find((p) => p.taskId === defaultParentTaskId) || null,
//     [parents, defaultParentTaskId]
//   );

//   const selectedParent = useMemo(
//     () => parents.find((p) => p.taskId === selectedParentId) || null,
//     [parents, selectedParentId]
//   );

//   const displayTask = (t?: Task | null) =>
//     t ? `#${t.taskId ?? "-"} ${t.taskName?.trim() || "-"}` : "";

//   const isCompleted = (t?: Task | null) =>
//     !!t?.taskStatus &&
//     COMPLETED_STATUSES.includes(String(t.taskStatus).toLowerCase());

//   // Load all possible parent tasks, preselect the current parent (but exclude from options).
//   useEffect(() => {
//     if (!isOpen) return;
//     let cancelled = false;

//     (async () => {
//       setInlineMessage(null);
//       setLoadingParents(true);
//       try {
//         const data = await taskService.getParentTasksByProjectId(projectId);
//         if (cancelled) return;

//         const list = Array.isArray(data) ? data : [];
//         setParents(list);

//         const exists = list.find((t) => t.taskId === defaultParentTaskId);
//         setSelectedParentId(exists ? defaultParentTaskId : "");
//       } catch (e) {
//         console.error("Failed to load parent tasks", e);
//         setParents([]);
//         setSelectedParentId("");
//         setInlineMessage("Unable to load parent issues. Please try again.");
//       } finally {
//         if (!cancelled) setLoadingParents(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [isOpen, projectId, defaultParentTaskId]);

//   // For the preview panel, we always preview the **current parent’s** children.
//   useEffect(() => {
//     if (!isOpen) return;
//     const pid = defaultParentTaskId;
//     if (!pid) {
//       setChildren([]);
//       return;
//     }

//     let cancelled = false;
//     (async () => {
//       setLoadingChildren(true);
//       try {
//         const kids = await taskService.getChildrenByParentShortId(String(pid));
//         if (cancelled) return;
//         setChildren(Array.isArray(kids) ? kids : []);
//       } catch (e) {
//         console.warn("Failed to load sub-issues for", pid, e);
//         setChildren([]); // show "No sub-issues under this parent."
//       } finally {
//         if (!cancelled) setLoadingChildren(false);
//       }
//     })();

//     return () => {
//       cancelled = true;
//     };
//   }, [isOpen, defaultParentTaskId]);

//   // Filter parents: exclude current, filter by search query
//   const filteredParents = useMemo(() => {
//     const q = query.trim().toLowerCase();
//     return parents
//       .filter((p) => p.taskId)
//       .filter((p) => p.taskId !== defaultParentTaskId)
//       .filter((p) => {
//         if (!q) return true;
//         const id = String(p.taskId).toLowerCase();
//         const name = String(p.taskName || "").toLowerCase();
//         return id.includes(q) || name.includes(q);
//       });
//   }, [parents, query, defaultParentTaskId]);

//   // Save only calls reassignParentTasks(oldParent, newParent, employeeId)
//   const handleSave = async () => {
//     setInlineMessage(null);

//     if (!defaultParentTaskId) {
//       setInlineMessage("Current parent is unknown; cannot reassign.");
//       return;
//     }
//     if (!selectedParentId) {
//       setInlineMessage("Please select a new parent issue.");
//       return;
//     }
//     if (selectedParentId === defaultParentTaskId) {
//       setInlineMessage("Selected parent is the same as the current parent.");
//       return;
//     }
//     if (isCompleted(selectedParent)) {
//       setInlineMessage("You cannot select a parent issue that is completed.");
//       return;
//     }

//     setSaving(true);
//     try {
//       const employeeId =
//         typeof window !== "undefined"
//           ? sessionStorage.getItem("employeeId") || "unknown"
//           : "unknown";

//       await taskService.reassignParentTasks(
//         String(defaultParentTaskId),
//         String(selectedParentId),
//         employeeId
//       );

//       showToast("success", "Parent issue updated");
//       onSave?.(selectedParent || null, children);
//       onClose();
//     } catch (e) {
//       console.error("Failed to reassign parent", e);
//       setInlineMessage("Failed to update parent issue. Please try again.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const saveDisabled =
//     saving ||
//     !selectedParentId ||
//     selectedParentId === defaultParentTaskId ||
//     isCompleted(selectedParent);

//   if (!isOpen) return null;

//   return (
//     <div
//       className="fixed inset-0 z-[999] flex items-center justify-center"
//       aria-modal="true"
//       role="dialog"
//     >
//       {/* Backdrop */}
//       <div
//         className="absolute inset-0 bg-black/40"
//         onClick={() => !saving && onClose()}
//       />

//       {/* Modal */}
//       <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl">
//         {/* Header */}
//         <div className="border-b border-slate-200 px-6 pt-5 pb-3">
//           <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
//         </div>

//         {/* Body */}
//         <div className="px-6 py-5">
//           <label className="mb-2 block text-sm font-medium text-slate-900">
//             Parent Issue <span className="text-rose-600">*</span>
//           </label>

//           {/* Combobox-like control with search */}
//           <div className="relative">
//             {/* Control (shows current selection even though it's excluded) */}
//             <button
//               type="button"
//               disabled={loadingParents || saving}
//               onClick={() => setOpen((v) => !v)}
//               className={`w-full rounded-lg border bg-white px-3 py-2 text-left text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
//                 open ? "border-sky-500" : "border-slate-300"
//               }`}
//             >
//               {loadingParents
//                 ? "Loading…"
//                 : selectedParent
//                 ? displayTask(selectedParent)
//                 : currentParent
//                 ? displayTask(currentParent)
//                 : "Select a parent issue"}
//               <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-500">
//                 <svg
//                   className="h-4 w-4"
//                   viewBox="0 0 20 20"
//                   fill="currentColor"
//                   aria-hidden="true"
//                 >
//                   <path
//                     fillRule="evenodd"
//                     d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.08 1.04l-4.25 4.25a.75.75 0 01-1.08 0L5.25 8.27a.75.75 0 01-.02-1.06z"
//                     clipRule="evenodd"
//                   />
//                 </svg>
//               </span>
//             </button>

//             {/* Popover */}
//             {open && !loadingParents && (
//               <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
//                 {/* Search */}
//                 <input
//                   autoFocus
//                   placeholder="Search by ID or name…"
//                   value={query}
//                   onChange={(e) => setQuery(e.target.value)}
//                   className="mb-2 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
//                 />

//                 {/* Options */}
//                 <div className="max-h-64 overflow-y-auto">
//                   {filteredParents.length === 0 && (
//                     <div className="px-2 py-2 text-xs text-slate-600">
//                       No matches
//                     </div>
//                   )}

//                   {filteredParents.map((p) => {
//                     const completed = isCompleted(p);
//                     return (
//                       <button
//                         key={p.id || p.taskId}
//                         type="button"
//                         disabled={completed || saving}
//                         onClick={() => {
//                           setSelectedParentId(String(p.taskId));
//                           setOpen(false);
//                         }}
//                         className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm ${
//                           completed
//                             ? "cursor-not-allowed text-slate-400"
//                             : "text-slate-900 hover:bg-slate-50"
//                         }`}
//                         title={
//                           completed
//                             ? "Cannot select a completed parent"
//                             : undefined
//                         }
//                       >
//                         <span>
//                           #{p.taskId} {p.taskName?.trim() || "-"}
//                         </span>
//                         {completed && (
//                           <span className="ml-2 text-xs font-medium text-rose-500">
//                             Completed
//                           </span>
//                         )}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Inline helper / error */}
//           {inlineMessage && (
//             <div className="mt-2 text-xs text-rose-600">{inlineMessage}</div>
//           )}

//           {/* Children panel (always preview current parent's sub-issues) */}
//           <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
//             <div className="mb-2 text-sm font-medium text-slate-900">
//               {loadingChildren
//                 ? "Loading sub-issues…"
//                 : children.length
//                 ? "Moving this parent issue will also move its sub-issues:"
//                 : "No sub-issues under this parent."}
//             </div>

//             {!loadingChildren && children.length > 0 && (
//               <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800">
//                 {children.map((k) => (
//                   <li key={k.id || k.taskId}>
//                     #{k.taskId ?? "-"} {k.taskName?.trim() || "-"}
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
//           <button
//             onClick={onClose}
//             className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
//             disabled={saving}
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleSave}
//             disabled={saveDisabled}
//             className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${
//               saveDisabled
//                 ? "cursor-not-allowed bg-slate-300"
//                 : "bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 cursor-pointer"
//             }`}
//             title={
//               isCompleted(selectedParent)
//                 ? "Selected parent is completed."
//                 : selectedParentId === defaultParentTaskId
//                 ? "Selected parent is same as current."
//                 : undefined
//             }
//           >
//             {saving ? "Saving…" : "Save"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useEffect, useMemo, useState } from "react";
// import { taskService } from "@/services/taskService";
// import { showToast } from "@/utils-components/toast";
// import { ApiError, formatErrorForToast } from "@/services/ApiError";

import { taskService } from "../services/taskService";
import { showToast } from "@/shared/Toast/toast";
import { ApiError, formatErrorForToast } from "../services/ApiError";
import { decryptData } from "@/utils/Crypto/crypto";

type Task = {
  id: string;
  taskId?: string;
  projectId?: string;
  parentTaskId?: string | null;
  taskTypeId?: string | null;
  taskName?: string | null;
  taskStatus?: string | null;
  priority?: string | null;
  assigneeId?: string | null;
  plannedStartDate?: string | null;
  plannedEndDate?: string | null;
};

type MoveToModalProps = {
  projectId: string;

  /** If present -> only this sub-task is moved */
  movingTaskShortId?: string;
  /** Optional: for prettier preview text */
  movingTaskName?: string;

  isOpen: boolean;
  onClose: () => void;

  /** The current/old parent short id (for preselect & bulk) */
  defaultParentTaskId: string;

  onSave?: (newParent: Task | null, _previewChildren: Task[]) => void;
  title?: string;
};

const COMPLETED_STATUSES = [
  "done",
  "completed",
  "closed",
  "resolved",
  "finished",
];

export default function MoveToModal({
  projectId,
  movingTaskShortId,
  movingTaskName,
  isOpen,
  onClose,
  defaultParentTaskId,
  onSave,
  title = "Move To",
}: MoveToModalProps) {
  const isSingleMove = Boolean(movingTaskShortId);

  const [loadingParents, setLoadingParents] = useState(false);
  const [parents, setParents] = useState<Task[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string>("");

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [inlineMessage, setInlineMessage] = useState<string | null>(null);

  const currentParent = useMemo(
    () => parents.find((p) => p.taskId === defaultParentTaskId) || null,
    [parents, defaultParentTaskId]
  );
  const selectedParent = useMemo(
    () => parents.find((p) => p.taskId === selectedParentId) || null,
    [parents, selectedParentId]
  );

  const displayTask = (t?: Task | null) =>
    t ? `#${t.taskId ?? "-"} ${t?.taskName?.trim() || "-"}` : "";

  const isCompleted = (t?: Task | null) =>
    !!t?.taskStatus &&
    COMPLETED_STATUSES.includes(String(t.taskStatus).toLowerCase());

  // Load candidate parents
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    (async () => {
      setInlineMessage(null);
      setLoadingParents(true);
      try {
        const data = await taskService.getParentTasksByProjectId(projectId);
        if (cancelled) return;

        const list = Array.isArray(data) ? data : [];
        setParents(list);

        const exists = list.find((t) => t.taskId === defaultParentTaskId);
        setSelectedParentId(exists ? defaultParentTaskId : "");
      } catch (e) {
        console.error("Failed to load parent tasks", e);
        setParents([]);
        setSelectedParentId("");
        setInlineMessage("Unable to load parent issues. Please try again.");

        // const err = e as ApiError;
        // showToast("error", formatErrorForToast(err, "Update failed"));
      } finally {
        if (!cancelled) setLoadingParents(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, projectId, defaultParentTaskId]);

  // Filter parents: exclude current, apply search
  const filteredParents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parents
      .filter((p) => p.taskId)
      .filter((p) => p.taskId !== defaultParentTaskId)
      .filter((p) => {
        if (!q) return true;
        const id = String(p.taskId).toLowerCase();
        const name = String(p.taskName || "").toLowerCase();
        return id.includes(q) || name.includes(q);
      });
  }, [parents, query, defaultParentTaskId]);

  const handleSave = async () => {
    setInlineMessage(null);

    if (!selectedParentId) {
      setInlineMessage("Please select a new parent issue.");
      return;
    }
    if (selectedParentId === defaultParentTaskId) {
      setInlineMessage("Selected parent is the same as the current parent.");
      return;
    }
    if (isCompleted(selectedParent)) {
      setInlineMessage("You cannot select a parent issue that is completed.");
      return;
    }

    setSaving(true);
    try {
      // const employeeId =
      //   typeof window !== "undefined"
      //     ? sessionStorage.getItem("employeeId") || "unknown"
      //     : "unknown";
      let employeeId = "";
      if (typeof window !== "undefined") {
        const encryptedEmployeeId = sessionStorage.getItem("employeeId") || "";
        employeeId = encryptedEmployeeId
          ? await decryptData(encryptedEmployeeId)
          : "unknown";
      }

      if (isSingleMove) {
        // Move only the selected sub-task
        await taskService.updateTaskPartial({
          taskId: String(movingTaskShortId),
          parentTaskId: String(selectedParentId),
          projectId,
        });
        showToast(
          "success",
          "Sub-issue #" + movingTaskShortId + " move to #" + selectedParentId
        );
      } else {
        // Bulk (no mention in UI): reassign all children from old parent to new parent
        await taskService.reassignParentTasks(
          String(defaultParentTaskId),
          String(selectedParentId),
          employeeId
        );
        showToast("success", "Parent and sub-issues reassigned");
      }

      onSave?.(selectedParent || null, [] /* previewChildren no longer used */);
      onClose();
    } catch (e) {
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
    } finally {
      setSaving(false);
    }
  };

  const saveDisabled =
    saving ||
    !selectedParentId ||
    selectedParentId === defaultParentTaskId ||
    isCompleted(selectedParent);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center"
      aria-modal="true"
      role="dialog"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => !saving && onClose()}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="border-b border-slate-200 px-6 pt-5 pb-3">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <label className="mb-2 block text-sm font-medium text-slate-900">
            Parent Issue <span className="text-rose-600">*</span>
          </label>

          {/* Combobox + search */}
          <div className="relative">
            <button
              type="button"
              disabled={loadingParents || saving}
              onClick={() => setOpen((v) => !v)}
              className={`w-full rounded-lg border bg-white px-3 py-2 text-left text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
                open ? "border-sky-500" : "border-slate-300"
              }`}
            >
              {loadingParents
                ? "Loading…"
                : selectedParent
                ? displayTask(selectedParent)
                : currentParent
                ? displayTask(currentParent)
                : "Select a parent issue"}
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-500">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.08 1.04l-4.25 4.25a.75.75 0 01-1.08 0L5.25 8.27a.75.75 0 01-.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            </button>

            {open && !loadingParents && (
              <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                <input
                  autoFocus
                  placeholder="Search by ID or name…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="mb-2 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
                <div className="max-h-64 overflow-y-auto">
                  {filteredParents.length === 0 && (
                    <div className="px-2 py-2 text-xs text-slate-600">
                      No matches
                    </div>
                  )}
                  {filteredParents.map((p) => {
                    const completed = isCompleted(p);
                    return (
                      <button
                        key={p.id || p.taskId}
                        type="button"
                        disabled={completed || saving}
                        onClick={() => {
                          setSelectedParentId(String(p.taskId));
                          setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm ${
                          completed
                            ? "cursor-not-allowed text-slate-400"
                            : "text-slate-900 hover:bg-slate-50"
                        }`}
                        title={
                          completed
                            ? "Cannot select a completed parent"
                            : undefined
                        }
                      >
                        <span>
                          #{p.taskId} {p.taskName?.trim() || "-"}
                        </span>
                        {completed && (
                          <span className="ml-2 text-xs font-medium text-rose-500">
                            Completed
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Inline helper / error */}
          {inlineMessage && (
            <div className="mt-2 text-xs text-rose-600">{inlineMessage}</div>
          )}

          {/* Preview: ONLY the sub-task being moved (if provided) */}
          {isSingleMove && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 text-sm font-bold text-slate-900">
                Sub-issue to be moved
              </div>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800">
                <li>
                  #{movingTaskShortId} - {movingTaskName?.trim() || "-"}
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            disabled={saving}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saveDisabled}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white ${
              saveDisabled
                ? "cursor-not-allowed bg-slate-300"
                : "bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 cursor-pointer"
            }`}
            title={
              isCompleted(selectedParent)
                ? "Selected parent is completed."
                : selectedParentId === defaultParentTaskId
                ? "Selected parent is same as current."
                : undefined
            }
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
