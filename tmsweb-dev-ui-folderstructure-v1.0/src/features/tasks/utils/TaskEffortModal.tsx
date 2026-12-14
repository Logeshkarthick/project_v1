// "use client";

// import * as React from "react";
// import { X, ChevronUp, ChevronDown } from "lucide-react";
// import { taskService, type TaskEffortResponse } from "@/services/taskService";
// import { templateService } from "@/services/templateService";

// type Props = {
//   open: boolean;
//   onClose: () => void;
//   taskId: string; // short task id like "142265"
// };

// /* ---------------- helpers ---------------- */
// function formatPeriod(start?: string, end?: string) {
//   if (!start || !end) return "—";
//   try {
//     const s = new Date(start);
//     const e = new Date(end);
//     const fmt = new Intl.DateTimeFormat(undefined, {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//     return `${fmt.format(s)} — ${fmt.format(e)}`;
//   } catch {
//     return "—";
//   }
// }

// function formatDay(iso: string) {
//   try {
//     const d = new Date(iso + "T00:00:00Z");
//     const dd = String(d.getUTCDate()).padStart(2, "0");
//     const mo = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
//     const yr = d.getUTCFullYear();
//     return `${dd}-${mo}-${yr}`;
//   } catch {
//     return iso;
//   }
// }

// function hhmmToMinutes(hhmm?: string) {
//   if (!hhmm) return 0;
//   const m = /^(\d{1,2}):([0-5]\d)$/.exec(hhmm);
//   if (!m) return 0;
//   return Number(m[1]) * 60 + Number(m[2]);
// }

// function badgeColor(c?: string) {
//   const v = (c || "").toLowerCase();
//   if (v === "green") return "text-emerald-600";
//   if (v === "red") return "text-rose-600";
//   if (v === "grey" || v === "gray") return "text-slate-700";
//   return "text-slate-900";
// }

// type SortKey = "date" | "estimated" | "actual" | "effort";
// type SortDir = "asc" | "desc";

// export default function TaskEffortModal({ open, onClose, taskId }: Props) {
//   const [loading, setLoading] = React.useState(false);
//   const [err, setErr] = React.useState<string>();
//   const [data, setData] = React.useState<TaskEffortResponse | null>(null);

//   // Sorting & Pagination
//   const [sortKey, setSortKey] = React.useState<SortKey>("date");
//   const [sortDir, setSortDir] = React.useState<SortDir>("asc");
//   const PAGE_SIZE = 8;
//   const [page, setPage] = React.useState(1);

//   // Template name resolved via templateService.getById(taskTypeId)
//   const [templateName, setTemplateName] = React.useState<string>("");

//   // Fetch effort when opened
//   React.useEffect(() => {
//     let cancelled = false;

//     async function run() {
//       if (!open || !taskId) return;
//       setLoading(true);
//       setErr(undefined);
//       try {
//         const res = await taskService.getTaskEffort(taskId);
//         if (!cancelled) {
//           setData(res);
//           setPage(1); // reset page on reload

//           // Resolve template name here (no props needed)
//           try {
//             const tplId = String(res?.taskTypeId ?? "");
//             if (tplId) {
//               const tpl = await templateService.getById(tplId);
//               const name =
//                 tpl?.templateName ??
//                 tpl?.name ??
//                 tpl?.template?.templateName ??
//                 "";
//               setTemplateName(name || "");
//             } else {
//               setTemplateName("");
//             }
//           } catch {
//             setTemplateName("");
//           }
//         }
//       } catch (e: any) {
//         if (!cancelled) setErr(e?.message || "Failed to load task effort");
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     }

//     run();
//     return () => {
//       cancelled = true;
//     };
//   }, [open, taskId]);

//   if (!open) return null;

//   // ----- Sorting -----
//   const toggleSort = (key: SortKey) => {
//     setPage(1);
//     setSortKey((prevKey) => {
//       if (prevKey === key) {
//         setSortDir((prevDir) => (prevDir === "asc" ? "desc" : "asc"));
//         return prevKey;
//       } else {
//         setSortDir("asc");
//         return key;
//       }
//     });
//   };

