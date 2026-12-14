"use client";

import * as React from "react";
import { GridActionsCellItem } from "@mui/x-data-grid";
import { Tooltip } from "@mui/material";
import { Trash2 } from "lucide-react";
import { taskService } from "../services/taskService";
import { showToast } from "@/shared/Toast/toast";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";

type MinimalTask = { taskId: string; taskName?: string };

export function DeleteTaskModal({
  row,
  projectId,
  onDeleted,
  renderTrigger, // <-- NEW (optional)
}: {
  row: any;
  projectId: string;
  onDeleted?: (taskId: string) => void | Promise<void>;
  /** Optional custom trigger for non-DataGrid contexts */
  renderTrigger?: (open: () => void) => React.ReactNode;
}) {
  const taskId: string = String(row?.taskId ?? row?.id ?? "");
  const [children, setChildren] = React.useState<MinimalTask[]>([]);
  const [loadingChildren, setLoadingChildren] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [confirmText, setConfirmText] = React.useState<React.ReactNode>(null);
  const [loadingDelete, setLoadingDelete] = React.useState(false);

  const openDialog = async () => {
    setOpen(true);
    setConfirmText(
      <div className="text-sm text-slate-700">Loading sub-issues…</div>
    );

    setLoadingChildren(true);
    try {
      const kids = await taskService.getChildrenByParentShortId(taskId);
      const mapped: MinimalTask[] = (kids || []).map((k: any) => ({
        taskId: String(k.taskId ?? k.id ?? k.shortId ?? ""),
        taskName: k.taskName ?? k.name ?? k.title ?? "",
      }));
      setChildren(mapped);

      if (mapped.length > 0) {
        setConfirmText(
          <div className="space-y-2">
            <div className="font-medium text-slate-900">
              Deleting this parent issue will also remove all its sub-issues:
            </div>
            <ul className="list-disc pl-5 text-sm text-slate-800">
              {mapped.map((c) => (
                <li key={c.taskId}>
                  #{c.taskId} {c.taskName ? `— ${c.taskName}` : ""}
                </li>
              ))}
            </ul>
          </div>
        );
      } else {
        setConfirmText("This action cannot be undone. Proceed?");
      }
    } catch (e) {
      // If fetch fails, still allow delete with a generic confirm
      setConfirmText("This action cannot be undone. Proceed?");
      // const err = e as ApiError;
      // showToast("error", formatErrorForToast(err, "Update failed"));
    } finally {
      setLoadingChildren(false);
    }
  };

  const doDelete = async () => {
    try {
      setLoadingDelete(true);
      await taskService.deleteTask(taskId);
      showToast("success", "Issue #" + taskId + " deleted successfully");
      setOpen(false);
      if (typeof onDeleted === "function") await onDeleted(taskId);
    } catch (e: any) {
      const status = e?.response?.status;
      const msg =
        e?.response?.data?.message || e?.message || "Issue not deleted.";

      if ([400, 403, 404, 409].includes(status)) {
        showToast("error", msg);
      } else {
        showToast("error", "Something went wrong");
      }
    } finally {
      setLoadingDelete(false);
    }
  };

  return (
    <>
      {/* Trigger:
          - If renderTrigger provided (Task Details page), use it.
          - Else render GridActionsCellItem (DataGrid). */}
      {typeof renderTrigger === "function" ? (
        renderTrigger(openDialog)
      ) : (
        <Tooltip title="Delete">
          <span>
            <GridActionsCellItem
              key={`del-${taskId}`}
              icon={<Trash2 size={16} className="text-black" />}
              label="Delete"
              onClick={(e) => {
                e.stopPropagation();
                openDialog();
              }}
            />
          </span>
        </Tooltip>
      )}

      <ConfirmDialog
        open={open}
        title="Delete issue?"
        message={
          confirmText || (
            <div className="text-sm text-slate-700">
              {loadingChildren
                ? "Loading sub-issues…"
                : "This action cannot be undone. Proceed?"}
            </div>
          )
        }
        confirmLabel={loadingDelete ? "Deleting…" : "Delete"}
        cancelLabel="Cancel"
        confirmVariant="danger"
        onConfirm={doDelete}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}
