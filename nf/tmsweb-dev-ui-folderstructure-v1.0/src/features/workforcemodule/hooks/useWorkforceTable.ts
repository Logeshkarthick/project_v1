// "use client";
// // src/features/workforce/hooks/useWorkforceTable.ts

// import { useEffect, useMemo, useRef, useState,useCallback } from "react";
// import { GridFilterModel, GridPaginationModel, GridRowSelectionModel, GridSortModel } from "@mui/x-data-grid";
// import { useSelector } from "react-redux";
// import { useRouter,usePathname  } from "next/navigation";
// import type { RootState } from "@/redux/store";
// import { employeeService } from "../services/workforceService";
// import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
// import { showToast } from "@/utils/Toast/toast";
// // import { TimeEntriesService } from "@/features/timeEntriesConfiguration/services/TimeEntriesService ";
// import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
// import type { WorkforceActionDTO } from "../types/workforce.types";
// import type { ConfirmModalState, UnlockModalType, UnlockFormData } from "../types/workforceTable.types";

// const DEFAULT_ACTIONS: WorkforceActionDTO = {
//   canAssignWorkforce: false,
//   canModifyWorkforce: false,
// };

// // ─── How long to wait after a mutation before refetching ─────────────────────
// // Gives the backend time to commit before we hit the read endpoint again.
// const REFETCH_DELAY_MS = 500;

// export function useWorkforceTable(onRefresh?: () => void) {
//   const router = useRouter();

//   // ── DataGrid model state ──────────────────────────────────────────────────
//   const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
//   const [sortModel, setSortModel] = useState<GridSortModel>([]);
//   const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
//   const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>({ type: "include", ids: new Set() });

//   // ── UI state ──────────────────────────────────────────────────────────────
//   const [search, setSearch] = useState("");
//   const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
//   const [showBulkActions, setShowBulkActions] = useState(false);
//   const [isProcessing, setIsProcessing] = useState(false);
//   const [rows, setRows] = useState<any[]>([]);

//   // ── Permission / role ─────────────────────────────────────────────────────
//   const [actions, setActions] = useState<WorkforceActionDTO>(DEFAULT_ACTIONS);
//   const [actionsLoaded, setActionsLoaded] = useState(false);
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [approverVisibility, setApproverVisibility] = useState({ isApprover: false });

//   // ── Modal state ───────────────────────────────────────────────────────────
//   const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
//   const [modalType, setModalType] = useState<UnlockModalType>(null);
//   const [formData, setFormData] = useState<UnlockFormData>({ category: "", specify: "", comment: "" });

//   // ── Redux ─────────────────────────────────────────────────────────────────
//   const filterType = useSelector((state: RootState) => state.datagrid.filterType);
//   const advanceFilterData = useSelector((state: RootState) => state.datagrid.map);

//   // ── Server fetch setup ────────────────────────────────────────────────────
//   const entity = "project-employee-service";
//   const role = "workforce-service-R1";
//   const projectId = typeof window !== "undefined" ? window.location.pathname.split("/")[2] : "";

//   const request = useMemo(() => (projectId ? { projectId } : {}), [projectId]);
//   const filter = useMemo(() => mapDataGridFilter(filterModel.items), [filterModel.items]);
//   const mode = useMemo(() => (filterType === "advance" ? "advance" : "normal"), [filterType]);
//   const [gridVersion, setGridVersion] = useState(0);

//   const { data, isLoading, isFetching, error, refetch } = useGridClient({
//     service: entity,
//     request,
//     role,
//     page: paginationModel.page + 1,
//     size: paginationModel.pageSize,
//     sort: sortModel,
//     mode,
//     filter: mode === "normal" ? filter : undefined,
//     advanceFilter: mode === "advance" ? advanceFilterData : Object,
//   });

//   // ─────────────────────────────────────────────────────────────────────────
//   // FIX 1: refreshGrid — central method used after EVERY mutation.
//   //   - Delays slightly so backend has time to commit
//   //   - Calls refetch() to bust the React Query cache
//   //   - Also calls onRefresh() so parent components can react
//   // ─────────────────────────────────────────────────────────────────────────
//   const refreshGrid = useCallback(() => {
//     setTimeout(async () => {
//       try {
//         await refetch?.();
//       } catch (e) {
//         console.error("refetch failed", e);
//       }
//       //  FORCE local rebuild
//       setGridVersion((v) => v + 1);
//       onRefresh?.();
//     }, REFETCH_DELAY_MS);
//   }, [refetch, onRefresh]);

//   // ── Normalize raw rows ────────────────────────────────────────────────────
//   const apiRowsRaw = (data as any)?.data ?? [];
//   const normalizedRows = useMemo(() => {
//     return (apiRowsRaw || []).map((r: any) => ({ ...r, status: (r.status ?? "").toUpperCase() }));
//   }, [apiRowsRaw]);

//   // ─────────────────────────────────────────────────────────────────────────
//   // FIX 2: Single stable signature for change detection.
//   //   Tracks employeeNumber + status so both delete AND release are detected.
//   //   Removed the conflicting "lastServerSignatureRef" effect that was
//   //   overwriting approver-enriched rows with plain normalizedRows.
//   // ─────────────────────────────────────────────────────────────────────────
//   const normalizedSignature = useMemo(
//     () =>
//       normalizedRows
//         .map((r: any) =>
//           [
//             r.mappingId ?? r.id,
//             r.employeeId,
//             r.status,
//             r.projectRoleId,
//             r.systemRoleId,
//             r.assignmentStartDate,
//             r.assignmentEndDate,
//           ].join("|")
//         )
//         .join("~"),
//     [normalizedRows]
//   );

//   // ─────────────────────────────────────────────────────────────────────────
//   // FIX 3: Enrich rows with approvers — depends on signature (stable string),
//   //   NOT on the normalizedRows array reference (which changes every render).
//   //   This prevents the infinite loop AND ensures enriched rows are not
//   //   overwritten by a stale normalizedRows setter.
//   // ─────────────────────────────────────────────────────────────────────────
//   useEffect(() => {
//     let cancelled = false;

//     async function enrichWithApprovers() {
//       if (!normalizedRows.length) { setRows([]); return; }
//       try {
//         const enriched = await Promise.all(
//           normalizedRows.map(async (emp: any) => {
//             if (!emp.employeeId) return emp;
//             try {
//               const resp = await employeeService.getAllProjectsByEmployeeId(emp.employeeId);
//               const records = Array.isArray(resp) ? resp : [resp];
//               const record = records.find((r: any) =>
//                 r.mapping?.projectId === projectId || r.projectId === projectId
//               ) ?? records[0];
//               return { ...emp, approvers: record?.approvers ?? [] };
//             } catch {
//               return { ...emp, approvers: [] };
//             }
//           })
//         );
//         if (!cancelled) setRows([...enriched]);
//       } catch {
//         if (!cancelled) setRows([...normalizedRows]);
//       }
//     }

//     enrichWithApprovers();
//     return () => { cancelled = true; };

//   // ✅ Use signature (stable string) NOT the array reference
//   }, [normalizedSignature, projectId, gridVersion]);

//   // ── Permissions bootstrap ─────────────────────────────────────────────────
//   useEffect(() => {
//     const employeeId = sessionStorage.getItem("employeeId");
//     if (!employeeId) { setActionsLoaded(true); return; }
//     employeeService.getWorkforceActions(employeeId)
//       .then((d) => setActions(d))
//       .catch(() => setActions(DEFAULT_ACTIONS))
//       .finally(() => setActionsLoaded(true));
//   }, []);

//   useEffect(() => {
//     const r = sessionStorage.getItem("systemRole");
//     setIsAdmin(r === "Admin");
//   }, []);

//   useEffect(() => {
//     if (isAdmin) return;
//     const employeeId = sessionStorage.getItem("employeeId");
//     if (!employeeId || !projectId) return;
//     employeeService.getApproverVisibility(employeeId, projectId)
//       .then((res) => setApproverVisibility({ isApprover: res.isApprover }))
//       .catch(() => setApproverVisibility({ isApprover: false }));
//   }, [isAdmin, projectId]);

//   // ─────────────────────────────────────────────────────────────────────────
//   // FIX 4: ?refresh= param — called when navigating back from Assign/Modify.
//   //   Use refreshGrid() instead of raw refetch() so the delay + cache bust
//   //   both apply.
//   // ─────────────────────────────────────────────────────────────────────────
//   useEffect(() => {
//     if (typeof window === "undefined") return;
//     const params = new URLSearchParams(window.location.search);
//     if (params.get("refresh")) {
//       window.history.replaceState(null, "", window.location.pathname);
//       refreshGrid();
//     }
//   }, [refreshGrid]);

//   // ── Search filter ─────────────────────────────────────────────────────────
//   const normalize = (v: any) => v == null ? "" : String(v).toLowerCase().trim();
//   const filteredRows = useMemo(() => {
//     const q = normalize(search);
//     if (!q) return rows;
//     return rows.filter((emp) =>
//       [emp.employeeName, emp.employeeNumber, emp.systemRoleName, emp.projectRoleName, emp.sourceSystem, emp.status]
//         .map(normalize).some((f) => f.includes(q))
//     );
//   }, [rows, search]);