//   const arrowFor = (key: SortKey) => {
//     if (sortKey !== key) return null;
//     return sortDir === "asc" ? (
//       <ChevronUp className="inline-block ml-1 h-4 w-4" />
//     ) : (
//       <ChevronDown className="inline-block ml-1 h-4 w-4" />
//     );
//   };

//   const sortedRows = React.useMemo(() => {
//     const rows = data?.effortGrid || [];
//     const copy = [...rows];
//     copy.sort((a, b) => {
//       let av = 0;
//       let bv = 0;
//       switch (sortKey) {
//         case "date":
//           av = new Date(a.date + "T00:00:00Z").getTime();
//           bv = new Date(b.date + "T00:00:00Z").getTime();
//           break;
//         case "estimated":
//           av = hhmmToMinutes(a.estimatedHours);
//           bv = hhmmToMinutes(b.estimatedHours);
//           break;
//         case "actual":
//           av = hhmmToMinutes(a.actualHours);
//           bv = hhmmToMinutes(b.actualHours);
//           break;
//         case "effort":
//         default:
//           // Use cumulativeEffortPercent (as requested)
//           av = Number(a.cumulativeEffortPercent ?? 0);
//           bv = Number(b.cumulativeEffortPercent ?? 0);
//       }
//       return sortDir === "asc" ? av - bv : bv - av;
//     });
//     return copy;
//   }, [data?.effortGrid, sortKey, sortDir]);

//   // ----- Pagination -----
//   const total = sortedRows.length;
//   const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
//   const start = (page - 1) * PAGE_SIZE;
//   const end = Math.min(start + PAGE_SIZE, total);
//   const pageRows = sortedRows.slice(start, end);

//   const titleLeft = `${templateName ? `${templateName} ` : ""}#${
//     data?.taskId ?? taskId
//   }${data?.taskName ? ` - ${data.taskName}` : ""}`;

//   return (
//     <div
//       role="dialog"
//       aria-modal="true"
//       className="fixed inset-0 z-50 flex items-center justify-center"
//     >
//       {/* Overlay */}
//       <div
//         className="absolute inset-0 bg-black/40"
//         onClick={onClose}
//         aria-hidden
//       />

//       {/* Panel */}
//       <div className="relative z-10 w-[min(960px,calc(100vw-24px))] max-h-[85vh] overflow-hidden rounded-2xl bg-white shadow-2xl">
//         {/* Header */}
//         <div className="flex items-start justify-between p-4 border-b border-slate-200">
//           <div className="pr-6">
//             <h2 className="text-lg font-semibold text-black">{titleLeft}</h2>

//             {/* Top stats */}
//             <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs sm:text-sm text-black">
//               <div>
//                 <div className="text-slate-600">Planned Period</div>
//                 <div className="font-medium">
//                   {formatPeriod(data?.plannedStartDate, data?.plannedEndDate)}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-slate-600">Actual Period</div>
//                 <div className="font-medium">
//                   {formatPeriod(data?.actualStartDate, data?.actualEndDate)}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-slate-600">Schedule Deviation</div>
//                 <div
//                   className={[
//                     "font-medium",
//                     badgeColor(data?.scheduleDeviation?.color),
//                   ].join(" ")}
//                 >
//                   {data
//                     ? `${Number(
//                         data.scheduleDeviation.deviationPercent ?? 0
//                       ).toFixed(0)}%, ${
//                         data.scheduleDeviation.deviationDays ?? 0
//                       } day${
//                         (data.scheduleDeviation.deviationDays ?? 0) === 1
//                           ? ""
//                           : "s"
//                       } ${data.scheduleDeviation.status ?? ""}`
//                     : "—"}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-slate-600">Estimated Hours</div>
//                 <div className="font-medium">
//                   {data?.totalEstimatedHours ?? "00:00"}
//                 </div>
//               </div>
//               <div>
//                 <div className="text-slate-600">Actual Hours</div>
//                 <div className="font-medium">
//                   {data?.totalActualHours ?? "00:00"}
//                 </div>
//               </div>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100 text-slate-700"
//             aria-label="Close"
//             title="Close"
//           >
//             <X size={18} />
//           </button>
//         </div>

