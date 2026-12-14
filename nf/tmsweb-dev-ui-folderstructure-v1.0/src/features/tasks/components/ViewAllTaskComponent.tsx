"use client";

import { useSelector } from "react-redux";
import TaskDataGridContainer from "../containers/TaskDataGridContainer";
import { ViewAllTasksComponentProps } from "../types/taskType";
import ConfirmDeleteModal from "../utils/ConfimDeleteModal";
import TemplatePickerModal from "../utils/TemplatePickerModal";
import { RootState } from "@/redux/store";

export default function ViewAllTasksComponent({
  projectId,
  projectRoleId,

  selectedCount,
  taskCount,
  subTaskCount,

  exportLoading,
  bulkImportLoading,

  open,
  confirmDeleteOpen,

  deleting,
  showDeleteSuccess,
  deleteResult,

  onCreate,
  onExport,
  onBulkImport,

  onTemplatePicked,
  onTemplateClose,

  onBulkAction,
  onBulkDelete,

  onConfirmDelete,
  onCancelDelete,
}: ViewAllTasksComponentProps) {
  /** BUTTON STYLES */
  const btnBase =
    "inline-flex items-center gap-2 rounded-4xl px-4 md:px-5 py-2 text-xs md:text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed";

  const btnExport = "text-white bg-[#0077b6] hover:bg-[#005f8a]";

  const btnImport = "text-white bg-[#0077b6] hover:brightness-95 shadow";

  return (
    <div className="max-w-8xl mx-auto">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4">
        <div className="font-bold text-gray-700">
          {taskCount} Tasks | {subTaskCount} SubTasks
        </div>

        <div className="flex items-center gap-2">
          {/* EXPORT BUTTON */}
          <button
            onClick={onExport}
            disabled={exportLoading}
            className={`${btnBase} ${btnExport}`}
            title="Export Issues"
            type="button"
          >
            {exportLoading && (
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
              />
            )}
            <span>{exportLoading ? "Exporting..." : "Export"}</span>
          </button>

          {/* BULK IMPORT BUTTON */}
          <button
            onClick={onBulkImport}
            disabled={bulkImportLoading}
            className={`${btnBase} ${btnImport}`}
            title="Bulk Import Issues"
            type="button"
          >
            {bulkImportLoading && (
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
              />
            )}
            <span>{bulkImportLoading ? "Importing..." : "Bulk Import"}</span>
          </button>

          {/*  CREATE TASK BUTTON (unchanged gradient) */}
          <button
            type="button"
            onClick={onCreate}
            className={`${btnBase} bg-gradient-to-r from-[#2d71a2] to-[#9193de] text-white hover:opacity-95 cursor-pointer`}
          >
            Create Task
          </button>
        </div>
      </div>

      <TaskDataGridContainer projectId={projectId} />

      {/* TEMPLATE PICKER */}
      <TemplatePickerModal
        open={open}
        projectId={projectId}
        projectRoleId={projectRoleId}
        onClose={onTemplateClose}
        onPicked={onTemplatePicked}
      />

      {/* CONFIRM DELETE */}
      {confirmDeleteOpen && (
        <ConfirmDeleteModal
          deleting={deleting}
          showSuccess={showDeleteSuccess}
          result={deleteResult}
          onConfirm={onConfirmDelete}
          onCancel={onCancelDelete}
        />
      )}
    </div>
  );
}
