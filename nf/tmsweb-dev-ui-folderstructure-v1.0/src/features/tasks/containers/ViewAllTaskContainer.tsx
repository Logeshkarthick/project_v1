"use client";

import { useEffect, useRef, useState } from "react";

import { taskService, bulkTaskService } from "../services/taskService";
import { useRouter } from "next/navigation";
import ViewAllTasksComponent from "../components/ViewAllTaskComponent";
import { DeleteResult } from "../types/taskType";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

export default function ViewAllTasksContainer({
  projectId,
  moduleId,
  onTotalChange,
}: any) {
  const { taskCount, subtaskCount } = useSelector(
    (state: RootState) => state.task.tasks
  );

  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [exportLoading, setExportLoading] = useState(false);
  const [bulkImportLoading, setBulkImportLoading] = useState(false);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [deleting, setDeleting] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [deleteResult, setDeleteResult] = useState<DeleteResult | null>(null);

  const projectRoleId = sessionStorage.getItem("projectRoleId") || undefined;

  const rawTaskCount = taskCount;
  const rawSubtaskCount = subtaskCount;

  const taskCountNumber = Number(rawTaskCount) || 0;
  const subTaskCountNumber = Number(rawSubtaskCount) || 0;

  const totalCount = taskCountNumber + subTaskCountNumber;

  const lastReportedTotalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!onTotalChange) return;

    if (lastReportedTotalRef.current === totalCount) {
      return;
    }

    lastReportedTotalRef.current = totalCount;
    onTotalChange(moduleId, totalCount);
  }, [moduleId, totalCount, onTotalChange]);

  useEffect(() => {
    const read = () => {
      const ids = JSON.parse(
        sessionStorage.getItem("issuesCenter.selectedTaskIds") || "[]"
      );
      setSelectedIds(Array.isArray(ids) ? ids : []);
    };
    read();
    window.addEventListener("issuesCenter:selectionChanged", read);
    return () =>
      window.removeEventListener("issuesCenter:selectionChanged", read);
  }, []);

  const onConfirmDelete = async () => {
    try {
      setDeleting(true);
      const res = await bulkTaskService.delete({
        taskIds: selectedIds,
        dryRun: false,
      });

      const items = res?.items ?? [];
      setDeleteResult({
        okIds: items
          .filter((i: any) => i.status === "SUCCESS")
          .map((i: any) => i.taskId),
        failed: items
          .filter((i: any) => i.status === "FAILED")
          .map((i: any) => ({
            id: i.taskId,
            message: i.message,
          })),
      });

      setShowDeleteSuccess(true);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ViewAllTasksComponent
      projectId={projectId}
      projectRoleId={projectRoleId}
      taskCount={taskCountNumber}
      subTaskCount={subTaskCountNumber}
      selectedCount={selectedIds.length}
      exportLoading={exportLoading}
      bulkImportLoading={bulkImportLoading}
      open={open}
      exportOpen={exportOpen}
      bulkImportOpen={bulkImportOpen}
      confirmDeleteOpen={confirmDeleteOpen}
      deleting={deleting}
      showDeleteSuccess={showDeleteSuccess}
      deleteResult={deleteResult}
      onCreate={() => setOpen(true)}
      onExport={() => {
        setExportLoading(true);
        setExportOpen(true);
      }}
      onBulkImport={() => {
        setBulkImportLoading(true);
        setBulkImportOpen(true);
      }}
      onTemplatePicked={(payload: {
        templateId: string;
        templateName: string;
      }) => {
        sessionStorage.setItem("templateId", payload.templateId);
        router.push(`/projects/${projectId}/createTask`);
      }}
      onTemplateClose={() => setOpen(false)}
      onExportClose={() => setExportOpen(false)}
      onBulkImportClose={() => setBulkImportOpen(false)}
      onBulkAction={() => {}}
      onBulkDelete={() => setConfirmDeleteOpen(true)}
      onConfirmDelete={onConfirmDelete}
      onCancelDelete={() => setConfirmDeleteOpen(false)}
    />
  );
}