//         {/* Body */}
//         <div className="p-4 overflow-auto max-h-[70vh]">
//           {loading ? (
//             <div className="py-16 text-center text-slate-600">Loading…</div>
//           ) : err ? (
//             <div className="py-16 text-center text-rose-600">{err}</div>
//           ) : !data ? (
//             <div className="py-16 text-center text-slate-600">
//               No data available
//             </div>
//           ) : (
//             <>
//               {/* Grid Header with Sort */}
//               <div
//                 className="grid grid-cols-[1fr_8rem_8rem_6rem] bg-slate-50 border border-slate-200 rounded-t-xl text-xs sm:text-sm text-black"
//                 role="row"
//               >
//                 <button
//                   type="button"
//                   onClick={() => toggleSort("date")}
//                   className="text-left px-3 py-2 font-semibold border-r border-slate-200 hover:bg-slate-100"
//                 >
//                   Date {arrowFor("date")}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => toggleSort("estimated")}
//                   className="text-right px-3 py-2 font-semibold border-r border-slate-200 hover:bg-slate-100"
//                 >
//                   Estimated Hours {arrowFor("estimated")}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => toggleSort("actual")}
//                   className="text-right px-3 py-2 font-semibold border-r border-slate-200 hover:bg-slate-100"
//                 >
//                   Actual Hours {arrowFor("actual")}
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => toggleSort("effort")}
//                   className="text-right px-3 py-2 font-semibold hover:bg-slate-100"
//                 >
//                   Effort % {arrowFor("effort")}
//                 </button>
//               </div>

//               {/* Rows */}
//               <div className="border-x border-b border-slate-200 rounded-b-xl overflow-hidden">
//                 {pageRows.map((row, idx) => (
//                   <div
//                     key={`${row.date}-${idx}`}
//                     className="grid grid-cols-[1fr_8rem_8rem_6rem] items-center text-sm text-black border-b last:border-b-0 border-slate-200"
//                     role="row"
//                   >
//                     <div className="px-3 py-2">{formatDay(row.date)}</div>
//                     <div className="px-3 py-2 text-right font-mono">
//                       {row.estimatedHours || "00:00"}
//                     </div>
//                     <div className="px-3 py-2 text-right font-mono">
//                       {row.actualHours || "00:00"}
//                     </div>
//                     <div
//                       className={[
//                         "px-3 py-2 text-right font-medium",
//                         badgeColor(row.color),
//                       ].join(" ")}
//                       title={`Cumulative: ${Number(
//                         row.cumulativeEffortPercent ?? 0
//                       ).toFixed(1)}%`}
//                     >
//                       {/* Display cumulativeEffortPercent */}
//                       {`${Number(row.cumulativeEffortPercent ?? 0).toFixed(
//                         0
//                       )}%`}
//                     </div>
//                   </div>
//                 ))}
//               </div>

//               {/* Pagination */}
//               {total > PAGE_SIZE && (
//                 <div className="mt-3 flex items-center justify-between text-sm text-black">
//                   <div>
//                     Showing <span className="font-semibold">{start + 1}</span>–
//                     <span className="font-semibold">{end}</span> of{" "}
//                     <span className="font-semibold">{total}</span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <button
//                       type="button"
//                       onClick={() => setPage((p) => Math.max(1, p - 1))}
//                       disabled={page <= 1}
//                       className={[
//                         "px-3 py-1.5 rounded-md border",
//                         page <= 1
//                           ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
//                           : "bg-white text-black border-slate-300 hover:bg-slate-50",
//                       ].join(" ")}
//                     >
//                       Prev
//                     </button>
//                     <div className="px-2">
//                       Page <span className="font-semibold">{page}</span> of{" "}
//                       <span className="font-semibold">{totalPages}</span>
//                     </div>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setPage((p) => Math.min(totalPages, p + 1))
//                       }
//                       disabled={page >= totalPages}
//                       className={[
//                         "px-3 py-1.5 rounded-md border",
//                         page >= totalPages
//                           ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
//                           : "bg-white text-black border-slate-300 hover:bg-slate-50",
//                       ].join(" ")}
//                     >
//                       Next
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import * as React from "react";
import { X } from "lucide-react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef, GridApi, GridReadyEvent } from "ag-grid-community";
import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

