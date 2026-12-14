"use client";

import React, { useEffect, useMemo, useState } from "react";
// import MoveToModal from "@/components/tasks/MoveToModal";
// import { showToast } from "@/utils-components/toast";
// import { taskService } from "@/services/taskService";
import { EditIcon, Loader2, Send, Trash2 } from "lucide-react";
// import ConfirmDialog from "@/components/forms/ConfirmDialog";
// import {
//   useEmployeeDirectory,
//   formatEmployeeShort,
// } from "@/hooks/useEmployeeDirectory";
// import type { EmployeeResponseDTO } from "@/services/employeeService";
// import { getStatusClasses } from "./TaskStatusColor";
// import { ApiError, formatErrorForToast } from "@/services/ApiError";
// import { decryptData } from "@/utils/crypto";
// import {
//   formatDateTimeByConfig,
//   normalizeConfig,
// } from "@/utils/general_config/settingtime";
// import { configService } from "@/services/general_config/configService";
// import { templateService } from "@/services/templateService";
import axios from "axios";
import {
  formatDateTimeByConfig,
  normalizeConfig,
} from "@/shared/utils/general_config/settingtime";
import { configService } from "@/features/settings/generalConfig/service/generalConfigService";
import { templateService } from "@/features/templates/services/templateService";
import { decryptData } from "@/utils/Crypto/crypto";
import { taskService } from "../services/taskService";
import {
  formatEmployeeShort,
  useEmployeeDirectory,
} from "../hooks/useEmployeeDirectory";
import { getStatusClasses } from "./TaskStatusColor";
import MoveToModal from "./MoveToModal";
import { EmployeeResponseDTO } from "@/features/employees/services/employeeService";
import { showToast } from "@/shared/Toast/toast";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";

/* ---------------- Types ---------------- */
type CommentType = {
  id?: string;
  commentId?: string;
  taskId?: string;
  projectId?: string;
  employeeId?: string;
  message?: string;
  createdAt?: string;
  updatedAt?: string;
};

type CommentActionsResponseDto = {
  canPostComment: boolean;
  canEditComment: boolean;
  canDeleteComment: boolean;
};

type Props = {
  projectId: string;
  taskId: string;
  parentTaskTypeId?: string;

  children: any[];
  loadingChildren: boolean;
  reloadChildren: () => void;
  goToTask: (tid: string, templateId?: string) => void;
  addSubIssue: () => void;

  tab: "comments" | "activity";
  setTab: (t: "comments" | "activity") => void;

  comments: any[];
  loadingComments: boolean;
  reloadComments: () => void;

  activity: any[];
  loadingActivity: boolean;
  reloadActivity: () => void;

  /** Optional: refresh breadcrumbs after bulk move */
  reloadBreadcrumbs?: () => void | Promise<void>;
};

