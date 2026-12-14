"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { useParams, useRouter } from "next/navigation";

import { ChevronRight } from "lucide-react";

import { AgGridReact } from "ag-grid-react";
import type { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
import { employeeService } from "@/features/employees/services/employeeService";
import AddTabPopover from "../utils/AddTabPopover";
import ProjectSettingsContainer from "@/features/project-settings/containers/ProjectSettingContainer";
import {
  getActiveModules,
  getAllowedModulesForRole,
  getProjectModuleConfigByProjectId,
  ProjectModule,
  saveEnabledOrder,
} from "../service/moduleService";
import { templateService } from "@/features/templates/services/templateService";
import { taskService } from "@/features/tasks/services/taskService";
import ViewAllTasksContainer from "@/features/tasks/containers/ViewAllTaskContainer";
import WorkforceTableContainer from "@/features/workforcemodule/containers/WorkforceTableContainer";
import TeamMembers from "@/features/projects/utils/TeamMembers";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
ModuleRegistry.registerModules([AllCommunityModule]);

type TabKey = "Overview" | "Settings" | string;

type Props = {
  projectId: string;
  projectName?: string;
};

const ROLE_KEY = "systemRole";
const ROLE_ID_KEY = "systemRoleId";

type EmployeeSummaryLite = {
  workforceName: string;
  dueToday: number;
  overdue: number;
  dueTodayTaskIds: number[];
  overdueTaskIds: number[];
};

type CurrentSprintTaskApi = {
  taskId: string;
  taskTypeId?: string | null;
  taskName: string;
  taskStatus: string;
  parentTaskId?: string | null;
};

type CurrentSprintRow = {
  taskId: string;
  templateName: string;
  taskName: string;
  parentTaskId: string;
  taskStatus: string;
};

type TemplateResponseDTO = {
  templateName?: string;
};

type PaginationApi = {
  paginationSetPageSize?: (size: number) => void;
  paginationGetPageSize?: () => number;
  paginationGetTotalPages?: () => number;
  paginationGetCurrentPage?: () => number;
  paginationGoToNextPage?: () => void;
  paginationGoToPreviousPage?: () => void;
};

const GRID_HEIGHT = 300;
const PAGE_SIZE = 8;
const PAGE_SIZE_SELECTOR = [8, 20, 50, 100];

export default function TabsBar({ projectId, projectName }: Props) {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string | undefined;

  const [role, setRole] = useState<string | null>(null);
  const isAdmin = (role ?? "").toLowerCase() === "admin";

  const [moduleTabs, setModuleTabs] = useState<string[]>([]);
  const [moduleLabelMap, setModuleLabelMap] = useState<Record<string, string>>(
    {}
  );
  const [moduleCounts, setModuleCounts] = useState<Record<string, number>>({});
  const [showAdd, setShowAdd] = useState<boolean>(false);

  const [project, setProject] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [workforceDetails, setWorkforceDetails] = useState<any[]>([]);

  const [canViewTeamIssues, setCanViewTeamIssues] = useState(false);
  const [issueTab, setIssueTab] = useState<"team" | "sprint">("sprint");
  const [teamRows, setTeamRows] = useState<any[]>([]);
  // const [employeeId, setEmployeeId] = useState<string | null>(null);

  const [employeeTaskSummary, setEmployeeTaskSummary] =
    useState<EmployeeSummaryLite | null>(null);

  const [currentSprintRows, setCurrentSprintRows] = useState<
    CurrentSprintRow[]
  >([]);
  const [loadingSprint, setLoadingSprint] = useState(false);
  const [sprintError, setSprintError] = useState<string | null>(null);

  const templateNameCacheRef = useRef<Record<string, string>>({});

  const teamGridApiRef = useRef<GridApi | null>(null);
  const [teamPageInfo, setTeamPageInfo] = useState({
    page: 1,
    totalPages: 1,
    totalRows: 0,
    pageSize: PAGE_SIZE,
  });

  const sprintGridApiRef = useRef<GridApi | null>(null);
  const [sprintPageInfo, setSprintPageInfo] = useState({
    page: 1,
    totalPages: 1,
    totalRows: 0,
    pageSize: PAGE_SIZE,
  });

  // useEffect(() => {
  //   setEmployeeId(sessionStorage.getItem("employeeId"));
  // }, []);

  const employeeId = useSelector((state: RootState) => {
    const raw = (state as any).auth?.user?.employeeId;
    if (!raw) return null;
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        return parsed?.employeeId ?? null;
      } catch {
        return raw;
      }
    }
    if (typeof raw === "object") {
      return raw.employeeId ?? null;
    }
    return null;
  });

  useEffect(() => {
    try {
      setRole(sessionStorage.getItem(ROLE_KEY));
    } catch {
      setRole(null);
    }
  }, []);

  useEffect(() => {
    if (id) {
      employeeService.getProjectByProjectId(id).then(setProject);
      employeeService
        .getEmployeesByProjectIdDetaily(id)
        .then(setWorkforceDetails);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      setLoadingEmployees(true);
      employeeService
        .getEmployeesBySystemRole(id)
        .then(setEmployees)
        .finally(() => setLoadingEmployees(false));
    }
  }, [id]);

  useEffect(() => {
    async function checkPermission() {
      try {
        const projectIdFromSession = sessionStorage.getItem("projectId");

        if (!employeeId || !projectIdFromSession) {
          setCanViewTeamIssues(false);
          return;
        }

        const allowed = await taskService.getViewTeamTabsPermission(
          employeeId,
          projectIdFromSession
        );

        setCanViewTeamIssues(allowed);
      } catch (err) {
        console.error("Failed to check team issue permission", err);
        setCanViewTeamIssues(false);
      }
    }

    checkPermission();
  }, []);

  useEffect(() => {
    if (canViewTeamIssues) setIssueTab("team");
    else setIssueTab("sprint");
  }, [canViewTeamIssues]);

  useEffect(() => {
    async function loadTeamRows() {
      try {
        const rowsFromApi = await taskService.getTeamTasksByProjectId(id!);

        const enrichedRows = await Promise.all(
          rowsFromApi.map(async (row: any) => {
            const workforceId = row.workforceName;

            let workforceDisplay = workforceId;
            if (workforceId) {
              try {
                const emp = await employeeService.getEmployeeById(workforceId);
                if (emp) {
                  workforceDisplay = `${emp.employeeNumber} - ${emp.employeeName}`;
                }
              } catch (err) {
                console.error("Error fetching employee details:", err);
              }
            }

            return {
              workforceId,
              workforceDisplay,
              dueToday: row.dueToday,
              overdue: row.overdue,
              dueTodayTaskIds: row.dueTodayTaskIds ?? [],
              overdueTaskIds: row.overdueTaskIds ?? [],
            };
          })
        );

        setTeamRows(enrichedRows);
      } catch (err) {
        console.error("Error fetching team issues:", err);
        setTeamRows([]);
      }
    }

    if (id) loadTeamRows();
  }, [id]);

  useEffect(() => {
    async function loadEmployeeSummary() {
      if (!id || !employeeId) {
        setEmployeeTaskSummary(null);
        return;
      }

      try {
        const summary = await taskService.getEmployeeTasksSummary(
          id,
          employeeId
        );

        let workforceName = summary.workforceName;
        if (workforceName) {
          const emp = await employeeService.getEmployeeById(workforceName);
          if (emp) {
            workforceName = `${emp.employeeNumber} - ${emp.employeeName}`;
          }
        }

        setEmployeeTaskSummary({
          workforceName,
          dueToday: summary.dueToday ?? 0,
          overdue: summary.overdue ?? 0,
          dueTodayTaskIds: summary.dueTodayTaskIds ?? [],
          overdueTaskIds: summary.overdueTaskIds ?? [],
        });
      } catch (err) {
        console.error("Error fetching employee summary:", err);
        setEmployeeTaskSummary(null);
      }
    }

    loadEmployeeSummary();
  }, [id, employeeId]);

  useEffect(() => {
    async function loadCurrentSprint() {
      if (!id) {
        setCurrentSprintRows([]);
        return;
      }

      setLoadingSprint(true);
      setSprintError(null);

      try {
        const currentDate = new Date().toISOString();

        const data: CurrentSprintTaskApi[] =
          await taskService.getCurrentSprintTasks(id, currentDate);

        const safe = Array.isArray(data) ? data : [];

        const uniqueTypeIds = Array.from(
          new Set(
            safe
              .map((x) => (x.taskTypeId ?? "").trim())
              .filter((x) => x.length > 0)
          )
        );

        const toFetch = uniqueTypeIds.filter(
          (typeId) => templateNameCacheRef.current[typeId] == null
        );

        if (toFetch.length > 0) {
          await Promise.all(
            toFetch.map(async (typeId) => {
              try {
                const tpl = (await templateService.getById(
                  typeId
                )) as TemplateResponseDTO;
                templateNameCacheRef.current[typeId] = tpl?.templateName ?? "-";
              } catch {
                templateNameCacheRef.current[typeId] = "-";
              }
            })
          );
        }

        const rows: CurrentSprintRow[] = safe.map((t) => ({
          taskId: String(t.taskId ?? "-"),
          parentTaskId:
            t.parentTaskId == null || String(t.parentTaskId).trim() === ""
              ? "-"
              : String(t.parentTaskId),
          templateName:
            t.taskTypeId && templateNameCacheRef.current[t.taskTypeId]
              ? templateNameCacheRef.current[t.taskTypeId]
              : "-",
          taskName: t.taskName ?? "-",
          taskStatus: t.taskStatus ?? "-",
        }));

        setCurrentSprintRows(rows);
      } catch (err) {
        console.error("Error fetching current sprint tasks:", err);
        setSprintError("Failed to load current sprint tasks.");
        setCurrentSprintRows([]);
      } finally {
        setLoadingSprint(false);
      }
    }

    loadCurrentSprint();
  }, [id]);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const persistEnabledOrder = (orderedIds: string[]) => {
    if (!isAdmin) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await saveEnabledOrder(projectId, orderedIds);
      } catch (e) {
        console.error(e);
      }
    }, 250);
  };

  useEffect(() => {
    const hydrate = async () => {
      if (!projectId || role === null) return;
      try {
        if (isAdmin) {
          const cfg = await getProjectModuleConfigByProjectId(projectId);
          const activeIdsInOrder = (cfg.modules || [])
            .filter((m) => m.isActive === true)
            .sort(
              (a, b) =>
                (a.sortOrder ?? Number.MIN_SAFE_INTEGER) -
                (b.sortOrder ?? Number.MIN_SAFE_INTEGER)
            )
            .map((m) => m.projectModuleId);

          const catalog = await getActiveModules();
          const idToName: Record<string, string> = {};
          catalog.forEach((m) => (idToName[m.id] = m.moduleName));

          setModuleTabs(activeIdsInOrder);
          setModuleLabelMap((prev) => {
            const next: Record<string, string> = { ...prev };
            activeIdsInOrder.forEach((id) => {
              next[id] = idToName[id] || next[id] || "Module";
            });
            return next;
          });
        } else {
          const roleId = (() => {
            try {
              return sessionStorage.getItem(ROLE_ID_KEY) || "";
            } catch {
              return "";
            }
          })();

          const allowed = await getAllowedModulesForRole(projectId, roleId);
          const sorted = [...allowed].sort(
            (a, b) =>
              (a.sortOrder ?? Number.MAX_SAFE_INTEGER) -
              (b.sortOrder ?? Number.MAX_SAFE_INTEGER)
          );

          const idsInOrder = sorted.map((m) => m.projectModuleId);
          const idToName: Record<string, string> = {};
          sorted.forEach((m) => (idToName[m.projectModuleId] = m.moduleName));

          setModuleTabs(idsInOrder);
          setModuleLabelMap(idToName);
        }
      } catch (e) {
        console.error(e);
      }
    };

    hydrate();
  }, [projectId, role, isAdmin]);

  const [hasPermission, setHasPermission] = useState(false);

  // const addReleaseVersionIfPermitted = async (employeeId: string) => {
  //   try {
  //     const hasPermission =
  //       await ProjectReleaseVersionService.getReleaseVersionViewPermission(
  //         employeeId
  //       );
  //     return hasPermission;
  //   } catch (error) {
  //     console.error("Error checking release version permission:", error);
  //   }
  // };

  // useEffect(() => {
  //   const empId = sessionStorage.getItem("employeeId") || "";
  //   addReleaseVersionIfPermitted(empId).then((result) => {
  //     setHasPermission(result || false);
  //   });
  // }, []);

  const visibleTabs: TabKey[] = useMemo(() => {
    const base: TabKey[] = ["Overview"];
    if (hasPermission) base.push("Release Version");
    if (isAdmin) {
      base.push("Settings");
      base.push("Template");
    }
    return [...base, ...moduleTabs];
  }, [hasPermission, isAdmin, moduleTabs]);

  const [active, setActive] = useState<TabKey>("Overview");

  useEffect(() => {
    if (!visibleTabs.includes(active)) {
      setActive(visibleTabs[0] ?? "Overview");
    }
  }, [visibleTabs, active]);

  useEffect(() => {
    if (!visibleTabs.length) return;

    try {
      const nextId = sessionStorage.getItem("nextActiveTabId");
      if (nextId && visibleTabs.includes(nextId)) {
        setActive(nextId as TabKey);
        return;
      }

      const storedLabel = sessionStorage.getItem("activeTab");
      if (storedLabel) {
        const lower = storedLabel.toLowerCase();

        if (lower === "overview" && visibleTabs.includes("Overview")) {
          setActive("Overview");
          return;
        }
        if (lower === "settings" && visibleTabs.includes("Settings")) {
          setActive("Settings");
          return;
        }
        if (lower === "template" && visibleTabs.includes("Template")) {
          setActive("Template");
          return;
        }
        if (
          lower === "release version" &&
          visibleTabs.includes("Release Version")
        ) {
          setActive("Release Version");
          return;
        }

        const byExactLabel =
          visibleTabs.find(
            (t) => (moduleLabelMap[t] || t).toLowerCase() === lower
          ) || null;
        if (byExactLabel) {
          setActive(byExactLabel as TabKey);
          return;
        }
      }

      const next = sessionStorage.getItem("nextActiveTab");
      if (next) {
        const lower = next.toLowerCase();

        const exact =
          visibleTabs.find(
            (t) => (moduleLabelMap[t] || t).toLowerCase() === lower
          ) || null;

        const byIssue =
          exact ||
          visibleTabs.find((t) =>
            (moduleLabelMap[t] || t).toLowerCase().includes("issue")
          ) ||
          visibleTabs.find((t) =>
            (moduleLabelMap[t] || t).toLowerCase().includes("task")
          );

        if (byIssue) {
          setActive(byIssue as TabKey);
          return;
        }
      }
    } catch {
      // ignore
    }
  }, [visibleTabs, moduleLabelMap]);

  const onToggleModule = (m: ProjectModule, enabled: boolean) => {
    setModuleLabelMap((prev) => ({ ...prev, [m.id]: m.moduleName }));
    setModuleTabs((prev) => {
      const has = prev.includes(m.id);
      if (enabled && !has) return [...prev, m.id];
      if (!enabled && has) return prev.filter((id) => id !== m.id);
      return prev;
    });
  };

  const onReorderEnabled = (orderedEnabledIds: string[]) => {
    setModuleTabs(orderedEnabledIds);
    persistEnabledOrder(orderedEnabledIds);
  };

  const [dragging, setDragging] = useState<TabKey | null>(null);
  const onDragStart = (t: TabKey) => {
    if (isAdmin) setDragging(t);
  };
  const onDragOver = (e: React.DragEvent<HTMLButtonElement>) => {
    if (isAdmin) e.preventDefault();
  };
  const onDrop = (target: TabKey) => {
    if (!isAdmin || !dragging || dragging === target) return;
    const current = [...visibleTabs];
    const from = current.indexOf(dragging);
    const to = current.indexOf(target);
    if (from === -1 || to === -1) return;
    current.splice(from, 1);
    current.splice(to, 0, dragging);

    const nextModuleTabs = current.filter(
      (t) =>
        t !== "Overview" &&
        t !== "Settings" &&
        t !== "Template" &&
        t !== "Release Version"
    ) as string[];
    setModuleTabs(nextModuleTabs);
    setDragging(null);
    persistEnabledOrder(nextModuleTabs);
  };

  const renderTabLabel = (t: TabKey) => {
    if (
      t === "Overview" ||
      t === "Settings" ||
      t === "Template" ||
      t === "Release Version"
    )
      return t;
    const base = moduleLabelMap[t] ?? "Module";
    const count = moduleCounts[t];
    return typeof count === "number" ? `${base} (${count})` : base;
  };

  const handleModuleTotalChange = (moduleId: string, total: number) => {
    setModuleCounts((prev) => ({ ...prev, [moduleId]: total }));
  };

  const goTo = (status: "due-today" | "overdue") => {
    if (!id) return;
    router.push(`/projects/${id}/myTasks/${status}`);
  };

  const goToTeamMember = (row: any, status: "due-today" | "overdue") => {
    if (!id) return;

    const taskIds =
      status === "due-today" ? row.dueTodayTaskIds : row.overdueTaskIds;

    router.push(`/projects/${id}/teamTasks/${row.workforceId}/${status}`, {
      state: { taskIds },
    } as any);
  };

  const getInitialFromWorkforce = (workforceDisplay: string) => {
    const parts = String(workforceDisplay || "").split("-");
    const namePart = (
      parts.length > 1 ? parts.slice(1).join("-") : parts[0]
    ).trim();
    return namePart ? namePart.charAt(0).toUpperCase() : "?";
  };

  const teamColumnDefs = useMemo<ColDef[]>(
    () => [
      {
        headerName: "Workforce",
        field: "workforceDisplay",
        flex: 1.4,
        minWidth: 240,
        cellRenderer: (params: any) => {
          const display = params.value ?? "-";
          const initial = getInitialFromWorkforce(display);

          return (
            <div className="flex items-center gap-2">
              <div
                className="
                w-7 h-7 flex items-center justify-center
                rounded-full bg-[#0077b6] mt-1.5
                text-white text-xs font-semibold uppercase
                shrink-0
              "
                title={display}
              >
                {initial}
              </div>

              <span className="text-sm text-gray-700">{display}</span>
            </div>
          );
        },
      },
      {
        headerName: "Due Today",
        field: "dueToday",
        width: 140,
        cellRenderer: (params: any) => {
          const row = params.data;
          return (
            <button
              type="button"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#0077b6] text-[#0077b6] bg-[#e0f2f9] font-semibold hover:shadow-lg cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                goToTeamMember(row, "due-today");
              }}
              aria-label={`View ${row?.dueToday ?? 0} due today for ${row?.workforceDisplay ?? ""
                }`}
            >
              {row?.dueToday ?? 0}
            </button>
          );
        },
      },
      {
        headerName: "Overdue",
        field: "overdue",
        width: 140,
        cellRenderer: (params: any) => {
          const row = params.data;
          return (
            <button
              type="button"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#0077b6] text-[#0077b6] bg-[#e0f2f9] font-semibold hover:shadow-lg cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                goToTeamMember(row, "overdue");
              }}
              aria-label={`View ${row?.overdue ?? 0} overdue for ${row?.workforceDisplay ?? ""
                }`}
            >
              {row?.overdue ?? 0}
            </button>
          );
        },
      },
    ],
    [id]
  );

  const sprintColumnDefs = useMemo<ColDef[]>(
    () => [
      { headerName: "Task ID", field: "taskId", width: 140 },
      { headerName: "Parent ID", field: "parentTaskId", width: 140 },
      {
        headerName: "Template Name",
        field: "templateName",
        flex: 1.2,
        minWidth: 180,
      },
      { headerName: "Task Name", field: "taskName", flex: 1.4, minWidth: 220 },
      { headerName: "Status", field: "taskStatus", width: 160 },
    ],
    []
  );

  const onTeamGridReady = useCallback((e: GridReadyEvent) => {
    teamGridApiRef.current = e.api;
    const api = e.api as GridApi & PaginationApi;

    api.paginationSetPageSize?.(PAGE_SIZE);

    const totalRows = api.getDisplayedRowCount();
    const totalPages =
      api.paginationGetTotalPages?.() ??
      Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
    const currentPage = (api.paginationGetCurrentPage?.() ?? 0) + 1;

    setTeamPageInfo({
      page: currentPage,
      totalPages,
      totalRows,
      pageSize: PAGE_SIZE,
    });
  }, []);

  const onTeamPaginationChanged = useCallback(() => {
    const api = teamGridApiRef.current as (GridApi & PaginationApi) | null;
    if (!api) return;

    const totalRows = api.getDisplayedRowCount();
    const pageSize = api.paginationGetPageSize?.() ?? PAGE_SIZE;
    const totalPages =
      api.paginationGetTotalPages?.() ??
      Math.max(1, Math.ceil(totalRows / pageSize));
    const currentPage = (api.paginationGetCurrentPage?.() ?? 0) + 1;

    setTeamPageInfo({
      page: currentPage,
      totalPages,
      totalRows,
      pageSize,
    });
  }, []);

  const onSprintGridReady = useCallback((e: GridReadyEvent) => {
    sprintGridApiRef.current = e.api;
    const api = e.api as GridApi & PaginationApi;

    api.paginationSetPageSize?.(PAGE_SIZE);

    const totalRows = api.getDisplayedRowCount();
    const totalPages =
      api.paginationGetTotalPages?.() ??
      Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
    const currentPage = (api.paginationGetCurrentPage?.() ?? 0) + 1;

    setSprintPageInfo({
      page: currentPage,
      totalPages,
      totalRows,
      pageSize: PAGE_SIZE,
    });
  }, []);

  const onSprintPaginationChanged = useCallback(() => {
    const api = sprintGridApiRef.current as (GridApi & PaginationApi) | null;
    if (!api) return;

    const totalRows = api.getDisplayedRowCount();
    const pageSize = api.paginationGetPageSize?.() ?? PAGE_SIZE;
    const totalPages =
      api.paginationGetTotalPages?.() ??
      Math.max(1, Math.ceil(totalRows / pageSize));
    const currentPage = (api.paginationGetCurrentPage?.() ?? 0) + 1;

    setSprintPageInfo({
      page: currentPage,
      totalPages,
      totalRows,
      pageSize,
    });
  }, []);

  const defaultColDef = useMemo<ColDef>(
    () => ({
      sortable: true,
      filter: true,
      floatingFilter: true,
      resizable: true,
      flex: 1,
      cellStyle: { color: "#0b0f1a" },
      unSortIcon: true,
      sortingOrder: ["asc", "desc", null],
      filterParams: {
        buttons: ["clear", "reset"],
      },
    }),
    []
  );

  return (
    <div className="w-full">
      <div className="mt-8">
        <div className="flex items-end gap-3 border-b border-slate-200">
          <div className="flex flex-wrap items-end gap-10">
            {visibleTabs.map((t) => {
              const isActiveTab = active === t;
              return (
                <button
                  key={t}
                  draggable={isAdmin}
                  onDragStart={() => onDragStart(t)}
                  onDragOver={onDragOver}
                  onDrop={() => onDrop(t)}
                  onClick={() => setActive(t)}
                  className={[
                    "pb-2 text-sm font-medium transition-colors",
                    isActiveTab
                      ? "text-[#0077b6] border-b-2 border-[#0077b6] cursor-pointer"
                      : "text-slate-600 hover:text-slate-900 border-b-2 border-transparent hover:border-slate-300 cursor-pointer",
                  ].join(" ")}
                  title={isAdmin ? "Drag to rearrange" : undefined}
                >
                  {renderTabLabel(t)}
                </button>
              );
            })}

            {isAdmin && (
              <div className="relative">
                <button
                  onClick={() => setShowAdd((s) => !s)}
                  className="mb-2 rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  + Add Tab
                </button>

                {showAdd && (
                  <AddTabPopover
                    projectId={projectId}
                    enabledModuleIds={moduleTabs}
                    onToggleModule={onToggleModule}
                    onReorderEnabled={onReorderEnabled}
                    onClose={() => setShowAdd(false)}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-3">
        {active === "Overview" && employeeTaskSummary && (
          <div className="flex gap-6">
            <div className="w-[70%] space-y-2">
              <div className="space-y-4 border border-gray-300 rounded-[2rem] p-4 bg-white w-[55%]">
                <h2 className="text-lg font-semibold text-black">My Issues</h2>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => goTo("due-today")}
                    className="flex-1 bg-[#F0F8FF] text-black border border-gray-300 rounded-[2rem] p-4 
                     flex justify-between items-center hover:shadow-md transition cursor-pointer"
                    aria-label={`View ${employeeTaskSummary.dueToday} issues due today`}
                  >
                    <span className="font-normal">
                      Due Today
                      <span
                        className="ml-8 inline-flex items-center justify-center 
                         min-w-[2rem] h-[2rem] 
                         rounded-full border border-[#0077b6]
                         text-[#0077b6] bg-[#e0f2f9] font-semibold"
                      >
                        {employeeTaskSummary.dueToday}
                      </span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-700" />
                  </button>

                  <button
                    type="button"
                    onClick={() => goTo("overdue")}
                    className="flex-1 bg-[#F0F8FF] text-black border border-gray-300 rounded-[2rem] p-4 
                     flex justify-between items-center hover:shadow-md transition cursor-pointer"
                    aria-label={`View ${employeeTaskSummary.overdue} overdue issues`}
                  >
                    <span className="font-normal">
                      Overdue
                      <span
                        className="ml-8 inline-flex items-center justify-center 
                         min-w-[2rem] h-[2rem] 
                         rounded-full border border-[#0077b6]
                         text-[#0077b6] bg-[#e0f2f9] font-semibold"
                      >
                        {employeeTaskSummary.overdue}
                      </span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-700" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex gap-6 border-b border-gray-300 mb-2">
                  {canViewTeamIssues && (
                    <button
                      onClick={() => setIssueTab("team")}
                      className={`px-4 py-2 text-sm font-medium cursor-pointer ${issueTab === "team"
                        ? "text-[#0077b6] border-b-2 border-[#0077b6]"
                        : "text-gray-500"
                        }`}
                    >
                      Team Issue
                    </button>
                  )}
                  <button
                    onClick={() => setIssueTab("sprint")}
                    className={`px-4 py-2 text-sm font-medium cursor-pointer ${issueTab === "sprint"
                      ? "text-[#0077b6] border-b-2 border-[#0077b6]"
                      : "text-gray-500"
                      }`}
                  >
                    Current Sprint
                  </button>
                </div>

                {canViewTeamIssues &&
                  issueTab === "team" &&
                  (teamRows && teamRows.length > 0 ? (
                    <>
                      <div className="border border-gray-300 rounded-[1rem] overflow-hidden bg-white">
                        <div
                          className="ag-theme-alpine"
                          style={
                            {
                              "--ag-header-background-color": "#ebedf5",
                              "--ag-header-foreground-color": "#0b0f1a",
                              "--ag-foreground-color": "#0b0f1a",
                              "--ag-font-size": "13px",
                              height: "392px",
                              width: "100%",
                            } as React.CSSProperties
                          }
                        >
                          <AgGridReact
                            theme="legacy"
                            rowData={teamRows}
                            columnDefs={teamColumnDefs}
                            defaultColDef={defaultColDef}
                            animateRows
                            suppressCellFocus
                            pagination
                            paginationPageSize={PAGE_SIZE}
                            paginationPageSizeSelector={PAGE_SIZE_SELECTOR}
                            onGridReady={onTeamGridReady}
                            onPaginationChanged={onTeamPaginationChanged}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center text-gray-500 italic py-6">
                      No team issues found.
                    </div>
                  ))}

                {issueTab === "sprint" &&
                  (loadingSprint ? (
                    <div className="text-center text-gray-500 italic py-6">
                      Loading current sprint tasks...
                    </div>
                  ) : sprintError ? (
                    <div className="text-center text-red-500 italic py-6">
                      {sprintError}
                    </div>
                  ) : currentSprintRows.length > 0 ? (
                    <>
                      <div className="border border-gray-300 rounded-[1rem] overflow-hidden bg-white">
                        <div
                          className="ag-theme-alpine"
                          style={
                            {
                              "--ag-header-background-color": "#ebedf5",
                              "--ag-header-foreground-color": "#0b0f1a",
                              "--ag-foreground-color": "#0b0f1a",
                              "--ag-font-size": "13px",
                              height: "392px",
                              width: "100%",
                            } as React.CSSProperties
                          }
                        >
                          <AgGridReact
                            theme="legacy"
                            rowData={currentSprintRows}
                            columnDefs={sprintColumnDefs}
                            defaultColDef={defaultColDef}
                            animateRows
                            suppressCellFocus
                            pagination
                            paginationPageSize={PAGE_SIZE}
                            paginationPageSizeSelector={PAGE_SIZE_SELECTOR}
                            onGridReady={onSprintGridReady}
                            onPaginationChanged={onSprintPaginationChanged}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center text-gray-500 italic py-6">
                      No current sprint tasks found.
                    </div>
                  ))}
              </div>
            </div>

            <div className="w-[30%]">
              <TeamMembers members={employees} loading={loadingEmployees} />
            </div>
          </div>
        )}

        {active === "Settings" && isAdmin && (
          <div style={{ width: "100%" }}>
            <ProjectSettingsContainer />
          </div>
        )}

        {active === "Settings" && !isAdmin && (
          <div className="text-sm text-slate-700">Overview content</div>
        )}

        {active === "Template" && isAdmin && (
          <div style={{ width: "100%" }}>{/* <TemplatesPage /> */}</div>
        )}

        {active === "Release Version" && (
          <div style={{ width: "100%" }}>
            {/* <ViewAllReleaseVersion
              projectId={projectId}
              moduleId={active}
              onTotalChange={handleModuleTotalChange}
            /> */}
          </div>
        )}

        {active !== "Overview" &&
          active !== "Settings" &&
          active !== "Template" &&
          active !== "Release Version" && (
            <>
              {(() => {
                const label = moduleLabelMap[active]?.toLowerCase() || "";

                if (label.includes("task") || label.includes("issue")) {
                  return (
                    // <ViewAllTasks
                    //   projectId={projectId}
                    //   moduleId={active}
                    //   onTotalChange={handleModuleTotalChange}
                    // />
                    <ViewAllTasksContainer
                      projectId={projectId}
                      moduleId={active}
                      onTotalChange={handleModuleTotalChange}
                    />
                  );
                }

                if (label.includes("workforce")) {
                  console.log("[Tabsbar] passing projectId to workforceTableContainer:", projectId);

                  return <WorkforceTableContainer projectId={projectId} />;
                }

                return (
                  <div className="text-sm text-slate-700">
                    {moduleLabelMap[active] ?? "Module"} content
                  </div>
                );
              })()}
            </>
          )}
      </div>
    </div>
  );
}