// Register all community features once
ModuleRegistry.registerModules([AllCommunityModule]);

import { TaskEffortResponse } from "../types/taskType";
import { templateService } from "@/features/templates/services/templateService";
import { taskService } from "../services/taskService";
import { formatDateTimeByConfig, normalizeConfig } from "@/shared/utils/general_config/settingtime";
import { configService } from "@/features/settings/generalConfig/service/generalConfigService";

type PaginationApi = {
  paginationSetPageSize?: (size: number) => void;
  paginationGetPageSize?: () => number;
  paginationGetTotalPages?: () => number;
  paginationGetCurrentPage?: () => number;
  paginationGoToNextPage?: () => void;
  paginationGoToPreviousPage?: () => void;
};
type Props = {
  open: boolean;
  onClose: () => void;
  taskId: string; // e.g. "142265"
};

/* ---------------- helpers ---------------- */
function formatPeriod(start?: string, end?: string) {
  if (!start || !end) return "-";
  try {
    const s = new Date(start);
    const e = new Date(end);
    const fmt = new Intl.DateTimeFormat(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    return `${fmt.format(s)} - ${fmt.format(e)}`;
  } catch {
    return "-";
  }
}

function formatDay(iso: string) {
  try {
    const d = new Date(iso + "T00:00:00Z");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    const mo = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const yr = d.getUTCFullYear();
    return `${dd}-${mo}-${yr}`;
  } catch {
    return iso;
  }
}

function hhmmToMinutes(hhmm?: string) {
  if (!hhmm) return 0;
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(hhmm);
  if (!m) return 0;
  return Number(m[1]) * 60 + Number(m[2]);
}

function badgeColorClass(c?: string) {
  const v = (c || "").toLowerCase();
  if (v === "green") return "text-emerald-600";
  if (v === "red") return "text-rose-600";
  if (v === "grey" || v === "gray") return "text-slate-700";
  return "text-slate-900";
}

export default function TaskEffortModal({ open, onClose, taskId }: Props) {
  // ----- state hooks (always run) -----
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState<string>();
  const [data, setData] = React.useState<TaskEffortResponse | null>(null);
  const [templateName, setTemplateName] = React.useState<string>("");

  const gridApiRef = React.useRef<GridApi | null>(null);
  const PAGE_SIZE = 8;
  const [pageInfo, setPageInfo] = React.useState({
    page: 1,
    totalPages: 1,
    totalRows: 0,
    pageSize: PAGE_SIZE,
  });
  const [dateCfg, setDateCfg] = React.useState<ReturnType<
    typeof normalizeConfig
  > | null>(null);

  React.useEffect(() => {
    let alive = true;

    (async () => {
      if (!open) {
        if (alive) setDateCfg(null);
        return;
      }
      try {
        const raw = await configService.getDateTime();
        const cfg = normalizeConfig(raw);
        if (alive) setDateCfg(cfg);
      } catch {
        // keep null; we’ll fall back to local formatters
        if (alive) setDateCfg(null);
      }
    })();

    return () => {
      alive = false;
    };
  }, [open]);

  // Planned/Actual period using global config (fallback to Intl)
  const formatPeriodCfg = React.useCallback(
    (start?: string, end?: string) => {
      if (!start || !end) return "-";
      try {
        const s = new Date(start);
        const e = new Date(end);
        if (dateCfg) {
          const sTxt = formatDateTimeByConfig(s, dateCfg, false);
          const eTxt = formatDateTimeByConfig(e, dateCfg, false);
          return `${sTxt} - ${eTxt}`;
        }
        // Fallback (your current behavior)
        const fmt = new Intl.DateTimeFormat(undefined, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
        return `${fmt.format(s)} - ${fmt.format(e)}`;
      } catch {
        return "-";
      }
    },
    [dateCfg]
  );

  // Grid "Date" cell using global config (weekday + config date; fallback to your string)
  const formatDayCfg = React.useCallback(
    (iso: string) => {
      try {
        // Keep date-only semantics stable (UTC) for ISO YYYY-MM-DD
        const d = new Date(iso + "T00:00:00Z");
        if (dateCfg) {
          const weekday = d.toLocaleDateString(dateCfg.locale || undefined, {
            weekday: "short",
            timeZone: "UTC",
          });
          const dateTxt = formatDateTimeByConfig(d, dateCfg, false);
          return `${weekday}, ${dateTxt}`;
        }
        // Fallback (your current behavior)
        const dd = String(d.getUTCDate()).padStart(2, "0");
        const mo = d.toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC",
        });
        const yr = d.getUTCFullYear();
        return `${dd}-${mo}-${yr}`;
      } catch {
        return iso;
      }
    },
    [dateCfg]
  );

  // Close on ESC
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // ----- effects (always run) -----
  React.useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!open || !taskId) return;
      setLoading(true);
      setErr(undefined);
      try {
        const res = await taskService.getTaskEffort(taskId);
        if (!cancelled) {
          setData(res);
          try {
            const tplId = String(res?.taskTypeId ?? "");
            if (tplId) {
              const tpl = await templateService.getById(tplId);
              const name = tpl?.templateName ?? "";
              setTemplateName(name || "");
            } else {
              setTemplateName("");
            }
          } catch {
            setTemplateName("");
          }
        }
      } catch (e: any) {
        if (!cancelled) setErr(e?.message || "Failed to load task effort");
        // const err = e as ApiError;
        // showToast("error", formatErrorForToast(err, "Update failed"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [open, taskId]);

  // ----- memos (always run) -----
  // const defaultColDef = React.useMemo<ColDef>(
  //   () => ({
  //     sortable: true,
  //     resizable: true,
  //     flex: 1,
  //     cellStyle: { color: "#0b0f1a" }, // black text by default
  //   }),
  //   []
  // );
  const defaultColDef = React.useMemo<ColDef>(
    () => ({
      sortable: true,
      resizable: true,
      flex: 1,
      cellStyle: { color: "#0b0f1a" },
      unSortIcon: true,
      sortingOrder: ["asc", "desc", null],
    }),
    []
  );

  // const columnDefs = React.useMemo<ColDef[]>(
  //   () => [
  //     {
  //       headerName: "Date",
  //       field: "date",
  //       flex: 1.2,
  //       valueFormatter: (p) => (p.value ? formatDay(String(p.value)) : "—"),
  //       comparator: (a, b) => {
  //         const av = Date.parse(String(a) + "T00:00:00Z");
  //         const bv = Date.parse(String(b) + "T00:00:00Z");
  //         return av - bv;
  //       },
  //       sort: "asc",
  //     },
  //     {
  //       headerName: "Estimated Hours",
  //       field: "estimatedHours",
  //       width: 140,
  //       valueFormatter: (p) => (p.value ? String(p.value) : "00:00"),
  //       comparator: (a, b) => hhmmToMinutes(a) - hhmmToMinutes(b),
  //       cellClass: "ag-right-aligned-cell",
  //     },
  //     {
  //       headerName: "Actual Hours",
  //       field: "actualHours",
  //       width: 140,
  //       valueFormatter: (p) => (p.value ? String(p.value) : "00:00"),
  //       comparator: (a, b) => hhmmToMinutes(a) - hhmmToMinutes(b),
  //       cellClass: "ag-right-aligned-cell",
  //     },
  //     {
  //       headerName: "Effort %",
  //       field: "cumulativeEffortPercent", // show cumulative %
  //       width: 120,
  //       valueFormatter: (p) => `${Number(p.value ?? 0).toFixed(0)}%`,
  //       comparator: (a, b) => Number(a ?? 0) - Number(b ?? 0),
  //       cellClass: "ag-right-aligned-cell",
  //       // Color the text based on row.color
  //       cellStyle: (params) => {
  //         const c = String(params?.data?.color || "").toLowerCase();
  //         const color =
  //           c === "green"
  //             ? "#059669" // emerald-600
  //             : c === "red"
  //             ? "#e11d48" // rose-600
  //             : c === "grey" || c === "gray"
  //             ? "#334155" // slate-700
  //             : "#0b0f1a"; // default black
  //         return { color, fontWeight: 600 };
  //       },
  //     },
  //   ],
  //   []
  // );
  const columnDefs = React.useMemo<ColDef[]>(
    () => [
      {
        headerName: "Date",
        field: "date",
        flex: 1.2,
        valueFormatter: (p) => (p.value ? formatDayCfg(String(p.value)) : "—"),
        comparator: (a, b) => {
          const av = Date.parse(String(a) + "T00:00:00Z");
          const bv = Date.parse(String(b) + "T00:00:00Z");
          return av - bv;
        },
        sort: "asc",
      },
      {
        headerName: "Estimated Hours",
        field: "estimatedHours",
        width: 140,
        valueFormatter: (p) => (p.value ? String(p.value) : "00:00"),
        comparator: (a, b) => hhmmToMinutes(a) - hhmmToMinutes(b),
        cellClass: "ag-right-aligned-cell",
      },
      {
        headerName: "Actual Hours",
        field: "actualHours",
        width: 140,
        valueFormatter: (p) => (p.value ? String(p.value) : "00:00"),
        comparator: (a, b) => hhmmToMinutes(a) - hhmmToMinutes(b),
        cellClass: "ag-right-aligned-cell",
      },
      {
        headerName: "Effort %",
        field: "cumulativeEffortPercent",
        width: 120,
        valueFormatter: (p) => `${Number(p.value ?? 0).toFixed(0)}%`,
        comparator: (a, b) => Number(a ?? 0) - Number(b ?? 0),
        cellClass: "ag-right-aligned-cell",
        cellStyle: (params) => {
          const c = String(params?.data?.color || "").toLowerCase();
          const color =
            c === "green"
              ? "#059669"
              : c === "red"
              ? "#e11d48"
              : c === "grey" || c === "gray"
              ? "#334155"
              : "#0b0f1a";
          return { color, fontWeight: 600 };
        },
      },
    ],
    [formatDayCfg] //so the grid sees the new formatter once config loads
  );

  // ----- handlers (not hooks) -----
  const onGridReady = (e: GridReadyEvent) => {
    gridApiRef.current = e.api;
    const api = e.api as GridApi & PaginationApi;

    // Fix page size
    api.paginationSetPageSize?.(PAGE_SIZE);

    const totalRows = api.getDisplayedRowCount();
    const totalPages =
      api.paginationGetTotalPages?.() ??
      Math.max(1, Math.ceil(totalRows / PAGE_SIZE));
    const currentPage = (api.paginationGetCurrentPage?.() ?? 0) + 1;

    setPageInfo({
      page: currentPage,
      totalPages,
      totalRows,
      pageSize: PAGE_SIZE,
    });
  };

  const onPaginationChanged = () => {
    const api = gridApiRef.current as (GridApi & PaginationApi) | null;
    if (!api) return;

    const totalRows = api.getDisplayedRowCount();
    const pageSize = api.paginationGetPageSize?.() ?? PAGE_SIZE;
    const totalPages =
      api.paginationGetTotalPages?.() ??
      Math.max(1, Math.ceil(totalRows / pageSize));
    const currentPage = (api.paginationGetCurrentPage?.() ?? 0) + 1;

    setPageInfo({
      page: currentPage,
      totalPages,
      totalRows,
      pageSize,
    });
  };

  const goPrev = () => {
    const api = gridApiRef.current as (GridApi & PaginationApi) | null;
    api?.paginationGoToPreviousPage?.();
  };
  const goNext = () => {
    const api = gridApiRef.current as (GridApi & PaginationApi) | null;
    api?.paginationGoToNextPage?.();
  };

  const startIdx = (pageInfo.page - 1) * pageInfo.pageSize + 1;
  const endIdx = Math.min(
    pageInfo.totalRows,
    pageInfo.page * pageInfo.pageSize
  );

  const titleLeft = `${templateName ? `${templateName} ` : ""}#${
    data?.taskId ?? taskId
  }${data?.taskName ? ` - ${data.taskName}` : ""}`;

  // ----- stop rendering when closed -----
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />

      {/* Panel */}
      <div className="relative z-10 w-[min(960px,calc(100vw-24px))] max-h-[85vh] overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-slate-200">
          <div className="pr-6">
            <h2 className="text-lg font-semibold text-black">{titleLeft}</h2>

            {/* Top stats (restored) */}
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs sm:text-sm text-black">
              <div>
                <div className="text-slate-600">Planned Period</div>
                {/* <div className="font-medium">
                  {formatPeriod(data?.plannedStartDate, data?.plannedEndDate)}
                </div> */}
                <div className="font-medium">
                  {formatPeriodCfg(
                    data?.plannedStartDate,
                    data?.plannedEndDate
                  )}
                </div>
              </div>
              <div>
                <div className="text-slate-600">Actual Period</div>
                {/* <div className="font-medium">
                  {formatPeriod(data?.actualStartDate, data?.actualEndDate)}
                </div> */}
                <div className="font-medium">
                  {formatPeriodCfg(data?.actualStartDate, data?.actualEndDate)}
                </div>
              </div>
              <div>
                <div className="text-slate-600">Schedule Deviation</div>
                <div
                  className={[
                    "font-medium",
                    badgeColorClass(data?.scheduleDeviation?.color),
                  ].join(" ")}
                >
                  {data
                    ? `${Number(
                        data.scheduleDeviation?.deviationPercent ?? 0
                      ).toFixed(0)}%, ${
                        data.scheduleDeviation?.deviationDays ?? 0
                      } day${
                        (data.scheduleDeviation?.deviationDays ?? 0) === 1
                          ? ""
                          : "s"
                      } ${data.scheduleDeviation?.status ?? ""}`
                    : "-"}
                </div>
              </div>
              <div>
                <div className="text-slate-600">Estimated Hours</div>
                <div className="font-medium">
                  {data?.totalEstimatedHours ?? "00:00"}
                </div>
              </div>
              <div>
                <div className="text-slate-600">Actual Hours</div>
                <div className="font-medium">
                  {data?.totalActualHours ?? "00:00"}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-slate-100 text-slate-700"
            aria-label="Close"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-auto max-h-[70vh]">
          {loading ? (
            <div className="py-16 text-center text-slate-600">Loading…</div>
          ) : err ? (
            <div className="py-16 text-center text-rose-600">
              {" "}
              No data available
            </div>
          ) : !data ? (
            <div className="py-16 text-center text-slate-600">
              No data available
            </div>
          ) : (
            <>
              {/* AG Grid Table */}
              <div
                className="ag-theme-alpine"
                style={
                  {
                    "--ag-foreground-color": "#0b0f1a",
                    "--ag-secondary-foreground-color": "#0b0f1a",
                    "--ag-header-foreground-color": "#0b0f1a",
                    "--ag-font-size": "13px",
                    width: "100%",
                    height: "420px",
                  } as React.CSSProperties
                }
              >
                <AgGridReact
                  rowData={data.effortGrid}
                  columnDefs={columnDefs}
                  defaultColDef={defaultColDef}
                  animateRows
                  suppressCellFocus
                  pagination
                  paginationPageSize={PAGE_SIZE}
                  paginationPageSizeSelector={[8, 20, 50, 100]}
                  onGridReady={onGridReady}
                  onPaginationChanged={onPaginationChanged}
                />
              </div>

              {pageInfo.totalRows > PAGE_SIZE && (
                <div className="mt-3 flex items-center justify-between text-sm text-black">
                  <div>
                    Showing <span className="font-semibold">{startIdx}</span>–
                    <span className="font-semibold">{endIdx}</span> of{" "}
                    <span className="font-semibold">{pageInfo.totalRows}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={pageInfo.page <= 1}
                      className={[
                        "px-3 py-1.5 rounded-md border",
                        pageInfo.page <= 1
                          ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                          : "bg-white text-black border-slate-300 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      Prev
                    </button>
                    <div className="px-2">
                      Page{" "}
                      <span className="font-semibold">{pageInfo.page}</span> of{" "}
                      <span className="font-semibold">
                        {pageInfo.totalPages}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={pageInfo.page >= pageInfo.totalPages}
                      className={[
                        "px-3 py-1.5 rounded-md border",
                        pageInfo.page >= pageInfo.totalPages
                          ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                          : "bg-white text-black border-slate-300 hover:bg-slate-50",
                      ].join(" ")}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
