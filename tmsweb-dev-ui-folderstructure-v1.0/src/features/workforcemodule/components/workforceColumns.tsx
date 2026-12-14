"use client";
// src/features/workforce/components/workforceColumns.tsx
// Previously: WorkforceFieldColumns.tsx

import * as React from "react";
import { Tooltip, ClickAwayListener, Popper, Fade, Paper } from "@mui/material";
import { GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import { Edit2, Trash2, ChevronDown, User, X, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

// ─── Types ────────────────────────────────────────────────────────────────────
type ApproverLevel = "L1" | "L2" | "L3";

interface ApproverItem {
  level: ApproverLevel;
  primaryEmployeeName?: string;
  secondaryEmployeeName?: string;
}

const ADMIN_ONLY_FIELDS = ["sourceSystem"];
const APPROVER_FIELDS = ["status", "assignmentStartDate", "assignmentEndDate", "utilizationPercent"];

export interface WorkforceColumnOptions {
  isAdmin: boolean;
  isApprover: boolean;
  canModifyWorkforce: boolean;
  actionsLoaded: boolean;
  onEdit: (emp: any) => void;
  onDelete: (emp: any) => void;
  onRelease: (emp: any) => void;
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const colors = ["from-[#E9D9FA] via-[#EAE3F5] to-[#D6E4FB]"];
  const colorIndex = name.charCodeAt(0) % colors.length;
  const sizeClass = size === "sm" ? "w-7 h-7 text-[10px]" : "w-8 h-8 text-xs";
  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-br ${colors[colorIndex]} border-2 border-white flex items-center justify-center text-gray-700 font-bold shrink-0 shadow-sm`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

// ─── ApproverCell ─────────────────────────────────────────────────────────────
function ApproverCell({ emp }: { emp: any }) {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const approvers: ApproverItem[] = (emp.approvers ?? []).sort(
    (a: ApproverItem, b: ApproverItem) => {
      const order: Record<ApproverLevel, number> = { L1: 1, L2: 2, L3: 3 };
      return order[a.level] - order[b.level];
    }
  );

  const avatarPeople: { name: string }[] = [];
  approvers.forEach((a) => {
    if (a.primaryEmployeeName) avatarPeople.push({ name: a.primaryEmployeeName });
    if (a.secondaryEmployeeName) avatarPeople.push({ name: a.secondaryEmployeeName });
  });

  if (avatarPeople.length === 0) return <span className="text-gray-400 text-sm">—</span>;

  const handleToggle = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleToggle}
        className={`flex items-center gap-2 transition-all p-1 rounded-lg ${open ? "bg-blue-50 ring-1 ring-blue-100" : "hover:bg-gray-50"}`}
      >
        <div className="flex -space-x-2">
          {avatarPeople.slice(0, 2).map((p, idx) => (
            <Avatar key={idx} name={p.name} size="sm" />
          ))}
          {avatarPeople.length > 2 && (
            <div className="w-7 h-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-gray-600 text-[10px] font-bold">
              +{avatarPeople.length - 2}
            </div>
          )}
        </div>
        <ChevronDown size={14} className={`text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <Popper open={open} anchorEl={anchorEl} placement="bottom-start" transition style={{ zIndex: 1400 }}>
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={200}>
            <Paper className="mt-2 w-72 overflow-hidden rounded-2xl shadow-2xl border border-gray-100">
              <ClickAwayListener onClickAway={() => setAnchorEl(null)}>
                <div>
                  <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#E9D9FA] via-[#EAE3F5] to-[#D6E4FB] border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#2D71A2] to-[#9193DE] flex items-center justify-center">
                        <User size={12} className="text-white" />
                      </div>
                      <span className="text-sm font-bold text-gray-800">Approvers</span>
                      <span className="text-[10px] px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-bold">{avatarPeople.length}</span>
                    </div>
                    <button onClick={() => setAnchorEl(null)} className="text-gray-400 hover:text-gray-600">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="px-4 py-3 max-h-64 overflow-y-auto space-y-4">
                    {approvers.map((a, idx) => (
                      <div key={idx}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Level {a.level}</span>
                          <div className="flex-1 h-px bg-gray-100" />
                        </div>
                        <div className="space-y-1.5">
                          {a.primaryEmployeeName && (
                            <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                              <Avatar name={a.primaryEmployeeName} size="md" />
                              <span className="text-sm text-gray-800 font-semibold flex-1 truncate">{a.primaryEmployeeName}</span>
                              <span className="text-[10px] px-2 py-0.5 bg-violet-50 text-violet-600 rounded-md font-bold">Primary</span>
                            </div>
                          )}
                          {a.secondaryEmployeeName && (
                            <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                              <Avatar name={a.secondaryEmployeeName} size="md" />
                              <span className="text-sm text-gray-800 font-semibold flex-1 truncate">{a.secondaryEmployeeName}</span>
                              <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md font-bold">Secondary</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  );
}

// ─── StatusCell ───────────────────────────────────────────────────────────────
function StatusCell({ value }: { value: any }) {
  const s = (value || "").toString().toUpperCase();
  const isActive = s === "ACTIVE";
  const isInactive = s === "INACTIVE";
  const bg = isActive ? "bg-emerald-100" : isInactive ? "bg-rose-100" : "bg-gray-100";
  const text = isActive ? "text-emerald-800" : isInactive ? "text-rose-800" : "text-gray-700";
  const ring = isActive ? "ring-emerald-300" : isInactive ? "ring-rose-300" : "ring-gray-300";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${bg} ${text} ring-1 ring-inset ${ring}`}>
      {s || "—"}
    </span>
  );
}

// ─── UtilizationCell ──────────────────────────────────────────────────────────
function UtilizationCell({ value }: { value: any }) {
  const pct = Number(value) || 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-[60px]">
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-medium text-gray-700 min-w-[45px]">{pct}%</span>
    </div>
  );
}

// ─── WorkforceNameCell ────────────────────────────────────────────────────────
function WorkforceNameCell({ row }: { row: any }) {
  const router = useRouter();
  const name = row.employeeName || row.employeeNumber || "—";
  const initials = name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
  const colors = ["from-[#E9D9FA] via-[#EAE3F5] to-[#D6E4FB]"];
  const colorIndex = name.charCodeAt(0) % colors.length;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const employeeId = row.employeeId;
    const projectId = window.location.pathname.split("/")[2];
    const from = window.location.href;
    if (!employeeId || !projectId) return;
    router.push(`/view-employee/${employeeId}/project/${projectId}?from=${encodeURIComponent(from)}`);
  };

  return (
    <div className="flex items-center gap-3 cursor-pointer" onClick={handleClick}>
      <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-gray-600 text-xs font-bold shrink-0`}>
        {initials}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-gray-900 truncate">{name}</div>
        {row.employeeNumber && <div className="text-xs text-gray-500">{row.employeeNumber}</div>}
      </div>
    </div>
  );
}

// ─── Column Factory ───────────────────────────────────────────────────────────
export function workforceColumns(options: WorkforceColumnOptions, isProcessing: boolean): GridColDef[] {
  const { isAdmin, isApprover, canModifyWorkforce, actionsLoaded, onEdit, onDelete, onRelease } = options;

  let columns: GridColDef[] = [
    { field: "employeeNumber", headerName: "Workforce Name", width: 220, renderCell: (params) => <WorkforceNameCell row={params.row} /> },
    { field: "systemRoleName", headerName: "System Role", width: 180, renderCell: (params) => <span className="text-gray-700">{params.value || "—"}</span> },
    { field: "projectRoleName", headerName: "Project Role", width: 180, renderCell: (params) => <span className="text-gray-700">{params.value || "—"}</span> },
    { field: "sourceSystem", headerName: "System", width: 140, renderCell: (params) => (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">{params.value || "—"}</span>
    )},
    { field: "status", headerName: "Status", width: 140, renderCell: (params) => <StatusCell value={params.value} /> },
    { field: "approvers", headerName: "Approver", width: 180, sortable: false, renderCell: (params) => <ApproverCell emp={params.row} /> },
    { field: "assignmentStartDate", headerName: "Assignment Start Date", width: 190, renderCell: (params) => <span className="text-gray-700">{params.value || "—"}</span> },
    { field: "assignmentEndDate", headerName: "Assignment End Date", width: 190, renderCell: (params) => <span className="text-gray-700">{params.value || "—"}</span> },
    { field: "utilizationPercent", headerName: "Utilization %", width: 160, renderCell: (params) => <UtilizationCell value={params.value} /> },
  ];

  if (!isAdmin) columns = columns.filter((col) => !ADMIN_ONLY_FIELDS.includes(col.field));
  if (!isAdmin && !isApprover) columns = columns.filter((col) => !APPROVER_FIELDS.includes(col.field));

  columns.push({
    field: "actions",
    headerName: "Actions",
    type: "actions",
    width: 160,
    align: "center",
    getActions: (params) => {
      const emp = params.row;
      const isTMS = (emp.sourceSystem || "").toString().toUpperCase() === "TMS";
      const isReleased = (emp.status || "").toString().toUpperCase() === "INACTIVE";

      return [
        actionsLoaded && canModifyWorkforce && !isReleased && (
          <GridActionsCellItem
            icon={<Edit2 size={16} className="text-gray-600 hover:text-blue-600" />}
            label="Edit"
            disabled={isProcessing}
            onClick={() => onEdit(params.row)}
          />
        ),
        isAdmin && (
          <GridActionsCellItem
            icon={<Trash2 size={16} className="text-gray-600 hover:text-red-600" />}
            label="Delete"
            disabled={isProcessing}
            onClick={() => onDelete(params.row)}
          />
        ),
        isAdmin && !isReleased && (
          <GridActionsCellItem
            icon={<LogOut size={16} className={isTMS ? "text-gray-600 hover:text-orange-500" : "text-gray-300"} />}
            label={isTMS ? "Release" : "Release (RMO — not allowed)"}
            disabled={isProcessing || !isTMS}
            onClick={() => isTMS && onRelease(params.row)}
          />
        ),
      ].filter(Boolean) as any;
    },
  });

  return columns;
}