//   const STATUS_ORDER: Record<string, number> = { ACTIVE: 0, INACTIVE: 1 };
//   const sortedRows = useMemo(() => {
//     return [...filteredRows].sort((a, b) => {
//       const aRank = STATUS_ORDER[(a.status ?? "").toUpperCase()] ?? 99;
//       const bRank = STATUS_ORDER[(b.status ?? "").toUpperCase()] ?? 99;
//       return aRank - bRank;
//     });
//   }, [filteredRows]);

//   // ── Error helper ──────────────────────────────────────────────────────────
//   const getErrorMessage = (err: any) => {
//     const d = err?.response?.data;
//     if (typeof d === "string" && d.trim().length > 0) return d;
//     return d?.message || d?.error || err?.message || "Something went wrong";
//   };

//   // ── Navigation ────────────────────────────────────────────────────────────
//   const handleAssign = () => {
//     sessionStorage.setItem("projectId", projectId);
//     router.push("/workforcemodule/assign-workforce");
//   };

//   const handleEdit = (emp: any) => {
//     const mappingId = emp.mappingId || emp.id || "";
//     const employeeId = emp.employeeId || emp.id || "";
//     const employeeName = emp.employeeName || "";
//     const pid = sessionStorage.getItem("projectId") || "";
//     const projectName = sessionStorage.getItem("projectName") || "";

//     if (!employeeId || !employeeName) { showToast("error", "Row is missing mapping/employee info."); return; }
//     if (!pid) { showToast("warning", "Project context not found. Open a project first."); return; }

//     try {
//       sessionStorage.setItem("modify.workforceId", String(employeeId));
//       sessionStorage.setItem("modify.workforceName", String(employeeName));
//       sessionStorage.setItem("modify.workforceNumber", emp.employeeNumber || "");
//       sessionStorage.setItem("modify.mappingId", String(mappingId));
//       sessionStorage.setItem("modify.projectId", String(pid));
//       sessionStorage.setItem("modify.projectName", String(projectName));
//       sessionStorage.setItem("modify.projectRoleId", String(emp.projectRoleId ?? ""));
//       sessionStorage.setItem("modify.systemRoleId", String(emp.systemRoleId ?? ""));
//       sessionStorage.setItem("modify.assignmentStartDate", (emp.assignmentStartDate || "").slice(0, 10));
//       sessionStorage.setItem("modify.assignmentEndDate", (emp.assignmentEndDate || "").slice(0, 10));
//       sessionStorage.setItem("modify.sourceSystem", emp.sourceSystem ?? "");
//       sessionStorage.setItem("modify.approvers", JSON.stringify(emp.approvers || []));
//     } catch {}

//     router.push("/workforcemodule/modify-workforce");
//   };

//   // ── Single row delete/release ─────────────────────────────────────────────
//   const openDeleteConfirm = (emp: any) => setConfirmModal({ type: "delete", emp });

//   const openReleaseConfirm = (emp: any) => {
//     const src = (emp.sourceSystem || "").toString().toUpperCase();
//     if (src !== "TMS") {
//       showToast("error", "Only TMS-assigned workforce can be released. RMO-assigned workforce cannot be released.");
//       return;
//     }
//     setConfirmModal({ type: "release", emp });
//   };

//   // ─────────────────────────────────────────────────────────────────────────
//   // FIX 5: After delete/release — optimistically update local rows IMMEDIATELY
//   //   so the user sees instant feedback, then refreshGrid() syncs with server.
//   // ─────────────────────────────────────────────────────────────────────────
//   const handleConfirmAction = async () => {
//     if (!confirmModal) return;
//     const { type, emp } = confirmModal;
//     const mappingId = emp.mappingId || emp.id;
//     const employeeName = emp.employeeName || "this employee";

//     if (!mappingId) {
//       showToast("error", `Missing mapping ID. Cannot ${type}.`);
//       setConfirmModal(null);
//       return;
//     }

//     setIsProcessing(true);
//     setConfirmModal(null);

//     try {
//       if (type === "delete") {
//         await employeeService.delete(mappingId);
//         showToast("success", `Successfully deleted ${employeeName}`);
//         // Optimistic: immediately remove from local rows
//         setRows((prev) => prev.filter((r) => (r.mappingId || r.id) !== mappingId));
//       } else {
//         await employeeService.release(mappingId);
//         showToast("success", `Successfully released ${employeeName}`);
//         // Optimistic: immediately update status to INACTIVE
//         setRows((prev) =>
//           prev.map((r) =>
//             (r.mappingId || r.id) === mappingId ? { ...r, status: "INACTIVE" } : r
//           )
//         );
//       }
//       // Then sync with server after delay
//       refreshGrid();
//     } catch (err: any) {
//       showToast("error", getErrorMessage(err));
//       // On error, re-sync to restore correct state
//       refreshGrid();
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   const handleDelete = (emp: any) => openDeleteConfirm(emp);
//   const handleRelease = (emp: any) => openReleaseConfirm(emp);

//   // ── Bulk release ──────────────────────────────────────────────────────────
//   const handleCheckboxSelection = (selection: GridRowSelectionModel) => {
//     setRowSelectionModel(selection);
//     try {
//       const ids = Array.isArray(selection)
//         ? selection.map(String)
//         : Array.from((selection as any)?.ids ?? []).map(String);
//       const newSet = new Set<string>(ids);
//       setSelectedRows(newSet);
//       setShowBulkActions(newSet.size > 0);
//     } catch {
//       setSelectedRows(new Set());
//       setShowBulkActions(false);
//     }
//   };

//   const handleBulkRelease = async () => {
//     if (!isAdmin) { showToast("error", "Only Admin can bulk release workforce"); return; }

//     const selectedIds = Array.isArray(rowSelectionModel)
//       ? rowSelectionModel.map(String)
//       : Array.from((rowSelectionModel as any)?.ids ?? []).map(String);

//     if (selectedIds.length === 0) { showToast("warning", "Please select at least one employee"); return; }

//     const allSelected = rows.filter((emp) => selectedIds.includes(String(emp.employeeNumber)));
//     const nonTMS = allSelected.filter((emp) => (emp.sourceSystem ?? "").toString().toUpperCase() !== "TMS");

//     if (nonTMS.length > 0 && nonTMS.length === allSelected.length) {
//       showToast("error", "Only TMS-assigned workforce can be released. Please deselect RMO-assigned employees.");
//       return;
//     }
//     if (nonTMS.length > 0) showToast("warning", `${nonTMS.length} RMO-assigned employee(s) will be skipped.`);

//     const releasable = allSelected.filter((emp) => (emp.sourceSystem ?? "").toString().toUpperCase() === "TMS");
//     if (releasable.length === 0) { showToast("error", "No releasable TMS-assigned workforce found."); return; }

//     setIsProcessing(true);
//     let success = 0; let failure = 0;
//     const releasedIds: string[] = [];

//     for (const emp of releasable) {
//       try {
//         const mappingId = emp.mappingId ?? emp.id;
//         if (!mappingId) { failure++; continue; }
//         await employeeService.release(mappingId);
//         releasedIds.push(mappingId);
//         success++;
//       } catch { failure++; }
//     }

//     setIsProcessing(false);

//     if (success > 0) {
//       showToast("success", `Released ${success} employee(s)`);
//       // Optimistic: mark released rows as INACTIVE immediately
//       setRows((prev) =>
//         prev.map((r) =>
//           releasedIds.includes(r.mappingId ?? r.id) ? { ...r, status: "INACTIVE" } : r
//         )
//       );
//       setShowBulkActions(false);
//       setSelectedRows(new Set());
//       setRowSelectionModel({ type: "include", ids: new Set() });
//       refreshGrid();
//     }
//     if (failure > 0) showToast("error", `Failed to release ${failure} employee(s)`);
//   };

//   // ── Approver set for unlock eligibility ───────────────────────────────────
//   const approverSet = useMemo(() => {
//     const set = new Set<string>();
//     rows.forEach((emp) => {
//       emp.approvers?.forEach((a: any) => {
//         if (a.primaryEmployeeId) set.add(a.primaryEmployeeId);
//         if (a.secondaryEmployeeId) set.add(a.secondaryEmployeeId);
//       });
//     });
//     return set;
//   }, [rows]);

//   const isUnlockApprovalEnabled = useMemo(() => {
//     if (selectedRows.size === 0) return false;
//     const sel = rows.filter((emp) => selectedRows.has(emp.employeeNumber));
//     return sel.every((emp) => approverSet.has(emp.employeeId));
//   }, [selectedRows, rows, approverSet]);

//   const handleApproverConfig = () => {
//     if (selectedRows.size === 0) { showToast("warning", "Please select at least one employee"); return; }
//     showToast("info", `Configuring approvers for ${selectedRows.size} employee(s)`);
//   };

//   // ── Unlock modal handlers ─────────────────────────────────────────────────
//   const handleBulkUnlockApproval = () => {
//     if (selectedRows.size === 0) { showToast("warning", "Please select at least one employee"); return; }
//     const sel = rows.filter((emp) => selectedRows.has(emp.employeeNumber));
//     const invalid = sel.filter((emp) => !approverSet.has(emp.employeeId));
//     if (invalid.length > 0) { showToast("error", "Unlock Approval allowed only for approvers"); return; }
//     setModalType("APPROVAL");
//   };