export default function SubTaskAndFeed({
  projectId,
  taskId,
  parentTaskTypeId,
  children,
  loadingChildren,
  reloadChildren,
  goToTask,
  addSubIssue,
  tab,
  setTab,
  comments,
  loadingComments,
  reloadComments,
  activity,
  loadingActivity,
  reloadActivity,
  reloadBreadcrumbs,
}: Props) {
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [prefillParentShortId, setPrefillParentShortId] = useState<
    string | null
  >(null);
  const [movingChild, setMovingChild] = useState<{
    taskId: string;
    taskName?: string;
  } | null>(null);

  /** ---------------- Pagination state ---------------- */
  const PAGE_SIZE_OPTIONS = [5, 15, 25, 50];
  const [pageSize, setPageSize] = useState<number>(5);
  const [page, setPage] = useState<number>(1); // 1-based

  // const total = children.length;
  const [localChildren, setLocalChildren] = useState(children);
  const total = localChildren.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startIndex = (page - 1) * pageSize;
  const endIndex = Math.min(total, startIndex + pageSize);

  // const visibleChildren = useMemo(() => {
  //   return children.slice(startIndex, endIndex);
  // }, [children, startIndex, endIndex]);

  const visibleChildren = useMemo(() => {
    return localChildren.slice(startIndex, endIndex);
  }, [localChildren, startIndex, endIndex]);

  useEffect(() => {
    console.log("Children data:", children);
  }, [children]);

  const [templateNames, setTemplateNames] = useState<Record<string, string>>(
    {}
  );
  // ---------------- Comment permissions (fetched in parent) ----------------
  const [commentPerms, setCommentPerms] =
    useState<CommentActionsResponseDto | null>(null);
  const [loadingCommentPerms, setLoadingCommentPerms] =
    useState<boolean>(false);

  const [dateCfg, setDateCfg] = useState<ReturnType<
    typeof normalizeConfig
  > | null>(null);

  useEffect(() => {
    setLocalChildren(children);
  }, [children]);

  const formatDateByConfigSafe = React.useCallback(
    (value?: string | null) => {
      if (!value) return "-";

      try {
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return "-";

        if (dateCfg) {
          return formatDateTimeByConfig(d, dateCfg, false); // date only
        }

        return d.toLocaleDateString();
      } catch {
        return "-";
      }
    },
    [dateCfg]
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await configService.getDateTime();
        const cfg = normalizeConfig(raw);
        if (alive) setDateCfg(cfg);
      } catch {
        if (alive) setDateCfg(null); // fallback will be used
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    (async () => {
      const ids = Array.from(
        new Set(children.map((c: any) => c.taskTypeId).filter(Boolean))
      );

      for (const id of ids) {
        // Avoid refetching already loaded templates
        if (templateNames[id]) continue;

        try {
          const tpl = await templateService.getById(id);
          if (!alive) return;

          setTemplateNames((prev) => ({
            ...prev,
            [id]: tpl?.templateName || id,
          }));
        } catch {
          if (!alive) return;

          setTemplateNames((prev) => ({
            ...prev,
            [id]: id, // fallback
          }));
        }
      }
    })();

    return () => {
      alive = false;
    };
  }, [children]);

  // ---------------- Audit Log permission ----------------
  const [canViewAuditLog, setCanViewAuditLog] = useState<boolean | null>(null);
  const [loadingAuditPerms, setLoadingAuditPerms] = useState<boolean>(false);

  const loadCommentPerms = async () => {
    try {
      setLoadingCommentPerms(true);

      // const employeeId =
      //   (typeof window !== "undefined" &&
      //     sessionStorage.getItem("employeeId")) ||
      //   "";
      let employeeId;
      if (typeof window !== "undefined") {
        const encryptedEmployeeId = sessionStorage.getItem("employeeId") || "";
        employeeId = encryptedEmployeeId
          ? await decryptData(encryptedEmployeeId)
          : "unknown";
      }

      // You store "systemRole" in session; backend expects systemRoleName param
      const systemRole =
        (typeof window !== "undefined" &&
          sessionStorage.getItem("systemRole")) ||
        "";

      const resp = await taskService.getCommentsActions(
        taskId,
        String(employeeId),
        String(systemRole)
      );
      setCommentPerms(resp);
    } catch (e) {
      // fail-closed
      setCommentPerms({
        canPostComment: false,
        canEditComment: false,
        canDeleteComment: false,
      });
      // const err = e as ApiError;
      // showToast("error", formatErrorForToast(err, "Update failed"));
    } finally {
      setLoadingCommentPerms(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        setLoadingAuditPerms(true);
        let role = "User";
        if (typeof window !== "undefined") {
          // You store "systemRole" in session
          role =
            (
              sessionStorage.getItem("systemRole") ||
              sessionStorage.getItem("systemRoleName") ||
              "User"
            ).trim() || "User";
        }
        const resp = await taskService.getAuditLogAction(role);
        console.log(resp);
        const allowed = !!resp?.canViewAuditLog;
        console.log(allowed);
        setCanViewAuditLog(allowed);

        // If user is on "activity" but not allowed, bounce back to "comments"
        if (!allowed && tab === "activity") {
          setTab("comments");
        }
      } catch {
        // fail-closed
        setCanViewAuditLog(false);
        if (tab === "activity") setTab("comments");
      } finally {
        setLoadingAuditPerms(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load permissions when taskId changes
  useEffect(() => {
    loadCommentPerms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  // Clamp page when data or pageSize changes
  useEffect(() => {
    const newTotalPages = Math.max(1, Math.ceil(total / pageSize));
    if (page > newTotalPages) setPage(newTotalPages);
  }, [total, pageSize, page]);

  // When pageSize changes, jump to page 1 for better UX
  const onChangePageSize = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  // Refresh correct panel when tab changes (no full page reload)
  // useEffect(() => {
  //   if (tab === "comments") {
  //     reloadComments();
  //     loadCommentPerms(); // refresh perms on tab switch
  //   } else if (tab === "activity") {
  //     reloadActivity();
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [tab]);
  useEffect(() => {
    if (tab === "comments") {
      reloadComments();
      loadCommentPerms(); // refresh perms on tab switch
    } else if (tab === "activity") {
      // Only allow activity when permitted
      if (canViewAuditLog) {
        reloadActivity();
      } else {
        // If perms still loading, do nothing; if known false, bounce to comments
        if (canViewAuditLog === false) {
          setTab("comments");
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, canViewAuditLog]);

  // Optional: when window regains focus, refresh the active tab and perms
  // useEffect(() => {
  //   const onFocus = () => {
  //     if (tab === "comments") {
  //       reloadComments();
  //       loadCommentPerms();
  //     }
  //     if (tab === "activity") reloadActivity();
  //   };
  //   window.addEventListener("focus", onFocus);
  //   return () => window.removeEventListener("focus", onFocus);
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [tab]);
  useEffect(() => {
    const onFocus = () => {
      if (tab === "comments") {
        reloadComments();
        loadCommentPerms();
      }
      if (tab === "activity" && canViewAuditLog) {
        reloadActivity();
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, canViewAuditLog]);
  // Collect all employee IDs we need to display (assignees, commenters, activity owners)
  // const employeeIds = useMemo(() => {
  //   const ids: string[] = [];
  //   children?.forEach((c: any) =>
  //     ids.push(
  //       String(c?.sections?.issueDetails?.assignedTo || c.assigneeId || "")
  //     )
  //   );
  //   comments?.forEach((c: any) => ids.push(String(c.employeeId || "")));
  //   activity?.forEach((a: any) => ids.push(String(a.employeeId || "")));
  //   return ids;
  // }, [children, comments, activity]);

  const employeeIds = useMemo(() => {
    const ids: string[] = [];

    //  Sub-task assignees
    children?.forEach((c: any) => {
      const id = c?.sections?.issueDetails?.assignedTo || c.assigneeId;
      if (id) ids.push(String(id));
    });

    // Comment authors
    comments?.forEach((c: any) => {
      if (c.employeeId) ids.push(String(c.employeeId));
    });

    // Activity log users (FIXED)
    activity?.forEach((a: any) => {
      if (a.employeeId) {
        ids.push(String(a.employeeId));
      }

      const beforeAssigned = a.before?.sections?.issueDetails?.assignedTo;
      const afterAssigned = a.after?.sections?.issueDetails?.assignedTo;

      if (beforeAssigned) ids.push(String(beforeAssigned));
      if (afterAssigned) ids.push(String(afterAssigned));
    });

    return ids;
  }, [children, comments, activity]);

  const { directory, loading: loadingDirectory } =
    useEmployeeDirectory(employeeIds);

  return (
    <>
      {/* Sub Issues */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="font-semibold text-slate-900">
            Sub Issue{" "}
            <span className="text-slate-700">({children.length})</span>
            {loadingChildren && (
              <span className="ml-2 text-xs text-slate-700">(Loading…)</span>
            )}
          </div>

          <button
            className="text-sm text-sky-700 underline underline-offset-2 cursor-pointer"
            onClick={addSubIssue}
          >
            + Sub Issue
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-900">
                <th className="p-2 text-left font-medium">Issue ID</th>
                <th className="p-2 text-left font-medium">Issue Type</th>
                <th className="p-2 text-left font-medium">Issue Name</th>
                <th className="p-2 text-left font-medium">Parent ID</th>
                <th className="p-2 text-left font-medium">Planned End Date</th>
                <th className="p-2 text-left font-medium">Assigned To</th>
                <th className="p-2 text-left font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {visibleChildren.map((c) => (
                <tr
                  key={c.taskId}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="p-2">
                    <button
                      className="cursor-pointer text-sky-700 underline underline-offset-2"
                      onClick={() => goToTask(c.taskId, parentTaskTypeId)}
                    >
                      #{c.taskId}
                    </button>
                  </td>
                  {/* <td className="p-2 text-slate-900">{c.taskTypeId ?? "-"}</td> */}
                  <td className="p-2 text-slate-900">
                    {templateNames[c.taskTypeId] || "Loading…"}
                  </td>
                  <td className="p-2 text-slate-900">
                    {c.taskName?.trim() ? c.taskName : "-"}
                  </td>
                  <td className="p-2">
                    {c.parentTaskId ? (
                      <button
                        className="cursor-pointer text-sky-700 underline underline-offset-2"
                        title="Move To"
                        onClick={() => {
                          setPrefillParentShortId(c.parentTaskId);
                          setMovingChild({
                            taskId: String(c.taskId),
                            taskName: c.taskName?.trim() || "-",
                          });
                          setMoveModalOpen(true);
                        }}
                      >
                        #{c.parentTaskId}
                      </button>
                    ) : (
                      <span className="text-slate-900">-</span>
                    )}
                  </td>
                  {/* <td className="p-2 text-slate-900">
                    {(() => {
                      const plannedEnd =
                        c.plannedEndDate ||
                        c?.sections?.issueDetails?.plannedPeriod?.end;

                      return plannedEnd
                        ? new Date(plannedEnd).toLocaleDateString()
                        : "-";
                    })()}
                  </td> */}
                  <td className="p-2 text-slate-900">
                    {formatDateByConfigSafe(
                      c.plannedEndDate ||
                        c?.sections?.issueDetails?.plannedPeriod?.end
                    )}
                  </td>
                  <td className="p-2">
                    <div className="flex items-center gap-2">
                      {(() => {
                        console.log(
                          "AssignedTo value:",
                          c?.sections?.issueDetails?.assignedTo
                        );
                        return null; // nothing rendered
                      })()}
                      <span className="text-slate-900">
                        {formatEmployeeShort(
                          directory,
                          c?.sections?.issueDetails?.assignedTo
                        )}
                      </span>
                    </div>
                  </td>

                  <td className="p-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs ${getStatusClasses(
                        c.taskStatus
                      )}`}
                    >
                      {c.taskStatus ?? "New"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!children.length && !loadingChildren && (
            <div className="py-6 text-center text-sm text-slate-700">
              No sub issues
            </div>
          )}
          {!!children.length && visibleChildren.length === 0 && (
            <div className="py-6 text-center text-sm text-slate-700">
              No sub issues on this page
            </div>
          )}
        </div>

        {!!children.length && (
          <div className="mt-3 flex items-center justify-between gap-3">
            {/* Rows per page */}
            <div className="flex items-center gap-2 text-sm cursor-pointer">
              <label htmlFor="rows-per-page" className="text-slate-700">
                Rows per page
              </label>
              <select
                id="rows-per-page"
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-slate-900 cursor-pointer"
                value={pageSize}
                onChange={(e) => onChangePageSize(Number(e.target.value))}
              >
                {PAGE_SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Range + Prev/Next */}
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <span className="whitespace-nowrap">
                {total === 0 ? "0–0" : `${startIndex + 1}–${endIndex}`} of{" "}
                {total}
              </span>

              <div className="flex items-center gap-1">
                <button
                  className="rounded-md px-2 py-1 ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  aria-label="Previous page"
                >
                  Prev
                </button>
                <button
                  className="rounded-md px-2 py-1 ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  aria-label="Next page"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <MoveToModal
        projectId={projectId}
        isOpen={moveModalOpen}
        movingTaskShortId={movingChild?.taskId}
        movingTaskName={movingChild?.taskName}
        defaultParentTaskId={prefillParentShortId as string}
        onClose={() => {
          setMoveModalOpen(false);
          setMovingChild(null);
        }}
        // onSave={async () => {
        //   await reloadChildren();
        //   await (typeof reloadBreadcrumbs === "function"
        //     ? reloadBreadcrumbs()
        //     : undefined);
        // }}
        onSave={async () => {
          //  remove moved task from UI immediately
          setLocalChildren((prev) =>
            prev.filter((c) => c.taskId !== movingChild?.taskId)
          );

          // close modal
          setMoveModalOpen(false);
          setMovingChild(null);

          // resync backend data in background
          await reloadChildren();
          await reloadBreadcrumbs?.();
        }}
      />

      {/* Tabs Section */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {/* <div className="flex items-end gap-6 border-b border-slate-200 px-4 pt-2">
          <button
            className={[
              "pb-2 text-sm font-medium",
              tab === "comments"
                ? "text-sky-700 border-b-2 border-sky-700"
                : "text-slate-900 hover:text-black",
            ].join(" ")}
            onClick={() => setTab("comments")}
          >
            Comment
          </button>

          <button
            className={[
              "pb-2 text-sm font-medium",
              tab === "activity"
                ? "text-sky-700 border-b-2 border-sky-700"
                : "text-slate-900 hover:text-black",
            ].join(" ")}
            onClick={() => setTab("activity")}
          >
            Activity Log
          </button>
        </div> */}
        <div className="flex items-end gap-6 border-b border-slate-200 px-4 pt-2">
          <button
            className={[
              "pb-2 text-sm font-medium",
              tab === "comments"
                ? "text-sky-700 border-b-2 border-sky-700 cursor-pointer"
                : "text-slate-900 hover:text-black cursor-pointer",
            ].join(" ")}
            onClick={() => setTab("comments")}
          >
            Comment
          </button>

          {/* Show Activity tab only if permitted */}
          {canViewAuditLog ? (
            <button
              className={[
                "pb-2 text-sm font-medium",
                tab === "activity"
                  ? "text-sky-700 border-b-2 border-sky-700 cursor-pointer"
                  : "text-slate-900 hover:text-black cursor-pointer",
              ].join(" ")}
              onClick={() => setTab("activity")}
            >
              Activity Log
            </button>
          ) : null}
        </div>

        <div className="p-4">
          {tab === "comments" ? (
            <>
              {(loadingComments || loadingCommentPerms) && (
                <div className="mb-2 text-sm text-slate-900">
                  Loading comments…
                </div>
              )}

              <CommentsPanel
                taskId={taskId}
                projectId={projectId}
                comments={comments as CommentType[]}
                onReload={reloadComments}
                perms={commentPerms}
                directory={directory}
                dateCfg={dateCfg}
              />

              {!loadingComments && comments.length === 0 && (
                <div className="mt-2 text-sm text-slate-900">
                  No comments found
                </div>
              )}
            </>
          ) : (
            <>
              {loadingActivity && (
                <div className="mb-2 text-sm text-slate-900">
                  Loading activity…
                </div>
              )}

              <ActivityPanel
                activity={activity}
                directory={directory}
                dateCfg={dateCfg}
                currentTaskId={taskId}
              />

              {!loadingActivity && activity.length === 0 && (
                <div className="mt-2 text-sm text-slate-900">
                  No activity log found
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

/* ---------------- Comments Panel (Child) ---------------- */
function CommentsPanel({
  taskId,
  projectId,
  comments,
  onReload,
  perms,
  directory,
  dateCfg,
}: {
  taskId: string;
  projectId: string;
  comments: CommentType[];
  onReload: () => void;
  perms: CommentActionsResponseDto | null;
  directory: Map<string, EmployeeResponseDTO | null>;
  dateCfg?: ReturnType<typeof normalizeConfig> | null;
}) {
  const [text, setText] = useState("");
  const [loadingPost, setLoadingPost] = useState(false);

  // inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [originalEditValue, setOriginalEditValue] = useState("");
  const [savingEditId, setSavingEditId] = useState<string | null>(null);

  // delete confirm
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CommentType | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // block flags (prevent repeated attempts)
  const [blocked, setBlocked] = useState<{
    create: boolean;
    editIds: Record<string, boolean>;
    deleteIds: Record<string, boolean>;
  }>({ create: false, editIds: {}, deleteIds: {} });

  // Current session context
  // const currentEmpId =
  //   (typeof window !== "undefined" && sessionStorage.getItem("employeeId")) ||
  //   "unknown";
  const [currentEmpId, setCurrentEmpId] = useState("");

  const [localComments, setLocalComments] = useState<CommentType[]>(comments);

  useEffect(() => {
    setLocalComments(comments);
  }, [comments]);

  useEffect(() => {
    (async () => {
      if (typeof window !== "undefined") {
        const encryptedEmployeeId = sessionStorage.getItem("employeeId") || "";
        if (encryptedEmployeeId) {
          try {
            const decrypted = await decryptData(encryptedEmployeeId);
            setCurrentEmpId(decrypted || "unknown");
          } catch (err) {
            console.error("Failed to decrypt employeeId:", err);
            setCurrentEmpId("unknown");
          }
        }
      }
    })();
  }, []);

  const formatCommentDate = React.useCallback(
    (value?: string) => {
      if (!value) return "";
      try {
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return "";
        return dateCfg
          ? formatDateTimeByConfig(d, dateCfg, true)
          : d.toLocaleString();
      } catch {
        return "";
      }
    },
    [dateCfg]
  );

  // You store "systemRole" → pass this value as systemRoleName to backend
  const currentRole =
    (typeof window !== "undefined" && sessionStorage.getItem("systemRole")) ||
    "unknown";

  const getCommentId = (c: CommentType) => String(c.commentId || c.id || "");

  // Clear local blocks on task change
  useEffect(() => {
    setBlocked({ create: false, editIds: {}, deleteIds: {} });
  }, [taskId]);

  // React to perms allow/deny for post
  useEffect(() => {
    if (!perms) return;
    setBlocked((b) => ({ ...b, create: !perms.canPostComment }));
  }, [perms]);

  // Until perms arrive from parent, show a light loading state
  if (!perms) {
    return (
      <div className="space-y-3">
        <div className="text-sm text-slate-700">Loading permissions…</div>
      </div>
    );
  }

  /* -------------------- Create / Post -------------------- */
  const post = async () => {
    const message = text.trim();
    if (!message) {
      showToast("error", "Please enter a comment");
      return;
    }

    try {
      setLoadingPost(true);

      // Include systemRoleName (backend requires it)
      await taskService.createComment({
        taskId,
        message,
      });

      setText(""); // clear only on success
      await onReload();
      showToast("success", "Issue #" + taskId + " comment posted successfully");
    } catch (e: any) {
      const status = e?.response?.status;
      const msg =
        e?.response?.data?.message || e?.message || "Failed to post comment";
      if (status === 403) {
        showToast("error", msg || "You don't have permission to comment");
        setBlocked((b) => ({ ...b, create: true }));
      } else {
        showToast("error", msg);
      }
      // const err = e as ApiError;
      // showToast("error", formatErrorForToast(err, "Update failed"));
    } finally {
      setLoadingPost(false);
    }
  };

  /* -------------------- Edit -------------------- */
  const startEdit = (c: CommentType) => {
    const id = getCommentId(c);
    if (!id) return;

    const isOwn = String(c.employeeId || "") === String(currentEmpId);

    if (!perms.canEditComment || !isOwn) {
      showToast("error", "You can edit only your own comments");
      return;
    }

    setEditingId(id);
    const orig = c.message || "";
    setOriginalEditValue(orig);
    setEditValue(orig);
  };

  const saveEdit = async (c: CommentType) => {
    const id = getCommentId(c);
    if (!id) return;

    const newMessage = editValue.trim();
    if (!newMessage) {
      showToast("error", "Please enter a comment");
      return;
    }

    try {
      setSavingEditId(id);
      await taskService.updateComment(taskId, id, newMessage);
      setEditingId(null);
      setEditValue("");
      setOriginalEditValue("");
      await onReload();
      showToast("success", "Issue #" + taskId + " comment updated");
    } catch (e: any) {
      const status = e?.response?.status;
      const msg =
        e?.response?.data?.message || e?.message || "Failed to update comment";
      if (status === 403) {
        showToast(
          "error",
          msg || "You don't have permission to edit this comment"
        );
        setEditValue(originalEditValue);
        setEditingId(null);
        setOriginalEditValue("");
        setBlocked((b) => ({ ...b, editIds: { ...b.editIds, [id]: true } }));
      } else {
        showToast("error", msg);
      }
    } finally {
      setSavingEditId(null);
    }
  };

  const cancelEdit = () => {
    setEditValue(originalEditValue);
    setEditingId(null);
    setOriginalEditValue("");
  };

  /* -------------------- Delete with ConfirmDialog -------------------- */
  const askDelete = (c: CommentType) => {
    if (!perms.canDeleteComment) {
      showToast("error", "You don't have permission to delete comments");
      return;
    }
    setPendingDelete(c);
    setConfirmOpen(true);
  };

  // const confirmDelete = async () => {
  //   if (!pendingDelete) return;
  //   const id = getCommentId(pendingDelete);
  //   if (!id) {
  //     setConfirmOpen(false);
  //     setPendingDelete(null);
  //     return;
  //   }

  //   try {
  //     setDeletingId(id);
  //     await taskService.deleteComment(taskId, id);
  //     setConfirmOpen(false);
  //     setPendingDelete(null);
  //     await onReload();
  //     showToast("success", "Issue #" + taskId + " comment deleted");
  //   } catch (e: any) {
  //     const status = e?.response?.status;
  //     const msg =
  //       e?.response?.data?.message || e?.message || "Failed to delete comment";
  //     if (status === 403) {
  //       showToast(
  //         "error",
  //         msg || "You don't have permission to delete this comment"
  //       );
  //       // const err = e as ApiError;
  //       // showToast("error", formatErrorForToast(err, "Update failed"));
  //       setBlocked((b) => ({
  //         ...b,
  //         deleteIds: { ...b.deleteIds, [id]: true },
  //       }));
  //     }
  //   } finally {
  //     setDeletingId(null);
  //     setConfirmOpen(false);
  //     setPendingDelete(null);
  //   }
  // };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    const id = getCommentId(pendingDelete);
    if (!id) return;

    try {
      setDeletingId(id);

      setLocalComments((prev) => prev.filter((c) => getCommentId(c) !== id));

      await taskService.deleteComment(taskId, id);

      onReload();

      showToast("success", "Issue #" + taskId + " comment deleted");
    } catch (e: any) {
      showToast("error", e?.message || "Failed to delete comment");

      // rollback if needed
      setLocalComments(comments);
    } finally {
      setDeletingId(null);
      setConfirmOpen(false);
      setPendingDelete(null);
    }
  };

  const cancelDelete = () => {
    setConfirmOpen(false);
    setPendingDelete(null);
  };

  /* -------------------- Render -------------------- */
  return (
    <>
      <div className="space-y-3">
        {/* Comments list */}
        <div className="space-y-2">
          {localComments.map((c, idx) => {
            const id = getCommentId(c) || String(idx);
            const isOwn = String(c.employeeId || "") === String(currentEmpId);
            const isEditing = editingId === id;

            return (
              <div
                key={id}
                className="rounded-md border border-slate-200 bg-slate-50 p-3"
              >
                {!isEditing ? (
                  <>
                    <div className="text-sm text-slate-900">
                      {c.message || ""}
                    </div>

                    <div className="mt-1 flex items-center justify-between">
                      <div className="text-xs text-slate-700">
                        {formatEmployeeShort(directory, c.employeeId)} •{" "}
                        {formatCommentDate(c.createdAt)}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* EDIT: only if perms allow AND it's own comment */}
                        {perms.canEditComment && isOwn && (
                          <button
                            onClick={() => startEdit(c)}
                            className="inline-flex items-center gap-1 text-xs text-sky-700 hover:underline cursor-pointer disabled:opacity-50"
                            disabled={
                              Boolean(blocked.editIds[id]) || deletingId === id
                            }
                            title={
                              blocked.editIds[id]
                                ? "Blocked by server permissions"
                                : "Edit comment"
                            }
                            aria-label="Edit comment"
                          >
                            <EditIcon className="w-5 h-5" />
                          </button>
                        )}

                        {/* DELETE: show only if perms allow; server enforces scope/ownership */}
                        {perms.canDeleteComment && (
                          <button
                            onClick={() => askDelete(c)}
                            className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline cursor-pointer disabled:opacity-10"
                            disabled={
                              deletingId === id ||
                              Boolean(blocked.deleteIds[id]) ||
                              savingEditId === id
                            }
                            title={
                              blocked.deleteIds[id]
                                ? "Blocked by server permissions"
                                : "Delete comment"
                            }
                            aria-label="Delete comment"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <textarea
                      className="w-full rounded-md border border-slate-300 bg-white p-2 text-sm text-slate-900"
                      rows={3}
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                    />
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => saveEdit(c)}
                        className="rounded-md bg-sky-600 px-3 py-1.5 text-xs text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
                        disabled={savingEditId === id}
                      >
                        {savingEditId === id ? "Saving..." : "Save"}
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="rounded-md px-3 py-1.5 text-xs text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Input row (hide entirely if cannot post) */}
        {perms.canPostComment && (
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <textarea
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-300"
                placeholder={
                  blocked.create
                    ? "Blocked by server permissions"
                    : "Write a comment…"
                }
                value={text}
                rows={1}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  // Enter => send, Shift+Enter => new line, Ctrl/Cmd + Enter => send
                  const isEnter = e.key === "Enter";
                  const isModifierSend = (e.ctrlKey || e.metaKey) && isEnter;
                  const isPlainEnter =
                    isEnter &&
                    !e.shiftKey &&
                    !e.ctrlKey &&
                    !e.metaKey &&
                    !e.altKey;

                  if (
                    (isPlainEnter || isModifierSend) &&
                    !loadingPost &&
                    !blocked.create
                  ) {
                    e.preventDefault();
                    const trimmed = text.trim();
                    if (!trimmed) {
                      showToast("error", "Please enter a comment");
                      return;
                    }
                    post();
                  }
                }}
                disabled={loadingPost || blocked.create}
                aria-label="Write a comment"
              />
            </div>

            <button
              onClick={post}
              className="inline-flex items-center justify-center rounded-full bg-sky-600 p-2 text-white hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              disabled={
                loadingPost || blocked.create || text.trim().length === 0
              }
              aria-label="Send comment"
              title="Send"
            >
              {loadingPost ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Confirm Dialog for delete */}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete comment?"
        message={
          <div>
            This action cannot be undone. Are you sure you want to delete this
            comment?
          </div>
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </>
  );
}

/* ---------------- Activity Panel ---------------- */

async function getAttachmentFileName(
  taskId: string,
  fileId: string
): Promise<string> {
  try {
    const url = taskService.getAttachmentUrl(String(taskId), fileId);

    const res = await axios.get(url, {
      responseType: "blob",
      withCredentials: true,
    });

    // Axios headers are lowercase
    const filename =
      res.headers["filename"] ||
      res.headers["x-filename"] ||
      parseContentDispositionFilename(res.headers["content-disposition"]);

    return filename || fileId; //  fallback
  } catch {
    return fileId; // fallback if request fails
  }
}
function parseContentDispositionFilename(
  contentDisposition?: string
): string | null {
  if (!contentDisposition) return null;

  const match = /filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i.exec(
    contentDisposition
  );

  return decodeURIComponent(match?.[1] || match?.[2] || "");
}

function ActivityPanel({
  activity,
  onRefresh,
  loading = false,
  directory,
  dateCfg,
  currentTaskId,
}: {
  activity: any[];
  onRefresh?: () => void;
  loading?: boolean;
  directory: Map<string, EmployeeResponseDTO | null>;
  dateCfg?: ReturnType<typeof normalizeConfig> | null;
  currentTaskId?: string;
}) {
  const sorted = [...activity].sort(
    (a, b) =>
      new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );
  const [attachmentNames, setAttachmentNames] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    let cancelled = false;

    const fetchNames = async () => {
      const fileToTask = new Map<string, string>();

      activity.forEach((a) => {
        (a.before?.attachmentFileIds || []).forEach((fid: string) => {
          fileToTask.set(fid, a.taskId);
        });
        (a.after?.attachmentFileIds || []).forEach((fid: string) => {
          fileToTask.set(fid, a.taskId);
        });
      });

      const updates: Record<string, string> = {};

      for (const [fid, taskId] of fileToTask.entries()) {
        if (attachmentNames[fid]) continue;

        const name = await getAttachmentFileName(taskId, fid);
        if (!cancelled && name) {
          updates[fid] = name;
        }
      }

      if (!cancelled && Object.keys(updates).length > 0) {
        setAttachmentNames((prev) => ({ ...prev, ...updates }));
      }
    };

    fetchNames();

    return () => {
      cancelled = true;
    };
  }, [activity]);

  const formatOccurredAt = React.useCallback(
    (value?: string) => {
      if (!value) return "";
      try {
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return "";
        return dateCfg
          ? formatDateTimeByConfig(d, dateCfg, true)
          : d.toLocaleString();
      } catch {
        return "";
      }
    },
    [dateCfg]
  );

  const formatByCfg = React.useCallback(
    (value?: string) => {
      if (!value) return "—";
      try {
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return "—";
        return dateCfg
          ? formatDateTimeByConfig(d, dateCfg, true)
          : d.toLocaleString();
      } catch {
        return "—";
      }
    },
    [dateCfg]
  );

  const formatDateOnlyByCfg = React.useCallback(
    (value?: string) => {
      if (!value) return "—";
      try {
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return "—";
        return dateCfg
          ? formatDateTimeByConfig(d, dateCfg, false)
          : d.toLocaleDateString();
      } catch {
        return "—";
      }
    },
    [dateCfg]
  );

  function getMeta(actionRaw: string) {
    const a = String(actionRaw || "").toUpperCase();
    const title = a
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (m) => m.toUpperCase());
    return { title, color: "bg-gray-200 text-gray-800 ring-gray-400" };
  }

  function resolveValue(obj: any, path: string) {
    if (!obj) return "";
    const val = path.split(".").reduce((acc, key) => acc?.[key], obj);
    if (val == null) return "";

    // If it's a date string, format with dateCfg
    if (typeof val === "string" && !Number.isNaN(Date.parse(val))) {
      try {
        const d = new Date(val);
        return dateCfg
          ? formatDateTimeByConfig(d, dateCfg, true)
          : d.toLocaleString();
      } catch {
        return val;
      }
    }

    if (typeof val === "object") {
      return Object.entries(val)
        .map(([k, v]) => `${k}: ${v}`)
        .join(", ");
    }

    return String(val);
  }

  function resolveAuditValue(obj: any, fieldPath: string) {
    if (!obj) return undefined;

    const parts = fieldPath.split(".");
    let current = obj;

    for (let i = 0; i < parts.length; i++) {
      const key = parts[i];
      if (current == null) return undefined;
      current = current[key];
    }

    return current;
  }

  function getFieldLabel(field: string) {
    if (field === "attachmentFileIds") return "Attachment Files";
    if (field.includes("estimatedHoursBreakdown"))
      return "Estimated Hours Breakdown";
    if (field.includes("actualHoursBreakdown")) return "Actual Hours Breakdown";
    if (field.endsWith("totalSpentHours")) return "Total Spent Hours";
    if (field.endsWith("totalEstimatedHours")) return "Total Estimated Hours";
    if (field.endsWith("estimatedHours")) return "Estimated Hours";
    if (field.endsWith("actualHours")) return "Actual Hours";
    if (field.includes("actualPeriod")) return "Actual Period";
    return friendlyFieldName(field);
  }

  // function safeRenderValue(value: any): string {
  //   if (value == null) return "—";

  //   if (value.startsWith("<") && value.endsWith(">")) {
  //     return <span dangerouslySetInnerHTML={{ __html: value }} />;
  //   }

  //   // Period object
  //   if (typeof value === "object" && "start" in value && "end" in value) {
  //     const start = formatByCfg(value.start);
  //     const end = formatByCfg(value.end);
  //     return `Start: ${start}, End: ${end}`;
  //   }

  //   // Generic object (fallback)
  //   if (typeof value === "object") {
  //     return JSON.stringify(value);
  //   }

  //   return String(value);
  // }

  // function safeRenderValue(
  //   value: any,
  //   dateCfg?: ReturnType<typeof normalizeConfig> | null,
  //   directory?: Map<string, EmployeeResponseDTO | null>
  // ): React.ReactNode {
  //   if (value == null) return "—";

  //   // Handle HTML strings (like description fields)
  //   if (
  //     typeof value === "string" &&
  //     value.trim().startsWith("<") &&
  //     value.trim().endsWith(">")
  //   ) {
  //     return <span dangerouslySetInnerHTML={{ __html: value }} />;
  //   }

  //   // Handle date strings
  //   if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
  //     return formatDateOnlyByCfg(value);
  //   }

  //   // Handle period object { start, end }
  //   if (typeof value === "object" && "start" in value && "end" in value) {
  //     const start = safeRenderValue(value.start, dateCfg, directory);
  //     const end = safeRenderValue(value.end, dateCfg, directory);
  //     return `Start: ${start}, End: ${end}`;
  //   }

  //   // Handle employee IDs (resolve to "id – name")
  //   if (typeof value === "string" && directory?.has(value)) {
  //     const emp = directory.get(value);
  //     if (emp) return `${emp.employeeNumber} – ${emp.employeeName}`;
  //   }

  //   // Generic object fallback
  //   if (typeof value === "object") {
  //     return JSON.stringify(value);
  //   }

  //   return String(value);
  // }

  function safeRenderValue(
    value: any,
    dateCfg?: ReturnType<typeof normalizeConfig> | null,
    directory?: Map<string, EmployeeResponseDTO | null>
  ): React.ReactNode {
    if (value == null) return "—";

    //HTML content
    if (
      typeof value === "string" &&
      value.trim().startsWith("<") &&
      value.trim().endsWith(">")
    ) {
      return <span dangerouslySetInnerHTML={{ __html: value }} />;
    }

    // IMPORTANT: prevent IDs from becoming dates
    if (typeof value === "string" && /^\d+$/.test(value)) {
      return value;
    }

    // Date strings (ONLY real dates)
    // if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
    //   try {
    //     const d = new Date(value);
    //     return dateCfg
    //       ? formatDateTimeByConfig(d, dateCfg, true)
    //       : d.toLocaleString();
    //   } catch {
    //     return value;
    //   }
    // }

    if (
      typeof value === "string" &&
      /^\d{4}-\d{2}-\d{2}/.test(value) // e.g. 2026-04-01
    ) {
      const d = new Date(value);
      return dateCfg
        ? formatDateTimeByConfig(d, dateCfg, false) // date only
        : d.toLocaleDateString();
    }

    // Period objects
    if (typeof value === "object" && "start" in value && "end" in value) {
      const start = formatDateTimeByConfig(
        new Date(value.start),
        dateCfg!,
        false
      );
      const end = formatDateTimeByConfig(new Date(value.end), dateCfg!, false);
      return `Start: ${start}, End: ${end}`;
    }

    // Employee IDs
    if (typeof value === "string" && directory?.has(value)) {
      const emp = directory.get(value);
      if (emp) return `${emp.employeeNumber} – ${emp.employeeName}`;
    }

    // Fallback
    if (typeof value === "object") return JSON.stringify(value);

    return String(value);
  }

  function friendlyFieldName(field: string) {
    const last = field.split(".").pop() || field;
    return last
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (s) => s.toUpperCase());
  }

  function resolveEmployee(id?: string) {
    if (!id) return "";
    const emp = directory.get(id);
    return emp ? `${emp.employeeNumber} – ${emp.employeeName}` : id;
  }

  return (
    <div className="space-y-3">
      {typeof onRefresh === "function" && (
        <button
          className="text-xs text-sky-700 underline underline-offset-2 cursor-pointer disabled:opacity-50"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      )}

      {sorted.map((a, idx) => {
        if (
          a.action === "UPDATE" &&
          Array.isArray(a.changedFields) &&
          a.changedFields.length > 0 &&
          a.changedFields.every((field: string) => {
            const beforeVal = resolveAuditValue(a.before, field);
            const afterVal = resolveAuditValue(a.after, field);

            const isEmpty = (v: any) =>
              v === null ||
              v === undefined ||
              v === "" ||
              v === "—" ||
              (Array.isArray(v) && v.length === 0);

            return isEmpty(beforeVal) && isEmpty(afterVal);
          })
        ) {
          return null;
        }

        const meta = getMeta(a.action);
        const isChildTaskDeleted =
          a.action === "DELETE" &&
          a.before?.task?.parentTaskId === currentTaskId;

        return (
          <div key={a.id || idx} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span className="mt-2 h-2 w-2 rounded-full bg-sky-300" />
              <span className="w-px flex-1 bg-slate-200" />
            </div>

            <div className="flex-1 rounded-md bg-[#eef3ff] border border-[#1e4d7b]  bg-[#e5e3f2]  p-3">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] ring-1 ${meta.color}`}
                >
                  {String(a.action || "").toUpperCase()}
                </span>
                <div className="text-xs text-slate-700">
                  {formatEmployeeShort(directory, a?.employeeId)} |{" "}
                  {formatOccurredAt(a.occurredAt)}
                </div>
              </div>

              {/* Details */}
              <div className="mt-2 text-xs text-slate-900 space-y-1">
                {a.action === "CREATE" && (
                  <div>
                    <span className="font-semibold">Details:</span> Task{" "}
                    {a.taskId} was created
                  </div>
                )}
                {a.action === "COMMENT_CREATE" && a.after?.comment?.message && (
                  <div>
                    <span className="font-semibold">Details:</span> Comment
                    added –{" "}
                    <span className="font-bold text-black">
                      {a.after.comment.message}
                    </span>
                  </div>
                )}
                {a.action === "COMMENT_UPDATE" &&
                  a.before?.comment?.message &&
                  a.after?.comment?.message && (
                    <div>
                      <span className="font-semibold">Details:</span> Comment
                      updated –{" "}
                      <span className="text-slate-600">
                        {a.before.comment.message}
                      </span>{" "}
                      →{" "}
                      <span className="font-bold text-black">
                        {a.after.comment.message}
                      </span>
                    </div>
                  )}
                {a.action === "COMMENT_DELETE" &&
                  a.before?.comment?.message && (
                    <div>
                      <span className="font-semibold">Details:</span> Comment
                      deleted –{" "}
                      <span className="font-bold text-black">
                        {a.before.comment.message}
                      </span>
                    </div>
                  )}
                {a.action === "DELETE" && a.before?.task && (
                  <div className="mt-2 text-xs text-slate-900">
                    <span className="font-semibold">Details:</span>{" "}
                    {isChildTaskDeleted ? "Subtask " : "Task "}
                    <span className="font-bold text-black">
                      {a.before.task.taskId} – {a.before.task.taskName}
                    </span>{" "}
                    was deleted
                  </div>
                )}

                {/* {Array.isArray(a.changedFields) &&
                  a.changedFields.length > 0 &&
                  a.changedFields.map((field: string) => {
                    // const label = friendlyFieldName(field);
                    // let beforeVal = resolveValue(a.before, field);
                    // let afterVal = resolveValue(a.after, field);

                    // // Special case: Assigned To → resolve employee IDs
                    // if (field.toLowerCase().includes("assignedto")) {
                    //   beforeVal = beforeVal ? resolveEmployee(beforeVal) : "";
                    //   afterVal = afterVal ? resolveEmployee(afterVal) : "";
                    // }
                    // const isActualsUpdate = a.action === "UPDATE_ACTUALS";
                    // const label =
                    //   field === "actualHoursBreakdown"
                    //     ? "Actual Hours Breakdown"
                    //     : field === "actualHours"
                    //     ? "Actual Hours"
                    //     : field === "actualPeriod"
                    //     ? "Actual Period"
                    //     : friendlyFieldName(field);

                    // let beforeVal = "—";
                    // let afterVal = "—";

                  
                    // if (isActualsUpdate) {
                    //   const actuals = a.after?.actuals;

                    //   if (field === "actualHoursBreakdown") {
                    //     const breakdown = actuals?.actualHoursBreakdown;

                    //     afterVal = breakdown
                    //       ? Object.entries(breakdown)
                    //           .map(
                    //             ([date, hours]) =>
                    //               `${formatByCfg(date)} : ${hours}`
                    //           )
                    //           .join(", ")
                    //       : "—";
                    //   } else if (field === "actualHours") {
                    //     afterVal = actuals?.actualHours || "—";
                    //   } else if (field === "actualPeriod") {
                    //     const p = actuals?.actualPeriod;
                    //     if (p) {
                    //       const start = formatByCfg(p.start);
                    //       const end = formatByCfg(p.end);
                    //       afterVal = `Start: ${start}, End: ${end}`;
                    //     }
                    //   }
                    // }
                    const label = getFieldLabel(field);
                  
                    

                    let beforeVal = "—";
                    let afterVal = "—";

                   
                    if (field.includes("actualPeriod")) {
                      const beforePeriod =
                        a.before?.sections?.issueDetails?.actualPeriod;
                      const afterPeriod =
                        a.after?.sections?.issueDetails?.actualPeriod;

                      const formatPeriod = (p: any) => {
                        if (!p) return "—";
                        return `Start: ${formatByCfg(
                          p.start
                        )}, End: ${formatByCfg(p.end)}`;
                      };

                      beforeVal = formatPeriod(beforePeriod);
                      afterVal = formatPeriod(afterPeriod);
                    } else if (
                     
                      field.includes("actualHoursBreakdown") ||
                      field.includes("estimatedHoursBreakdown")
                    ) {
                      const dateKey = field.split(".").pop()!;

                      const beforeMap =
                        a.before?.sections?.issueDetails?.[
                          field.includes("actualHours")
                            ? "actualHoursBreakdown"
                            : "estimatedHoursBreakdown"
                        ];

                      const afterMap =
                        a.after?.sections?.issueDetails?.[
                          field.includes("actualHours")
                            ? "actualHoursBreakdown"
                            : "estimatedHoursBreakdown"
                        ];

                      beforeVal = beforeMap?.[dateKey] ?? "—";
                      afterVal = afterMap?.[dateKey] ?? "—";
                    } else if (field.startsWith("metricsData.")) {
                     
                      beforeVal = resolveAuditValue(a.before, field) ?? "—";
                      afterVal = resolveAuditValue(a.after, field) ?? "—";
                    } else {
                   
                      beforeVal = resolveAuditValue(a.before, field) ?? "—";
                      afterVal = resolveAuditValue(a.after, field) ?? "—";
                    }
                    return (
                      <div key={field}>
                        <span className="font-semibold">
                          Details – {label}:
                        </span>{" "}
                        <span className="text-slate-600">
                          {safeRenderValue(beforeVal)}
                        </span>{" "}
                        →{" "}
                        <span className="font-bold text-black">
                        {safeRenderValue(afterVal)}
                        </span>
                      </div>
                    );
                  })} */}
                {Array.isArray(a.changedFields) &&
                  a.changedFields.length > 0 &&
                  a.changedFields.map((field: string) => {
                    const label = getFieldLabel(field);
                    const isUpdateActuals = a.action === "UPDATE_ACTUALS";
                    const isAssignment =
                      field.endsWith(".assignedTo") || field === "assignedTo";

                    let beforeVal: any = "—";
                    let afterVal: any = "—";

                    /* =========================
       ASSIGNMENT_CHANGED
       ========================= */
                    // if (isAssignment) {
                    //   const beforeId = a.before?.assignedTo;
                    //   const afterId = a.after?.assignedTo;

                    //   beforeVal = beforeId
                    //     ? resolveEmployee(String(beforeId))
                    //     : "—";
                    //   afterVal = afterId
                    //     ? resolveEmployee(String(afterId))
                    //     : "—";
                    // }
                    if (isAssignment) {
                      const beforeId =
                        a.before?.sections?.issueDetails?.assignedTo ??
                        a.before?.assignedTo;
                      const afterId =
                        a.after?.sections?.issueDetails?.assignedTo ??
                        a.after?.assignedTo;

                      beforeVal = beforeId
                        ? formatEmployeeShort(directory, beforeId)
                        : "—";
                      afterVal = afterId
                        ? formatEmployeeShort(directory, afterId)
                        : "—";
                    } else if (isUpdateActuals) {
                      /* =========================
       UPDATE_ACTUALS
       ========================= */
                      const actuals = a.after?.actuals;

                      if (field === "actualHoursBreakdown") {
                        const breakdown = actuals?.actualHoursBreakdown;
                        beforeVal = "—";
                        afterVal = breakdown
                          ? Object.entries(breakdown)
                              .map(
                                ([date, hrs]) => `${formatDateOnlyByCfg(date)}`
                              )
                              .join(", ")
                          : "—";
                      } else if (field === "actualHours") {
                        beforeVal = "—";
                        afterVal = actuals?.actualHours ?? "—";
                      } else if (field === "actualPeriod") {
                        const p = actuals?.actualPeriod;
                        beforeVal = "—";
                        afterVal = p
                          ? `Start: ${formatDateOnlyByCfg(
                              p.start
                            )}, End: ${formatDateOnlyByCfg(p.end)}`
                          : "—";
                      }
                    } else if (field.includes("actualPeriod")) {
                      /* =========================
       PERIOD (UPDATE)
       ========================= */
                      const beforePeriod =
                        a.before?.sections?.issueDetails?.actualPeriod;
                      const afterPeriod =
                        a.after?.sections?.issueDetails?.actualPeriod;

                      const formatPeriod = (p: any) =>
                        p
                          ? `Start: ${formatDateOnlyByCfg(
                              p.start
                            )}, End: ${formatDateOnlyByCfg(p.end)}`
                          : "—";

                      beforeVal = formatPeriod(beforePeriod);
                      afterVal = formatPeriod(afterPeriod);
                    } else if (
                      /* =========================
       BREAKDOWN FIELDS (dates)
       ========================= */
                      field.includes("actualHoursBreakdown") ||
                      field.includes("estimatedHoursBreakdown")
                    ) {
                      const dateKey = field.split(".").pop()!;

                      const beforeMap =
                        a.before?.sections?.issueDetails?.[
                          field.includes("actualHours")
                            ? "actualHoursBreakdown"
                            : "estimatedHoursBreakdown"
                        ];

                      const afterMap =
                        a.after?.sections?.issueDetails?.[
                          field.includes("actualHours")
                            ? "actualHoursBreakdown"
                            : "estimatedHoursBreakdown"
                        ];

                      beforeVal = beforeMap?.[dateKey] ?? "—";
                      afterVal = afterMap?.[dateKey] ?? "—";
                    } else if (field === "attachmentFileIds") {
                      const beforeFiles =
                        resolveAuditValue(a.before, field) || [];
                      const afterFiles =
                        resolveAuditValue(a.after, field) || [];

                      beforeVal = Array.isArray(beforeFiles)
                        ? beforeFiles
                            .map((fid) => attachmentNames[fid] || fid)
                            .join(", ")
                        : "—";

                      afterVal = Array.isArray(afterFiles)
                        ? afterFiles
                            .map((fid) => attachmentNames[fid] || fid)
                            .join(", ")
                        : "—";
                    } else if (field.startsWith("metricsData.")) {
                      /* =========================
       METRICS DATA
       ========================= */
                      beforeVal = resolveAuditValue(a.before, field) ?? "—";
                      afterVal = resolveAuditValue(a.after, field) ?? "—";
                    } else {
                      /* =========================
       DEFAULT
       ========================= */
                      beforeVal = resolveAuditValue(a.before, field) ?? "—";
                      afterVal = resolveAuditValue(a.after, field) ?? "—";
                    }
                    const isEmpty = (v: any) =>
                      v === null ||
                      v === undefined ||
                      v === "" ||
                      v === "—" ||
                      v === "[]" ||
                      (typeof v === "string" && v.trim() === "") ||
                      (Array.isArray(v) && v.length === 0);

                    // Skip rendering if both sides empty
                    if (isEmpty(beforeVal) && isEmpty(afterVal)) {
                      return null;
                    }

                    return (
                      <div key={field}>
                        <span className="font-semibold">
                          Details : {label}:
                        </span>{" "}
                        <span className="text-slate-600">
                          {safeRenderValue(beforeVal)}
                        </span>{" "}
                        →{" "}
                        <span className="font-bold text-black">
                          {safeRenderValue(afterVal)}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
