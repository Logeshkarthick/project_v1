"use client";

import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";


import { AgGridReact } from "ag-grid-react";
import type { ColDef, GridApi, GridReadyEvent, RowClickedEvent } from "ag-grid-community";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import { taskService } from "@/features/tasks/services/taskService";
import { employeeService } from "@/features/employees/services/employeeService";

ModuleRegistry.registerModules([AllCommunityModule]);

type StatusKey = "due-today" | "overdue";

type Props = {
  projectId: string;
  status: StatusKey;
  employeeId: string;
  isTeamView: boolean;
  taskIds?: number[];
};

export default function TaskStatusView({
  projectId,
  status,
  employeeId,
  isTeamView,
  taskIds,
}: Props) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<any[]>([]);
  const [employeeLabel, setEmployeeLabel] = useState<string | null>(null);
  const gridApiRef = useRef<GridApi | null>(null);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);

  const dateFormatter = useMemo(() => {
    return new Intl.DateTimeFormat(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, []);

  const toDateOnlyObject = useCallback((value: any) => {
    if (!value) return null;
    const d = new Date(value);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const formatDateOnly = useCallback(
    (value?: string | null) => {
      if (!value) return "-";
      try {
        return dateFormatter.format(new Date(value));
      } catch {
        return "-";
      }
    },
    [dateFormatter]
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      setTasks([]);

      try {
        const summary = await taskService.getEmployeeTasksSummary(projectId, employeeId);
        const ids = status === "due-today" ? summary.dueTodayTaskIds : summary.overdueTaskIds;
        if (!ids || ids.length === 0) {
          setTasks([]);
          return;
        }

        const result = await Promise.all(
          ids.map((id: any) => taskService.getTaskById(String(id)).catch(() => null))
        );
        setTasks(result.filter(Boolean));
      } catch (err) {
        console.error("TaskStatusView load error", err);
        setTasks([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [projectId, employeeId, status, isTeamView]);

  useEffect(() => {
    if (!isTeamView) return;

    employeeService.getEmployeeById(employeeId).then((emp) => {
      if (emp) {
        setEmployeeLabel(`${emp.employeeNumber} - ${emp.employeeName}`);
      }
    });
  }, [employeeId, isTeamView]);

  const rowData = useMemo(
    () =>
      tasks.map((t) => ({
        taskId: t.taskId,
        taskName: t.taskName,
        parentTaskId: t.parentTaskId ?? "-",
        taskStatus: t.taskStatus,
        priority: t?.priority ?? "-",
        plannedStartDate: t?.plannedStartDate ?? null,
        plannedEndDate: t?.plannedEndDate ?? null,
      })),
    [tasks]
  );

  const header = status === "due-today" ? "Due Today" : "Overdue";

  const columnDefs = useMemo<ColDef[]>(
    () => [
      { field: "taskId", headerName: "Task ID", width: 120 },
      { field: "taskName", headerName: "Task Name", flex: 1.4, minWidth: 220 },
      { field: "parentTaskId", headerName: "Parent Task Id", width: 140 },
      { field: "taskStatus", headerName: "Status", width: 140 },
      { field: "priority", headerName: "Priority", width: 120 },
      {
        field: "plannedStartDate",
        headerName: "Planned Start",
        width: 160,
        filter: "agDateColumnFilter",
        filterParams: {
          browserDatePicker: true,
          buttons: ["reset", "clear"],
        },
        valueGetter: (p) => toDateOnlyObject(p.data?.plannedStartDate),
        valueFormatter: (p) => (p.value ? formatDateOnly(p.value) : "-"),
      },
      {
        field: "plannedEndDate",
        headerName: "Planned End",
        width: 160,
        filter: "agDateColumnFilter",
        filterParams: {
          browserDatePicker: true,
          buttons: ["reset", "clear"],
        },
        valueGetter: (p) => toDateOnlyObject(p.data?.plannedEndDate),
        valueFormatter: (p) => (p.value ? formatDateOnly(p.value) : "-"),
      },
    ],
    [formatDateOnly]
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({
      sortable: true,
      filter: true,
      floatingFilter: true,
      resizable: true,
      flex: 1,
      minWidth: 120,
      filterParams: {
        buttons: ["reset", "clear"],
      },
    }),
    []
  );

  const clearAllFilters = useCallback(() => {
    const api = gridApiRef.current;
    if (!api) return;
    api.setFilterModel(null);
    api.onFilterChanged();
    setHasActiveFilters(false);
  }, []);

  const onGridReady = useCallback((e: GridReadyEvent) => {
    gridApiRef.current = e.api;
    const model = e.api.getFilterModel() ?? {};
    const hasFilters = Object.keys(model).length > 0;
    setHasActiveFilters((prev) => (prev === hasFilters ? prev : hasFilters));
  }, []);

  const onFilterChanged = useCallback((params: any) => {
    const model = params.api.getFilterModel() ?? {};
    const hasFilters = Object.keys(model).length > 0;
    setHasActiveFilters((prev) => (prev === hasFilters ? prev : hasFilters));
  }, []);

  const onRowClicked = useCallback(
    (e: RowClickedEvent) => {
      const taskId = (e.data as any)?.taskId;
      if (!taskId) return;
      router.push(`/projects/${projectId}/tasks/${taskId}`);
    },
    [router, projectId]
  );

  const CenteredLoader = ({ text }: { text: string }) => {
    return (
      <div className="flex flex-col items-center justify-center h-[300px] text-gray-600">
        <div
          className="
          w-10 h-10 mb-3
          border-4 border-gray-300
          border-t-[#0077b6]
          rounded-full
          animate-spin
        "
        />
        <p className="text-sm font-medium">{text}</p>
      </div>
    );
  };

  return (
    <div className="max-w-8xl mx-auto">
      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="flex items-center text-2xl font-bold text-black">
          <ChevronLeft
            className="w-6 h-6 mr-2 cursor-pointer"
            onClick={() => router.push(`/projects/${projectId}`)}
          />
          {header} - {isTeamView ? "Team Issues" : "My Issues"}
          {employeeLabel ? ` — ${employeeLabel}` : ""}
        </h1>
      </div>

      {loading ? (
        <CenteredLoader
          text={
            isTeamView
              ? "Loading team issues…"
              : "Loading your issues…"
          }
        />
      ) : rowData.length === 0 ? (
        <div className="italic text-gray-500 text-center">No issues found.</div>
      ) : (
        <div className="border border-gray-300 rounded-[1rem] overflow-hidden bg-white">
          {/* Top bar (optional but useful) */}
          <div className="flex items-center justify-end gap-2 px-3 py-2 border-b border-gray-200 bg-white">
            <button
              type="button"
              onClick={clearAllFilters}
              disabled={!hasActiveFilters}
              className={[
                "px-3 py-1.5 text-sm rounded-md border",
                !hasActiveFilters
                  ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                  : "bg-white text-black border-slate-300 hover:bg-slate-50 cursor-pointer",
              ].join(" ")}
            >
              Clear Filters
            </button>
          </div>

          {/* Grid */}
          <div
            className="ag-theme-alpine hover:cursor-pointer"
            style={
              {
                "--ag-header-background-color": "#ebedf5",
                "--ag-header-foreground-color": "#0b0f1a",
                "--ag-foreground-color": "#0b0f1a",
                "--ag-font-size": "13px",
                width: "100%",
                height: "550px",
              } as React.CSSProperties
            }
          >
            <AgGridReact
              theme="legacy"
              rowData={rowData}
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
              animateRows
              suppressCellFocus
              pagination
              paginationPageSize={10}
              paginationPageSizeSelector={[10, 20, 50, 100]}
              onGridReady={onGridReady}
              onFilterChanged={onFilterChanged}
              onRowClicked={onRowClicked}
            />
          </div>
        </div>
      )}
    </div>
  );
}