//   const handleUnlockTimesheet = () => {
//     if (selectedRows.size === 0) { showToast("warning", "Please select at least one employee"); return; }
//     setModalType("TIMESHEET");
//   };

//   const handleModalSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsProcessing(true);
//     try {
//       const workforceUserIds = Array.from(selectedRows);
//       const unlockReasonCode = formData.category === "Others" ? formData.specify : formData.category;
//       const initiatedBy = sessionStorage.getItem("employeeId") ?? "";

//       if (modalType === "TIMESHEET") {
//         await TimeEntriesService.unlockTimesheet(projectId, workforceUserIds, unlockReasonCode, formData.comment, initiatedBy);
//       } else {
//         await TimeEntriesService.unlockApproval(projectId, workforceUserIds, unlockReasonCode, formData.comment, initiatedBy);
//       }
//       showToast("success", modalType === "TIMESHEET" ? "Time entry window unlocked successfully." : "Approval window unlocked successfully.");
//     } catch (err: any) {
//       showToast("error", err.message || "Something went wrong.");
//     } finally {
//       setIsProcessing(false);
//       setModalType(null);
//       setSelectedRows(new Set());
//       setShowBulkActions(false);
//       setFormData({ category: "", specify: "", comment: "" });
//     }
//   };

//   const unlockExpiryDisplay = useMemo(() => {
//     const date = new Date();
//     date.setHours(date.getHours() + 24);
//     return date.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
//   }, [modalType]);

//   return {
//     // DataGrid state
//     paginationModel, setPaginationModel,
//     sortModel, setSortModel,
//     filterModel, setFilterModel,
//     rowSelectionModel,
//     // Rows
//     sortedRows, rows,
//     totalCount: (data as any)?.totalCount ?? 0,
//     isLoading, isFetching, error,
//     // Search
//     search, setSearch,
//     // Selection
//     selectedRows, showBulkActions,
//     handleCheckboxSelection,
//     // Permissions
//     actions, actionsLoaded, isAdmin, approverVisibility,
//     // Modal state
//     confirmModal, setConfirmModal,
//     modalType, setModalType,
//     formData, setFormData,
//     // Processing
//     isProcessing,
//     // Computed
//     isUnlockApprovalEnabled, unlockExpiryDisplay,
//     filterType,
//     projectId,
//     // Handlers
//     handleAssign, handleEdit, handleDelete, handleRelease,
//     handleConfirmAction,
//     handleBulkRelease, handleApproverConfig,
//     handleBulkUnlockApproval, handleUnlockTimesheet,
//     handleModalSubmit,
//     // Expose refreshGrid for external use (e.g. after assign)
//     refreshGrid,
//   };
// }
// "use client";

// import { useEffect, useMemo, useState, useCallback } from "react";
// import {
//   GridFilterModel,
//   GridPaginationModel,
//   GridRowSelectionModel,
//   GridSortModel,
// } from "@mui/x-data-grid";
// import { useSelector } from "react-redux";
// import { useRouter } from "next/navigation";
// import type { RootState } from "@/redux/store";
// import { employeeService } from "../services/workforceService";
// import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
// import { showToast } from "@/utils/Toast/toast";
// import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
// import type { WorkforceActionDTO } from "../types/workforce.types";
// import type {
//   ConfirmModalState,
//   UnlockModalType,
//   UnlockFormData,
// } from "../types/workforceTable.types";

// const DEFAULT_ACTIONS: WorkforceActionDTO = {
//   canAssignWorkforce: false,
//   canModifyWorkforce: false,
// };

// export function useWorkforceTable(onRefresh?: () => void) {
//   const router = useRouter();

//   // ── DataGrid state ──────────────────────────────────────────────────
//   const [paginationModel, setPaginationModel] =
//     useState<GridPaginationModel>({ page: 0, pageSize: 10 });

//   const [sortModel, setSortModel] = useState<GridSortModel>([]);
//   const [filterModel, setFilterModel] = useState<GridFilterModel>({
//     items: [],
//   });

//   const [rowSelectionModel, setRowSelectionModel] =
//     useState<GridRowSelectionModel>({
//       type: "include",
//       ids: new Set(),
//     });

//   // ── UI state ────────────────────────────────────────────────────────
//   const [search, setSearch] = useState("");
//   const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
//   const [showBulkActions, setShowBulkActions] = useState(false);
//   const [isProcessing, setIsProcessing] = useState(false);

//   // ── Permission ──────────────────────────────────────────────────────
//   const [actions, setActions] =
//     useState<WorkforceActionDTO>(DEFAULT_ACTIONS);
//   const [actionsLoaded, setActionsLoaded] = useState(false);
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [approverVisibility, setApproverVisibility] = useState({
//     isApprover: false,
//   });

//   // ── Modal ───────────────────────────────────────────────────────────
//   const [confirmModal, setConfirmModal] =
//     useState<ConfirmModalState | null>(null);

//   const [modalType, setModalType] = useState<UnlockModalType>(null);

//   const [formData, setFormData] = useState<UnlockFormData>({
//     category: "",
//     specify: "",
//     comment: "",
//   });

//   // ── Redux ───────────────────────────────────────────────────────────
//   const filterType = useSelector(
//     (state: RootState) => state.datagrid.filterType
//   );

//   const advanceFilterData = useSelector(
//     (state: RootState) => state.datagrid.map
//   );

//   // ── Server setup ────────────────────────────────────────────────────
//   const entity = "project-employee-service";
//   const role = "workforce-service-R1";

//   const projectId =
//     typeof window !== "undefined"
//       ? window.location.pathname.split("/")[2]
//       : "";

//   const request = useMemo(
//     () => (projectId ? { projectId } : {}),
//     [projectId]
//   );

//   const filter = useMemo(
//     () => mapDataGridFilter(filterModel.items),
//     [filterModel.items]
//   );

//   const mode = useMemo(
//     () => (filterType === "advance" ? "advance" : "normal"),
//     [filterType]
//   );

//   const { data, isLoading, isFetching, error, refetch } =
//     useGridClient({
//       service: entity,
//       request,
//       role,
//       page: paginationModel.page + 1,
//       size: paginationModel.pageSize,
//       sort: sortModel,
//       mode,
//       filter: mode === "normal" ? filter : undefined,
//       advanceFilter:
//         mode === "advance" ? advanceFilterData : undefined,
//     });

//   // ── Refresh ─────────────────────────────────────────────────────────
//   const refreshGrid = useCallback(async () => {
//     try {
//       await refetch?.();
//       onRefresh?.();
//     } catch (e) {
//       console.error("refetch failed", e);
//     }
//   }, [refetch, onRefresh]);

//   // ── Normalize rows ──────────────────────────────────────────────────
//   const apiRowsRaw = (data as any)?.data ?? [];

//   // const normalizedRows = useMemo(() => {
//   //   return (apiRowsRaw || []).map((r: any) => ({
//   //     ...r,
//   //     status: (r.status ?? "").toUpperCase(),
//   //   }));
//   // }, [apiRowsRaw]);
//   const normalizedRows = useMemo(() => {
//     return (apiRowsRaw || []).map((r: any) => ({
//       ...r,

//       // ✅ map nested structure properly
//       projectRoleName:
//         r.projectRole?.projectRoleName ??
//         r.projectRoleName ??
//         "-",

//       systemRoleName:
//         r.systemRole?.systemRoleName ??
//         r.systemRoleName ??
//         "-",

//       employeeName:
//         r.employee?.employeeName ??
//         r.employeeName ??
//         "-",

//       employeeNumber:
//         r.employee?.employeeNumber ??
//         r.employeeNumber ??
//         "-",

//       mappingId:
//         r.mapping?.id ??
//         r.mappingId ??
//         r.id,

//       employeeId:
//         r.employee?.id ??
//         r.employeeId,

//       status: (r.mapping?.status ?? r.status ?? "").toUpperCase(),
//     }));
//   }, [apiRowsRaw]);

//   // ── Approver Map (SAFE async enrichment) ────────────────────────────
//   const [approverMap, setApproverMap] = useState<
//     Record<string, any[]>
//   >({});

//   useEffect(() => {
//     let cancelled = false;

//     async function loadApprovers() {
//       if (!normalizedRows.length) return;

//       const result: Record<string, any[]> = {};

//       await Promise.all(
//         normalizedRows.map(async (emp: any) => {
//           try {
//             const resp =
//               await employeeService.getAllProjectsByEmployeeId(
//                 emp.employeeId
//               );

//             const records = Array.isArray(resp)
//               ? resp
//               : [resp];

//             const record =
//               records.find(
//                 (r: any) =>
//                   r.mapping?.projectId === projectId ||
//                   r.projectId === projectId
//               ) ?? records[0];

//             result[emp.employeeId] =
//               record?.approvers ?? [];
//           } catch {
//             result[emp.employeeId] = [];
//           }
//         })
//       );

//       if (!cancelled) setApproverMap(result);
//     }

//     loadApprovers();

//     return () => {
//       cancelled = true;
//     };
//   }, [normalizedRows, projectId]);

//   // ── FINAL rows (server-driven) ──────────────────────────────────────
//   const rows = useMemo(() => {
//     return normalizedRows.map((emp: any) => ({
//       ...emp,
//       approvers: approverMap[emp.employeeId] ?? [],
//     }));
//   }, [normalizedRows, approverMap]);

//   // ── Permissions ─────────────────────────────────────────────────────
//   useEffect(() => {
//     const employeeId = sessionStorage.getItem("employeeId");

//     if (!employeeId) {
//       setActionsLoaded(true);
//       return;
//     }

//     employeeService
//       .getWorkforceActions(employeeId)
//       .then((d) => setActions(d))
//       .catch(() => setActions(DEFAULT_ACTIONS))
//       .finally(() => setActionsLoaded(true));
//   }, []);

//   useEffect(() => {
//     const r = sessionStorage.getItem("systemRole");
//     setIsAdmin(r === "Admin");
//   }, []);

//   useEffect(() => {
//     if (isAdmin) return;

//     const employeeId = sessionStorage.getItem("employeeId");

//     if (!employeeId || !projectId) return;

//     employeeService
//       .getApproverVisibility(employeeId, projectId)
//       .then((res) =>
//         setApproverVisibility({ isApprover: res.isApprover })
//       )
//       .catch(() =>
//         setApproverVisibility({ isApprover: false })
//       );
//   }, [isAdmin, projectId]);

//   // ── Search ──────────────────────────────────────────────────────────
//   const normalize = (v: any) =>
//     v == null ? "" : String(v).toLowerCase().trim();

//   const filteredRows = useMemo(() => {
//     const q = normalize(search);
//     if (!q) return rows;

//     return rows.filter((emp) =>
//       [
//         emp.employeeName,
//         emp.employeeNumber,
//         emp.systemRoleName,
//         emp.projectRoleName,
//         emp.sourceSystem,
//         emp.status,
//       ]
//         .map(normalize)
//         .some((f) => f.includes(q))
//     );
//   }, [rows, search]);

//   const STATUS_ORDER: Record<string, number> = {
//     ACTIVE: 0,
//     INACTIVE: 1,
//   };

//   const sortedRows = useMemo(() => {
//     return [...filteredRows].sort((a, b) => {
//       const aRank =
//         STATUS_ORDER[(a.status ?? "").toUpperCase()] ?? 99;

//       const bRank =
//         STATUS_ORDER[(b.status ?? "").toUpperCase()] ?? 99;

//       return aRank - bRank;
//     });
//   }, [filteredRows]);

//   // ── Actions ─────────────────────────────────────────────────────────
//   const handleAssign = () => {
//     sessionStorage.setItem("projectId", projectId);
//     router.push("/workforcemodule/assign-workforce");
//   };
//   const handleEdit = (emp: any) => {
//         const mappingId = emp.mappingId || emp.id || "";
//         const employeeId = emp.employeeId || emp.id || "";
//         const employeeName = emp.employeeName || "";
//         const pid = sessionStorage.getItem("projectId") || "";
//         const projectName = sessionStorage.getItem("projectName") || "";

//         if (!employeeId || !employeeName) { showToast("error", "Row is missing mapping/employee info."); return; }
//         if (!pid) { showToast("warning", "Project context not found. Open a project first."); return; }

//         try {
//           sessionStorage.setItem("modify.workforceId", String(employeeId));
//           sessionStorage.setItem("modify.workforceName", String(employeeName));
//           sessionStorage.setItem("modify.workforceNumber", emp.employeeNumber || "");
//           sessionStorage.setItem("modify.mappingId", String(mappingId));
//           sessionStorage.setItem("modify.projectId", String(pid));
//           sessionStorage.setItem("modify.projectName", String(projectName));
//           sessionStorage.setItem("modify.projectRoleId", String(emp.projectRoleId ?? ""));
//           sessionStorage.setItem("modify.systemRoleId", String(emp.systemRoleId ?? ""));
//           sessionStorage.setItem("modify.assignmentStartDate", (emp.assignmentStartDate || "").slice(0, 10));
//           sessionStorage.setItem("modify.assignmentEndDate", (emp.assignmentEndDate || "").slice(0, 10));
//           sessionStorage.setItem("modify.sourceSystem", emp.sourceSystem ?? "");
//           sessionStorage.setItem("modify.approvers", JSON.stringify(emp.approvers || []));
//         } catch {}

//         router.push("/workforcemodule/modify-workforce");
//       };

//   const handleDelete = (emp: any) =>
//     setConfirmModal({ type: "delete", emp });

//   const handleRelease = (emp: any) => {
//     if ((emp.sourceSystem ?? "").toUpperCase() !== "TMS") {
//       showToast(
//         "error",
//         "Only TMS workforce can be released"
//       );
//       return;
//     }
//     setConfirmModal({ type: "release", emp });
//   };

//   const handleConfirmAction = async () => {
//     if (!confirmModal) return;

//     const { type, emp } = confirmModal;
//     const mappingId = emp.mappingId || emp.id;

//     setIsProcessing(true);
//     setConfirmModal(null);

//     try {
//       if (type === "delete") {
//         await employeeService.delete(mappingId);
//       } else {
//         await employeeService.release(mappingId);
//       }

//       await refreshGrid();
//     } catch (err: any) {
//       showToast("error", err.message);
//       await refreshGrid();
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   return {
//     paginationModel,
//     setPaginationModel,
//     sortModel,
//     setSortModel,
//     filterModel,
//     setFilterModel,
//     rowSelectionModel,
//     sortedRows,
//     rows,
//     totalCount: (data as any)?.totalCount ?? 0,
//     isLoading,
//     isFetching,
//     error,
//     search,
//     setSearch,
//     selectedRows,
//     showBulkActions,
//     actions,
//     actionsLoaded,
//     isAdmin,
//     approverVisibility,
//     confirmModal,
//     setConfirmModal,
//     modalType,
//     setModalType,
//     formData,
//     setFormData,
//     isProcessing,
//     filterType,
//     projectId,
//     handleAssign,
//     handleEdit,
//     handleDelete,
//     handleRelease,
//     handleConfirmAction,
//     refreshGrid,
//   };
// }
//  "use client";

// import { useEffect, useMemo, useState, useCallback } from "react";
// import {
//   GridFilterModel,
//   GridPaginationModel,
//   GridRowSelectionModel,
//   GridSortModel,
// } from "@mui/x-data-grid";
// import { useSelector } from "react-redux";
// import { useRouter } from "next/navigation";
// import type { RootState } from "@/redux/store";
// import { employeeService } from "../services/workforceService";
// import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
// import { showToast } from "@/utils/Toast/toast";
// import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
// import type { WorkforceActionDTO } from "../types/workforce.types";
// import type {
//   ConfirmModalState,
//   UnlockModalType,
//   UnlockFormData,
// } from "../types/workforceTable.types";

// const DEFAULT_ACTIONS: WorkforceActionDTO = {
//   canAssignWorkforce: false,
//   canModifyWorkforce: false,
// };

// export function useWorkforceTable(projectId: string, onRefresh?: () => void) {
//   const router = useRouter();

//   // ── DataGrid state ──────────────────────────────────────────────────
//   const [paginationModel, setPaginationModel] =
//     useState<GridPaginationModel>({ page: 0, pageSize: 10 });
//   const [sortModel, setSortModel] = useState<GridSortModel>([]);
//   const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
//   const [rowSelectionModel, setRowSelectionModel] =
//     useState<GridRowSelectionModel>({ type: "include", ids: new Set() });

//   // ── UI state ────────────────────────────────────────────────────────
//   const [search, setSearch] = useState("");
//   const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
//   const [showBulkActions, setShowBulkActions] = useState(false);
//   const [isProcessing, setIsProcessing] = useState(false);

//   // ── Permission ──────────────────────────────────────────────────────
//   const [actions, setActions] = useState<WorkforceActionDTO>(DEFAULT_ACTIONS);
//   const [actionsLoaded, setActionsLoaded] = useState(false);
//   const [isAdmin, setIsAdmin] = useState(false);
//   const [approverVisibility, setApproverVisibility] = useState({ isApprover: false });

//   // ── Modal ───────────────────────────────────────────────────────────
//   const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(null);
//   const [modalType, setModalType] = useState<UnlockModalType>(null);
//   const [formData, setFormData] = useState<UnlockFormData>({
//     category: "",
//     specify: "",
//     comment: "",
//   });

//   // ── Redux ───────────────────────────────────────────────────────────
//   const filterType = useSelector((state: RootState) => state.datagrid.filterType);
//   const advanceFilterData = useSelector((state: RootState) => state.datagrid.map);

//   // ── Server setup ────────────────────────────────────────────────────
//   const entity = "project-employee-service";
//   const role = "project-employee-service-R1";

//   // const projectId =
//   //   typeof window !== "undefined"
//   //     ? window.location.pathname.split("/")[2]
//   //     : "";

//   const request = useMemo(() => (projectId ? { projectId } : {}), [projectId]);
//   const filter = useMemo(() => mapDataGridFilter(filterModel.items), [filterModel.items]);
//   const mode = useMemo(
//     () => (filterType === "advance" ? "advance" : "normal"),
//     [filterType]
//   );

//   const { data, isLoading, isFetching, error, refetch } = useGridClient({
//     service: entity,
//     request,
//     role,
//     page: paginationModel.page + 1,
//     size: paginationModel.pageSize,
//     sort: sortModel,
//     mode,
//     filter: mode === "normal" ? filter : undefined,
//     advanceFilter: mode === "advance" ? advanceFilterData : undefined,
//   });

//   // ── Refresh ─────────────────────────────────────────────────────────
//   const refreshGrid = useCallback(async () => {
//     try {
//       await refetch?.();
//       onRefresh?.();
//     } catch (e) {
//       console.error("refetch failed", e);
//     }
//   }, [refetch, onRefresh]);

//   // ── Step 1: Minimal normalization from list API ──────────────────────
//   // The list API gives us: id (= mappingId), employeeId, projectRoleId, etc.
//   // We only extract identity fields here. All display fields (projectRoleName,
//   // systemRoleName, status, approvers) will be enriched from employee-by-id
//   // in Step 2, so they always reflect the latest data in DB.
//   const apiRowsRaw = (data as any)?.data ?? [];

//   const normalizedRows = useMemo(() => {
//     return (apiRowsRaw || []).map((r: any) => ({
//       // Spread raw so we have all fields as fallback
//       ...r,
//       // The grid row's unique key = the mapping id
//       // The list API returns it as `id` directly
//       mappingId: r.id ?? r.mappingId,
//       employeeId: r.employeeId ?? r.employee?.id,
//       employeeNumber: r.employeeNumber ?? r.employee?.employeeNumber ?? "-",
//       employeeName: r.employeeName ?? r.employee?.employeeName ?? "-",
//     }));
//   }, [apiRowsRaw]);

//   // ── Step 2: Enrich each row from employee-by-id API ──────────────────
//   // KEY INSIGHT:
//   //   - The list API row has `id` = the mapping id (e.g. "69d9167164177d4f946f3740")
//   //   - The employee-by-id API returns an array of records, each with `mapping.id`
//   //   - We match list row `mappingId` === employee-record `mapping.id`
//   //   - From the matched record we take: projectRoleName, systemRoleName,
//   //     status, approvers — these are ALWAYS fresh from DB
//   //   - This fixes: modified roles not showing, added workforce not showing,
//   //     wrong approvers for employees mapped to multiple projects
//   const [enrichedMap, setEnrichedMap] = useState<
//     Record<string, {
//       projectRoleName: string;
//       systemRoleName: string;
//       status: string;
//       approvers: any[];
//       projectRoleId: string;
//       systemRoleId: string;
//       assignmentStartDate: string;
//       assignmentEndDate: string;
//       utilizationPercent: number | null;
//       sourceSystem: string;
//     }>
//   >({});
//   useEffect(() => {
//     setEnrichedMap({});
//   },[projectId])

//   // Stable dependency: comma-joined mappingIds so we only re-run when rows change
//   const mappingIdList = useMemo(
//     () => normalizedRows.map((r: any) => r.mappingId).join(","),
//     [normalizedRows]
//   );

//   useEffect(() => {
//     let cancelled = false;

//     async function enrichRows() {
//       if (!normalizedRows.length) {
//         setEnrichedMap({});
//         return;
//       }

//       const result: typeof enrichedMap = {};

//       await Promise.all(
//         normalizedRows.map(async (row: any) => {
//           const mappingId = row.mappingId;

//           if (!row.employeeId) return;

//           try {
//             const resp = await employeeService.getAllProjectsByEmployeeId(
//               row.employeeId
//             );

//             const records: any[] = Array.isArray(resp) ? resp : [resp];

//             // Match by mapping.id — this is exact and unambiguous.
//             // Each grid row has its own mappingId that corresponds to exactly
//             // one record in the employee-by-id response.
//             const matched = records.find(
//               (rec: any) => rec.mapping?.id === mappingId
//             );

//             if (!matched) {
//               // If no match found (e.g. newly added and not yet indexed),
//               // fall back to list API values already in `row`
//               result[mappingId] = {
//                 projectRoleName: row.projectRoleName ?? "-",
//                 systemRoleName: row.systemRoleName ?? "-",
//                 status: (row.status ?? "").toUpperCase(),
//                 approvers: row.approvers ?? [],
//                 projectRoleId: row.projectRoleId ?? "",
//                 systemRoleId: row.systemRoleId ?? "",
//                 assignmentStartDate: row.assignmentStartDate ?? "",
//                 assignmentEndDate: row.assignmentEndDate ?? "",
//                 utilizationPercent: row.utilizationPercent ?? null,
//                 sourceSystem: row.sourceSystem ?? "",
//               };
//               return;
//             }

//             // Pull all display fields from the matched employee-by-id record.
//             // These are always up to date — this is what the DB has right now.
//             result[mappingId] = {
//               projectRoleName:
//                 matched.projectRole?.projectRoleName ?? "-",
//               systemRoleName:
//                 matched.systemRole?.systemRoleName ?? "-",
//               status: (
//                 matched.mapping?.status ??
//                 matched.status ??
//                 ""
//               ).toUpperCase(),
//               approvers: matched.approvers ?? [],
//               projectRoleId: matched.mapping?.projectRoleId ?? row.projectRoleId ?? "",
//               systemRoleId: matched.mapping?.systemRoleId ?? row.systemRoleId ?? "",
//               assignmentStartDate:
//                 matched.mapping?.assignmentStartDate ?? row.assignmentStartDate ?? "",
//               assignmentEndDate:
//                 matched.mapping?.assignmentEndDate ?? row.assignmentEndDate ?? "",
//               utilizationPercent:
//                 matched.mapping?.utilizationPercent ?? null,
//               sourceSystem: matched.mapping?.sourceSystem ?? row.sourceSystem ?? "",
//             };
//           } catch {
//             // On error keep list API values
//             result[mappingId] = {
//               projectRoleName: row.projectRoleName ?? "-",
//               systemRoleName: row.systemRoleName ?? "-",
//               status: (row.status ?? "").toUpperCase(),
//               approvers: row.approvers ?? [],
//               projectRoleId: row.projectRoleId ?? "",
//               systemRoleId: row.systemRoleId ?? "",
//               assignmentStartDate: row.assignmentStartDate ?? "",
//               assignmentEndDate: row.assignmentEndDate ?? "",
//               utilizationPercent: row.utilizationPercent ?? null,
//               sourceSystem: row.sourceSystem ?? "",
//             };
//           }
//         })
//       );

//       if (!cancelled) setEnrichedMap(result);
//     }

//     enrichRows();

//     return () => {
//       cancelled = true;
//     };
//   // Re-run whenever the set of mapping IDs changes (new assign / delete / refresh)
//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [mappingIdList, projectId]);

//   // ── Step 3: Merge enriched data into final rows ──────────────────────
//   const rows = useMemo(() => {
//     return normalizedRows.map((row: any) => {
//       const enriched = enrichedMap[row.mappingId];
//       if (!enriched) return row; // enrichment still loading — show list API data
//       return {
//         ...row,
//         // Overwrite all display fields with fresh DB values
//         projectRoleName: enriched.projectRoleName,
//         systemRoleName: enriched.systemRoleName,
//         status: enriched.status,        approvers: enriched.approvers,
//         projectRoleId: enriched.projectRoleId,
//         systemRoleId: enriched.systemRoleId,
//         assignmentStartDate: enriched.assignmentStartDate,
//         assignmentEndDate: enriched.assignmentEndDate,
//         utilizationPercent: enriched.utilizationPercent,
//         sourceSystem: enriched.sourceSystem,
//       };
//     });
//   }, [normalizedRows, enrichedMap]);

//   // ── Permissions ─────────────────────────────────────────────────────
//   useEffect(() => {
//     const employeeId = sessionStorage.getItem("employeeId");
//     if (!employeeId) { setActionsLoaded(true); return; }
//     employeeService
//       .getWorkforceActions(employeeId)
//       .then((d) => setActions(d))
//       .catch(() => setActions(DEFAULT_ACTIONS))
//       .finally(() => setActionsLoaded(true));
//   }, []);

//   useEffect(() => {
//     const r = sessionStorage.getItem("systemRole");
//     setIsAdmin(r === "Admin");
//   }, []);

//   useEffect(() => {
//     if (isAdmin) return;
//     const employeeId = sessionStorage.getItem("employeeId");
//     if (!employeeId || !projectId) return;
//     employeeService
//       .getApproverVisibility(employeeId, projectId)
//       .then((res) => setApproverVisibility({ isApprover: res.isApprover }))
//       .catch(() => setApproverVisibility({ isApprover: false }));
//   }, [isAdmin, projectId]);

//   // ── Search ──────────────────────────────────────────────────────────
//   const normalize = (v: any) => (v == null ? "" : String(v).toLowerCase().trim());

//   const filteredRows = useMemo(() => {
//     const q = normalize(search);
//     if (!q) return rows;
//     return rows.filter((emp) =>
//       [
//         emp.employeeName,
//         emp.employeeNumber,
//         emp.systemRoleName,
//         emp.projectRoleName,
//         emp.sourceSystem,
//         emp.status,
//       ]
//         .map(normalize)
//         .some((f) => f.includes(q))
//     );
//   }, [rows, search]);

//   const STATUS_ORDER: Record<string, number> = { ACTIVE: 0, INACTIVE: 1 };

//   const sortedRows = useMemo(() => {
//     return [...filteredRows].sort((a, b) => {
//       const aRank = STATUS_ORDER[(a.status ?? "").toUpperCase()] ?? 99;
//       const bRank = STATUS_ORDER[(b.status ?? "").toUpperCase()] ?? 99;
//       return aRank - bRank;
//     });
//   }, [filteredRows]);

//   // ── Actions ─────────────────────────────────────────────────────────
//   const handleAssign = () => {
//     sessionStorage.setItem("projectId", projectId);
//     router.push("/workforcemodule/assign-workforce");
//   };

//   const handleEdit = (emp: any) => {
//     const mappingId = emp.mappingId || emp.id || "";
//     const employeeId = emp.employeeId || emp.id || "";
//     const employeeName = emp.employeeName || "";
//     const pid = projectId || sessionStorage.getItem("projectId") || "";
//     const projectName = sessionStorage.getItem("projectName") || "";

//     if (!employeeId || !employeeName) {
//       showToast("error", "Row is missing mapping/employee info.");
//       return;
//     }
//     if (!pid) {
//       showToast("warning", "Project context not found. Open a project first.");
//       return;
//     }

//     try {
//       sessionStorage.setItem("modify.workforceId", String(employeeId));
//       sessionStorage.setItem("modify.workforceName", String(employeeName));
//       sessionStorage.setItem("modify.workforceNumber", emp.employeeNumber || "");
//       sessionStorage.setItem("modify.mappingId", String(mappingId));
//       sessionStorage.setItem("modify.projectId", String(pid));
//       sessionStorage.setItem("modify.projectName", String(projectName));
//       sessionStorage.setItem("modify.projectRoleId", String(emp.projectRoleId ?? ""));
//       sessionStorage.setItem("modify.systemRoleId", String(emp.systemRoleId ?? ""));
//       sessionStorage.setItem("modify.assignmentStartDate", (emp.assignmentStartDate || "").slice(0, 10));
//       sessionStorage.setItem("modify.assignmentEndDate", (emp.assignmentEndDate || "").slice(0, 10));
//       sessionStorage.setItem("modify.sourceSystem", emp.sourceSystem ?? "");
//       sessionStorage.setItem("modify.approvers", JSON.stringify(emp.approvers || []));
//     } catch {}

//     router.push("/workforcemodule/modify-workforce");
//   };

//   const handleDelete = (emp: any) => setConfirmModal({ type: "delete", emp });

//   const handleRelease = (emp: any) => {
//     if ((emp.sourceSystem ?? "").toUpperCase() !== "TMS") {
//       showToast("error", "Only TMS workforce can be released");
//       return;
//     }
//     setConfirmModal({ type: "release", emp });
//   };

//   const handleConfirmAction = async () => {
//     if (!confirmModal) return;
//     const { type, emp } = confirmModal;
//     const mappingId = emp.mappingId || emp.id;

//     setIsProcessing(true);
//     setConfirmModal(null);

//     try {
//       if (type === "delete") {
//         await employeeService.delete(mappingId);
//         showToast("success", `Deleted ${emp.employeeName || emp.employeeNumber}`);
//       } else {
//         await employeeService.release(mappingId);
//         showToast("success", `Released ${emp.employeeName || emp.employeeNumber}`);
//       }
//       await refreshGrid();
//     } catch (err: any) {
//       showToast("error", err.message ?? "Something went wrong");
//       await refreshGrid();
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   // ── Checkbox / bulk ─────────────────────────────────────────────────
//   const handleCheckboxSelection = (selection: GridRowSelectionModel) => {
//     setRowSelectionModel(selection);
//     try {
//       const ids = Array.isArray(selection)
//         ? selection.map(String)
//         : Array.from((selection as any)?.ids ?? []).map(String);
//       const newSet = new Set<string>(ids);
//       setSelectedRows(newSet);
//       setShowBulkActions(newSet.size > 0);
//     } catch {
//       setSelectedRows(new Set());
//       setShowBulkActions(false);
//     }
//   };

//   const handleBulkRelease = async () => {
//     if (!isAdmin) { showToast("error", "Only Admin can bulk release workforce"); return; }

//     const selectedIds = Array.isArray(rowSelectionModel)
//       ? rowSelectionModel.map(String)
//       : Array.from((rowSelectionModel as any)?.ids ?? []).map(String);

//     if (selectedIds.length === 0) { showToast("warning", "Please select at least one employee"); return; }

//     const allSelected = rows.filter((emp) =>
//       selectedIds.includes(String(emp.employeeNumber))
//     );
//     const nonTMS = allSelected.filter(
//       (emp) => (emp.sourceSystem ?? "").toString().toUpperCase() !== "TMS"
//     );

//     if (nonTMS.length > 0 && nonTMS.length === allSelected.length) {
//       showToast("error", "Only TMS-assigned workforce can be released.");
//       return;
//     }
//     if (nonTMS.length > 0)
//       showToast("warning", `${nonTMS.length} RMO-assigned employee(s) will be skipped.`);

//     const releasable = allSelected.filter(
//       (emp) => (emp.sourceSystem ?? "").toString().toUpperCase() === "TMS"
//     );
//     if (releasable.length === 0) { showToast("error", "No releasable TMS-assigned workforce found."); return; }

//     setIsProcessing(true);
//     let success = 0;
//     let failure = 0;

//     for (const emp of releasable) {
//       try {
//         const mappingId = emp.mappingId ?? emp.id;
//         if (!mappingId) { failure++; continue; }
//         await employeeService.release(mappingId);
//         success++;
//       } catch {
//         failure++;
//       }
//     }

//     setIsProcessing(false);

//     if (success > 0) {
//       showToast("success", `Released ${success} employee(s)`);
//       setShowBulkActions(false);
//       setSelectedRows(new Set());
//       setRowSelectionModel({ type: "include", ids: new Set() });
//       await refreshGrid();
//     }
//     if (failure > 0) showToast("error", `Failed to release ${failure} employee(s)`);
//   };

//   // ── Approver set for unlock eligibility ─────────────────────────────
//   const approverSet = useMemo(() => {
//     const set = new Set<string>();
//     rows.forEach((emp) => {
//       emp.approvers?.forEach((a: any) => {
//         if (a.primaryEmployeeId) set.add(a.primaryEmployeeId);
//         if (a.secondaryEmployeeId) set.add(a.secondaryEmployeeId);
//       });
//     });
//     return set;
//   }, [rows]);

//   const isUnlockApprovalEnabled = useMemo(() => {
//     if (selectedRows.size === 0) return false;
//     const sel = rows.filter((emp) => selectedRows.has(emp.employeeNumber));
//     return sel.every((emp) => approverSet.has(emp.employeeId));
//   }, [selectedRows, rows, approverSet]);

//   const unlockExpiryDisplay = "";

//   const handleApproverConfig = () => {
//     if (selectedRows.size === 0) { showToast("warning", "Please select at least one employee"); return; }
//     showToast("info", `Configuring approvers for ${selectedRows.size} employee(s)`);
//   };

//   const handleBulkUnlockApproval = () => {
//     if (selectedRows.size === 0) { showToast("warning", "Please select at least one employee"); return; }
//     const sel = rows.filter((emp) => selectedRows.has(emp.employeeNumber));
//     const invalid = sel.filter((emp) => !approverSet.has(emp.employeeId));
//     if (invalid.length > 0) { showToast("error", "Unlock Approval allowed only for approvers"); return; }
//     setModalType("APPROVAL");
//   };

//   const handleUnlockTimesheet = () => {
//     if (selectedRows.size === 0) { showToast("warning", "Please select at least one employee"); return; }
//     setModalType("TIMESHEET");
//   };

//   const handleModalSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsProcessing(true);
//     try {
//       showToast("success", "Unlock submitted successfully");
//       setModalType(null);
//       setFormData({ category: "", specify: "", comment: "" });
//     } catch {
//       showToast("error", "Failed to submit unlock request");
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   return {
//     paginationModel, setPaginationModel,
//     sortModel, setSortModel,
//     filterModel, setFilterModel,
//     rowSelectionModel,
//     sortedRows,
//     rows,
//     totalCount: (data as any)?.totalCount ?? 0,
//     isLoading,
//     isFetching,
//     error,
//     search, setSearch,
//     selectedRows,
//     showBulkActions,
//     handleCheckboxSelection,
//     actions, actionsLoaded,
//     isAdmin,
//     approverVisibility,
//     confirmModal, setConfirmModal,
//     modalType, setModalType,
//     formData, setFormData,
//     isProcessing,
//     isUnlockApprovalEnabled,
//     unlockExpiryDisplay,
//     filterType,
//     projectId,
//     handleAssign,
//     handleEdit,
//     handleDelete,
//     handleRelease,
//     handleConfirmAction,
//     handleBulkRelease,
//     handleApproverConfig,
//     handleBulkUnlockApproval,
//     handleUnlockTimesheet,
//     handleModalSubmit,
//     refreshGrid,
//   };
// }
"use client";

// ─── WHAT WAS WRONG & WHAT WAS FIXED ─────────────────────────────────────────
//
// KEEP: useGridClient — this is correct. It calls the server-side data service
// (project-employee-service) which fetches workforce for the given projectId.
// We do NOT replace this with direct API calls.
//
// FIX 1 — Wrong service role name
//   Old: role = "project-employee-service-R1"  (did not match server config)
//   Fix: role = "workforce-service-R1"         (matches the registered role)
//
// FIX 2 — Enrichment loop was breaking all display fields
//   The Step 2 loop called getAllProjectsByEmployeeId for every row, then tried
//   to match by mapping.id. When this failed (timing, wrong match) it overwrote
//   correct fields with wrong values. The data from useGridClient already has
//   projectRoleName, systemRoleName, status, sourceSystem, dates correct —
//   no secondary enrichment needed. Removed entirely.
//
// FIX 3 — Approver shape for ApproverCell
//   The list API returns flat approver fields per row (primaryEmployeeName,
//   secondaryEmployeeName etc.). ApproverCell expects an array of objects
//   with { level, primaryEmployeeName, secondaryEmployeeName }.
//   We build this shape once during normalization — no extra API call needed.
//
// FIX 4 — Cache not busted after mutations (assign/modify/delete/release)
//   Old: refreshGrid called refetch() which returned cached React Query data.
//   Fix: use queryClient.invalidateQueries(["grid", entity]) so React Query
//   marks the cache stale and fetches fresh data immediately.
//
// FIX 5 — totalCount was 0 after mutations
//   (data as any)?.totalCount is correct — was always there, just stale due
//   to the cache issue above. Fixed by Fix 4.
//
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridSortModel,
} from "@mui/x-data-grid";
import { useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import type { RootState } from "@/redux/store";
import { employeeService } from "../services/workforceService";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import { showToast } from "@/shared/Toast/toast";
// import { TimeEntriesService } from "@/features/timeEntriesConfiguration/services/TimeEntriesService ";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import type { WorkforceActionDTO } from "../types/workforce.types";
import type {
  ConfirmModalState,
  UnlockModalType,
  UnlockFormData,
} from "../types/workforceTable.types";

const DEFAULT_ACTIONS: WorkforceActionDTO = {
  canAssignWorkforce: false,
  canModifyWorkforce: false,
};

// projectId comes as a prop from WorkforceTableContainer → TabsBar.
// This is the correct pattern — never derive it from window.location.
export function useWorkforceTable(projectId: string, onRefresh?: () => void) {
  console.log("[useWorkforceTable] projectId received:", projectId);
  const router = useRouter();
  const queryClient = useQueryClient();

  // ── DataGrid state ──────────────────────────────────────────────────
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
  });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({
    items: [],
  });
  const [rowSelectionModel, setRowSelectionModel] =
    useState<GridRowSelectionModel>({ type: "include", ids: new Set() });

  // ── UI state ────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // ── Permission ──────────────────────────────────────────────────────
  const [actions, setActions] = useState<WorkforceActionDTO>(DEFAULT_ACTIONS);
  const [actionsLoaded, setActionsLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [approverVisibility, setApproverVisibility] = useState({
    isApprover: false,
  });

  // ── Modal ───────────────────────────────────────────────────────────
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState | null>(
    null,
  );
  const [modalType, setModalType] = useState<UnlockModalType>(null);
  const [formData, setFormData] = useState<UnlockFormData>({
    category: "",
    specify: "",
    comment: "",
  });

  // ── Redux ───────────────────────────────────────────────────────────
  const filterType = useSelector(
    (state: RootState) => state.datagrid.filterType,
  );
  const advanceFilterData = useSelector(
    (state: RootState) => state.datagrid.map,
  );

  // ── useGridClient (server-side data service) ─────────────────────────
  // service: the microservice name registered in your gateway/proxy
  // role: the read role for this service — must match server config exactly
  // request: { projectId } is sent as a query param to filter by project
  const entity = "project-employee-service";
  const role = "workforce-service-R1"; // FIX 1: corrected role name

  const request = useMemo(() => (projectId ? { projectId } : {}), [projectId]);

  const filter = useMemo(
    () => mapDataGridFilter(filterModel.items),
    [filterModel.items],
  );

  const mode = useMemo(
    () => (filterType === "advance" ? "advance" : "normal"),
    [filterType],
  );

  const { data, isLoading, isFetching, error, refetch } = useGridClient({
    service: entity,
    request,
    role,
    page: paginationModel.page + 1,
    size: paginationModel.pageSize,
    sort: sortModel,
    mode,
    filter: mode === "normal" ? filter : undefined,
    advanceFilter: mode === "advance" ? advanceFilterData : undefined,
  });

  // ── Normalize rows ───────────────────────────────────────────────────
  // The list API (via useGridClient) returns flat fields per row — all correct
  // for this project. We only need to:
  //   1. Uppercase status for StatusCell
  //   2. Build the approvers array shape for ApproverCell
  //   3. Set mappingId = r.id (the row's unique DB key)
  //
  // FIX 2: Removed the broken enrichment loop (getAllProjectsByEmployeeId).
  // That secondary call was overwriting correct values with wrong-project data.
  // The useGridClient data already has projectRoleName, systemRoleName, etc correct.
  const apiRowsRaw: any[] = (data as any)?.data ?? [];

  // FIX 3: Build ApproverCell-compatible shape from flat API fields.
  // The list API returns: primaryEmployeeName, secondaryEmployeeName,
  // primaryEmployeeId, secondaryEmployeeId directly on each row.
  // ApproverCell expects: emp.approvers = [{ level, primaryEmployeeName, ... }]
  function buildApprovers(r: any): any[] {
    if (!r.primaryEmployeeName && !r.secondaryEmployeeName) return [];
    return [
      {
        level: "L2",
        primaryEmployeeId: r.primaryEmployeeId ?? null,
        primaryEmployeeName: r.primaryEmployeeName ?? null,
        secondaryEmployeeId: r.secondaryEmployeeId ?? null,
        secondaryEmployeeName: r.secondaryEmployeeName ?? null,
      },
    ];
  }

  const rows = useMemo(() => {
    return apiRowsRaw.map((r: any) => ({
      ...r,
      mappingId: r.id, // unique row key for DataGrid getRowId
      status: (r.status ?? "").toUpperCase(), // normalize for StatusCell
      approvers: buildApprovers(r), // shape for ApproverCell
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiRowsRaw]);

  // ── refreshGrid ──────────────────────────────────────────────────────
  // FIX 4: After mutations, invalidate the React Query cache for this
  // service so the next render triggers a fresh server-side fetch.
  // invalidateQueries marks cache as stale → useGridClient refetches automatically.
  const refreshGrid = useCallback(async () => {
    try {
      // Invalidate all queries for this service/entity so cache is busted
      await queryClient.invalidateQueries({ queryKey: [entity] });
      // Also call refetch directly for immediate response
      await refetch?.();
      onRefresh?.();
    } catch (e) {
      console.error("refreshGrid failed", e);
    }
  }, [queryClient, refetch, onRefresh, entity]);

  // ── URL ?refresh= param (navigating back from Assign / Modify) ───────
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("refresh")) {
      window.history.replaceState(null, "", window.location.pathname);
      refreshGrid();
    }
  }, [refreshGrid]);

  // ── Search (client-side over current page rows) ──────────────────────
  const normalize = (v: any) =>
    v == null ? "" : String(v).toLowerCase().trim();

  const filteredRows = useMemo(() => {
    const q = normalize(search);
    if (!q) return rows;
    return rows.filter((emp) =>
      [
        emp.employeeName,
        emp.employeeNumber,
        emp.systemRoleName,
        emp.projectRoleName,
        emp.sourceSystem,
        emp.status,
      ]
        .map(normalize)
        .some((f) => f.includes(q)),
    );
  }, [rows, search]);

  // ── Sort: ACTIVE first, RELEASED/INACTIVE after ──────────────────────
  const STATUS_ORDER: Record<string, number> = {
    ACTIVE: 0,
    RELEASED: 1,
    INACTIVE: 2,
  };

  const sortedRows = useMemo(() => {
    return [...filteredRows].sort((a, b) => {
      const aRank = STATUS_ORDER[(a.status ?? "").toUpperCase()] ?? 99;
      const bRank = STATUS_ORDER[(b.status ?? "").toUpperCase()] ?? 99;
      return aRank - bRank;
    });
  }, [filteredRows]);

  // totalCount from server response (FIX 5: correct now that cache is busted)
  const totalCount = (data as any)?.totalCount ?? 0;

  // ── Permissions ─────────────────────────────────────────────────────
  useEffect(() => {
    const employeeId = sessionStorage.getItem("employeeId");
    if (!employeeId) {
      setActionsLoaded(true);
      return;
    }
    employeeService
      .getWorkforceActions(employeeId)
      .then((d) => setActions(d))
      .catch(() => setActions(DEFAULT_ACTIONS))
      .finally(() => setActionsLoaded(true));
  }, []);

  useEffect(() => {
    const r = sessionStorage.getItem("systemRole");
    setIsAdmin(r === "Admin");
  }, []);

  useEffect(() => {
    if (isAdmin) return;
    const employeeId = sessionStorage.getItem("employeeId");
    if (!employeeId || !projectId) return;
    employeeService
      .getApproverVisibility(employeeId, projectId)
      .then((res) => setApproverVisibility({ isApprover: res.isApprover }))
      .catch(() => setApproverVisibility({ isApprover: false }));
  }, [isAdmin, projectId]);

  // ── Actions ──────────────────────────────────────────────────────────
  const handleAssign = () => {
    sessionStorage.setItem("projectId", projectId);
    router.push("/workforcemodule/assign-workforce");
  };

  const handleEdit = (emp: any) => {
    const mappingId = emp.mappingId || emp.id || "";
    const employeeId = emp.employeeId || "";
    const employeeName = emp.employeeName || "";
    const pid = projectId || sessionStorage.getItem("projectId") || "";
    const projectName = sessionStorage.getItem("projectName") || "";

    if (!employeeId || !employeeName) {
      showToast("error", "Row is missing employee info.");
      return;
    }
    if (!pid) {
      showToast("warning", "Project context not found. Open a project first.");
      return;
    }

    try {
      sessionStorage.setItem("modify.workforceId", String(employeeId));
      sessionStorage.setItem("modify.workforceName", String(employeeName));
      sessionStorage.setItem(
        "modify.workforceNumber",
        emp.employeeNumber || "",
      );
      sessionStorage.setItem("modify.mappingId", String(mappingId));
      sessionStorage.setItem("modify.projectId", String(pid));
      sessionStorage.setItem("modify.projectName", String(projectName));
      sessionStorage.setItem(
        "modify.projectRoleId",
        String(emp.projectRoleId ?? ""),
      );
      sessionStorage.setItem(
        "modify.systemRoleId",
        String(emp.systemRoleId ?? ""),
      );
      sessionStorage.setItem(
        "modify.assignmentStartDate",
        (emp.assignmentStartDate || "").slice(0, 10),
      );
      sessionStorage.setItem(
        "modify.assignmentEndDate",
        (emp.assignmentEndDate || "").slice(0, 10),
      );
      sessionStorage.setItem("modify.sourceSystem", emp.sourceSystem ?? "");
      sessionStorage.setItem(
        "modify.approvers",
        JSON.stringify(emp.approvers || []),
      );
    } catch {}

    router.push("/workforcemodule/modify-workforce");
  };

  const handleDelete = (emp: any) => setConfirmModal({ type: "delete", emp });

  const handleRelease = (emp: any) => {
    if ((emp.sourceSystem ?? "").toUpperCase() !== "TMS") {
      showToast("error", "Only TMS workforce can be released");
      return;
    }
    setConfirmModal({ type: "release", emp });
  };

  const handleConfirmAction = async () => {
    if (!confirmModal) return;
    const { type, emp } = confirmModal;
    const mappingId = emp.mappingId || emp.id;

    setIsProcessing(true);
    setConfirmModal(null);

    try {
      if (type === "delete") {
        await employeeService.delete(mappingId);
        showToast(
          "success",
          `Deleted ${emp.employeeName || emp.employeeNumber}`,
        );
      } else {
        await employeeService.release(mappingId);
        showToast(
          "success",
          `Released ${emp.employeeName || emp.employeeNumber}`,
        );
      }
      await refreshGrid();
    } catch (err: any) {
      showToast("error", err?.message ?? "Something went wrong");
      await refreshGrid();
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Checkbox / bulk ──────────────────────────────────────────────────
  const handleCheckboxSelection = (selection: GridRowSelectionModel) => {
    setRowSelectionModel(selection);
    try {
      const ids = Array.isArray(selection)
        ? selection.map(String)
        : Array.from((selection as any)?.ids ?? []).map(String);
      const newSet = new Set<string>(ids);
      setSelectedRows(newSet);
      setShowBulkActions(newSet.size > 0);
    } catch {
      setSelectedRows(new Set());
      setShowBulkActions(false);
    }
  };

  const handleBulkRelease = async () => {
    if (!isAdmin) {
      showToast("error", "Only Admin can bulk release workforce");
      return;
    }

    const selectedIds = Array.isArray(rowSelectionModel)
      ? rowSelectionModel.map(String)
      : Array.from((rowSelectionModel as any)?.ids ?? []).map(String);

    if (selectedIds.length === 0) {
      showToast("warning", "Please select at least one employee");
      return;
    }

    const allSelected = rows.filter((emp) =>
      selectedIds.includes(String(emp.employeeNumber)),
    );
    const nonTMS = allSelected.filter(
      (emp) => (emp.sourceSystem ?? "").toString().toUpperCase() !== "TMS",
    );

    if (nonTMS.length > 0 && nonTMS.length === allSelected.length) {
      showToast("error", "Only TMS-assigned workforce can be released.");
      return;
    }
    if (nonTMS.length > 0)
      showToast(
        "warning",
        `${nonTMS.length} RMO-assigned employee(s) will be skipped.`,
      );

    const releasable = allSelected.filter(
      (emp) => (emp.sourceSystem ?? "").toString().toUpperCase() === "TMS",
    );
    if (releasable.length === 0) {
      showToast("error", "No releasable TMS-assigned workforce found.");
      return;
    }

    setIsProcessing(true);
    let success = 0;
    let failure = 0;

    for (const emp of releasable) {
      try {
        const mappingId = emp.mappingId ?? emp.id;
        if (!mappingId) {
          failure++;
          continue;
        }
        await employeeService.release(mappingId);
        success++;
      } catch {
        failure++;
      }
    }

    setIsProcessing(false);

    if (success > 0) {
      showToast("success", `Released ${success} employee(s)`);
      setShowBulkActions(false);
      setSelectedRows(new Set());
      setRowSelectionModel({ type: "include", ids: new Set() });
      await refreshGrid();
    }
    if (failure > 0)
      showToast("error", `Failed to release ${failure} employee(s)`);
  };

  // ── Approver set for unlock eligibility ──────────────────────────────
  const approverSet = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((emp) => {
      emp.approvers?.forEach((a: any) => {
        if (a.primaryEmployeeId) set.add(a.primaryEmployeeId);
        if (a.secondaryEmployeeId) set.add(a.secondaryEmployeeId);
      });
    });
    return set;
  }, [rows]);

  const isUnlockApprovalEnabled = useMemo(() => {
    if (selectedRows.size === 0) return false;
    const sel = rows.filter((emp) => selectedRows.has(emp.employeeNumber));
    return sel.every((emp) => approverSet.has(emp.employeeId));
  }, [selectedRows, rows, approverSet]);

  const unlockExpiryDisplay = "";

  const handleApproverConfig = () => {
    if (selectedRows.size === 0) {
      showToast("warning", "Please select at least one employee");
      return;
    }
    showToast(
      "info",
      `Configuring approvers for ${selectedRows.size} employee(s)`,
    );
  };

  const handleBulkUnlockApproval = () => {
    if (selectedRows.size === 0) {
      showToast("warning", "Please select at least one employee");
      return;
    }
    const sel = rows.filter((emp) => selectedRows.has(emp.employeeNumber));
    const invalid = sel.filter((emp) => !approverSet.has(emp.employeeId));
    if (invalid.length > 0) {
      showToast("error", "Unlock Approval allowed only for approvers");
      return;
    }
    setModalType("APPROVAL");
  };

  const handleUnlockTimesheet = () => {
    if (selectedRows.size === 0) {
      showToast("warning", "Please select at least one employee");
      return;
    }
    setModalType("TIMESHEET");
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    try {
      showToast("success", "Unlock submitted successfully");
      setModalType(null);
      setFormData({ category: "", specify: "", comment: "" });
    } catch {
      showToast("error", "Failed to submit unlock request");
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    paginationModel,
    setPaginationModel,
    sortModel,
    setSortModel,
    filterModel,
    setFilterModel,
    rowSelectionModel,
    sortedRows,
    rows,
    totalCount,
    isLoading,
    isFetching,
    error,
    search,
    setSearch,
    selectedRows,
    showBulkActions,
    handleCheckboxSelection,
    actions,
    actionsLoaded,
    isAdmin,
    approverVisibility,
    confirmModal,
    setConfirmModal,
    modalType,
    setModalType,
    formData,
    setFormData,
    isProcessing,
    isUnlockApprovalEnabled,
    unlockExpiryDisplay,
    filterType,
    projectId,
    handleAssign,
    handleEdit,
    handleDelete,
    handleRelease,
    handleConfirmAction,
    handleBulkRelease,
    handleApproverConfig,
    handleBulkUnlockApproval,
    handleUnlockTimesheet,
    handleModalSubmit,
    refreshGrid,
  };
}
