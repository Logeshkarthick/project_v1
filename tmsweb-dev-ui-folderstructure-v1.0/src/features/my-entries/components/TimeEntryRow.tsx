// TimeEntryRow.tsx (Weekly version)
"use client";

import { useImperativeHandle, useMemo, useState, useEffect, forwardRef } from "react";
import { timesheetService } from "@/features/my-entries/services/TimesheetService";
import IssueSelect from "@/features/my-entries/forms/IssueSelect";
import NotesModal from "@/features/my-entries/forms/NotesModal";
import ProjectSelect from "@/features/my-entries/forms/ProjectSelect";
import type { Toast } from "@/features/my-entries/forms/Toasts";
import { logService, type LogTimeItem } from "@/features/my-entries/services/MyEntriesService";

import {
  canEditDay,
  getStatusFlags,
} from "@/features/my-entries/utils/timesheetStatusRules";
import { validateTemplateRestriction } from "@/features/my-entries/utils/validateTemplateRestriction";
import { useTemplateRestrictConfig } from "@/features/my-entries/hooks/useTemplateRestrictConfig";

type UIProject = { id: string; key: string; name: string };
type DayCell = {
  date: string;
  entry?: {
    id?: string | null;
    projectId?: string;
    issueId?: string | null;
    minutes?: number;
    status?: string;
    note?: string | null;
    disabled?: boolean;
    prevMinutes?: number;
    prevNote?: string | null;
  };
  disabled: boolean;
  readonly?: boolean;
  blockedReason?: string;
};

export type TimeEntryRowHandle = {
  collectChanges: (employeeId: string) => {
    creates: LogTimeItem[];
    updates: LogTimeItem[];
  };
};

const pad2 = (n: number) => String(n).padStart(2, "0");
const minutesToHHMM = (min: number) =>
  `${pad2(Math.floor((min ?? 0) / 60))}:${pad2((min ?? 0) % 60)}`;
const hhmmToMinutes = (v: string) => {
  if (!v) return 0;
  const [h, m] = (v.includes(":") ? v : `${v}:00`).split(":").map(Number);
  return Math.max(0, Math.min(23, h ?? 0)) * 60 + Math.max(0, Math.min(59, m ?? 0));
};
const normalizeHHMM = (v: string) => {
  const [h, m] = (v ?? "").split(":");
  return `${pad2(Math.min(23, Math.max(0, parseInt(h ?? "0", 10))))}:${pad2(
    Math.min(59, Math.max(0, parseInt(m ?? "0", 10)))
  )}`;
};

export const normalizeTimesheetStatus = (raw?: string) => {
  const v = (raw ?? "").toUpperCase();
  return v === "FULLY_APPROVED" ? "APPROVED" : v;
};

const TimeEntryRow = forwardRef<
  TimeEntryRowHandle,
  {
    project: UIProject;
    initialIssue: {
      id: string | null;
      display: string;
      templateId?: string | null;
      templateName?: string | null;
    } | null;
    dayCells: DayCell[];
    pushToast: (t: Toast) => void;
    onRowDelete?: () => void;
    todayDate?: string;
    projects: UIProject[];
    onProjectChange: (
      project: UIProject | { id: string; key: string; name: string } | null
    ) => void;
    onDeltaMinutes?: (date: string, delta: number) => void;
    issueWidthClass?: string;
    dayStatusesByDate?: Record<string, string>;
    zeroHoursEnabled: boolean;
  }
>(function TimeEntryRow(
  {
    project,
    initialIssue,
    dayCells,
    todayDate,
    projects,
    onProjectChange,
    onDeltaMinutes,
    onRowDelete,
    issueWidthClass,
    pushToast,
    dayStatusesByDate,
    zeroHoursEnabled,
  },
  ref
) {
  const [issue, setIssue] = useState(initialIssue);
  const rowId = useMemo(() => timesheetService.uuid(), []);

  const [localHhmm, setLocalHhmm] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        dayCells.map((c) => [c.date, minutesToHHMM(c.entry?.minutes ?? 0)])
      )
  );

  const [pendingNotes, setPendingNotes] = useState<Record<string, string>>({});
  const [notesFor, setNotesFor] = useState<{
    entryKey: string;
    date: string;
    text: string;
    anchorEl: HTMLElement | null;
  } | null>(null);

  useEffect(() => {
    setIssue(initialIssue ?? null);
  }, [initialIssue?.id, initialIssue?.display, project.id]);

  useEffect(() => {
    setLocalHhmm((prev) => {
      const next = { ...prev };
      for (const c of dayCells) next[c.date] = minutesToHHMM(c.entry?.minutes ?? 0);
      return next;
    });
  }, [dayCells]);

  useEffect(() => {
    for (const c of dayCells) {
      c.entry = c.entry ?? {};
      c.entry.issueId = issue?.id ?? null;
    }
  }, [issue, dayCells]);

  const { templateRestrictConfig } = useTemplateRestrictConfig();

  useImperativeHandle(ref, () => ({
    collectChanges(employeeId: string) {
      if (project.id === "SYSTEM") {
        return { creates: [], updates: [] };
      }

      const creates: LogTimeItem[] = [];
      const updates: LogTimeItem[] = [];

      for (const c of dayCells) {
        if (!c || c.readonly) continue;

        const entry = c.entry ?? {};
        const dayStatus = dayStatusesByDate?.[c.date];

        const { isApproved } = getStatusFlags(dayStatus, entry.status);
        if (isApproved) continue;

        const hhmm = normalizeHHMM(localHhmm[c.date] ?? "00:00");
        const minutes = hhmmToMinutes(hhmm);

        const projectId = project.id?.trim();
        const taskId = (issue?.id ?? entry.issueId ?? "").toString().trim();
        if (!projectId || !taskId) continue;

        const noteInput = pendingNotes[c.date] ?? entry.note ?? undefined;
        const note = noteInput?.trim() ?? undefined;

        if (!zeroHoursEnabled && minutes === 0 && !note) continue;

        if (entry.id) {
          const prevMin = entry.prevMinutes ?? entry.minutes ?? 0;
          const prevNote = entry.prevNote ?? entry.note ?? null;
          if (minutes === prevMin && note === prevNote) continue;

          updates.push({
            id: entry.id,
            employeeId,
            projectId,
            taskId,
            logDate: c.date,
            minutes,
            logTime: hhmm,
            note: note ?? null,
          });
        } else {
          creates.push({
            employeeId,
            projectId,
            taskId,
            logDate: c.date,
            minutes,
            logTime: hhmm,
            note: note ?? null,
          });
        }
      }

      return { creates, updates };
    },
  }));

  // ✅ Which day cell is currently selected (clicked)?
const [selectedCellDate, setSelectedCellDate] = useState<string | null>(null);

 const handleRowDelete = async () => {
  if (!selectedCellDate) {
    pushToast({
      id: timesheetService.uuid(),
      type: "info",
      message: "Select a time entry to delete",
    });
    return;
  }

  const cell = dayCells.find(c => c.date === selectedCellDate);
  if (!cell || !cell.entry || !cell.entry.id) {
    pushToast({
      id: timesheetService.uuid(),
      type: "info",
      message: "No saved time entry to delete",
    });
    return;
  }

  const flags = getStatusFlags(
    dayStatusesByDate?.[cell.date],
    cell.entry.status
  );

  if (flags.isApproved) {
    pushToast({
      id: timesheetService.uuid(),
      type: "error",
      message: "Approved time entries cannot be deleted",
    });
    return;
  }

  const minutesBefore = cell.entry.minutes ?? 0;

  try {
    await logService.deleteLogTime(cell.entry.id);

    // ✅ Clear only this cell
    cell.entry.id = null;
    cell.entry.minutes = 0;
    cell.entry.note = null;
    cell.entry.status = "NEW";

    setLocalHhmm(p => ({ ...p, [cell.date]: "00:00" }));
    onDeltaMinutes?.(cell.date, -minutesBefore);

    setSelectedCellDate(null);

    pushToast({
      id: timesheetService.uuid(),
      type: "success",
      message: "Time log deleted",
    });
  } catch (e) {
    pushToast({
      id: timesheetService.uuid(),
      type: "error",
      message: "Failed to delete time log",
    });
  }
};


  const openNotes = (cell: DayCell, e: React.MouseEvent<HTMLButtonElement>) => {
    const key =
      cell.entry?.id ??
      `${rowId}__${project.id ?? "no-proj"}__${issue?.id ?? "adhoc"}__${cell.date}`;
    const text = pendingNotes[cell.date] ?? cell.entry?.note ?? "";
    setNotesFor({
      entryKey: key,
      date: cell.date,
      text,
      anchorEl: e.currentTarget as HTMLElement,
    });
  };

  const renderProjectIssueCell = () => (
    <td className="px-4 py-2 align-middle" style={{ width: 460 }}>
      <div className="flex items-center gap-2 min-w-0">
        <ProjectSelect
          value={project}
          options={projects}
          onChange={(p) => {
            onProjectChange(p);
            setIssue(null);
          }}
        />
        <IssueSelect
          value={
            issue
              ? {
                  id: issue.id!,
                  projectId: project.id,
                  display: issue.display,
                  typeKey: "TASK",
                  templateName: issue.templateName ?? null,
                }
              : null
          }
          onChange={(opt) =>
            setIssue(
              opt
                ? {
                    id: opt.id,
                    display: opt.display,
                    templateId: opt.templateId,
                    templateName: opt.templateName,
                  }
                : null
            )
          }
          projectId={project.id}
          placeholder="Select Issue"
          className={issueWidthClass}
        />
      </div>
    </td>
  );

  const renderDayCell = (cell: DayCell, idx: number) => {
    const dayStatus = dayStatusesByDate?.[cell.date];
    const entry = cell.entry ?? {};
    const hhmmVal = localHhmm[cell.date] ?? minutesToHHMM(entry.minutes ?? 0);
    const noteVal = pendingNotes[cell.date] ?? entry.note ?? "";
    const hasNotes = (noteVal ?? "").trim().length > 0;
    const flags = getStatusFlags(dayStatusesByDate?.[cell.date], entry.status);
    const { isApproved, isRejected, isPending, isLocked } = flags;

    const templateId = issue?.templateId ?? null;
    const templateName = issue?.templateName ?? null;
    const payrollBlocked = cell.blockedReason === "Payroll ended";

    const restrictedMsg = validateTemplateRestriction(
  templateId,
  templateName,
  templateRestrictConfig
);

const isTemplateRestricted = !!restrictedMsg;

// ✅ disabled must be defined BEFORE usage
const disabled = isApproved || cell.disabled === true;

// ✅ now safe to compute canDelete
// const canDelete =
//   !disabled &&
//   !!entry.id &&
//   !isTemplateRestricted;
    const isToday = todayDate === cell.date;

    // ── Input base ───────────────────────────────────────────────────────────
    const baseInput =
      "w-[60px] h-8 text-[12px] tabular-nums text-center rounded-lg outline-none transition-all font-medium";

    // ── Input skin ───────────────────────────────────────────────────────────
    let skin = "";
    if (isApproved) {
      skin = "bg-white text-green-600 border border-green-400 cursor-not-allowed";
    } else if (disabled) {
      skin = isToday
        ? "bg-[#E8EFFE] text-gray-300 border border-[#C7D7F5] cursor-default"
        : "bg-[#F8F9FC] text-gray-300 border border-[#E8EDF5] cursor-default";
    } else if (isRejected) {
      skin =
        "bg-white text-gray-800 border border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-50 hover:border-red-500";
    } else if (isPending) {
      skin =
        "bg-white text-gray-800 border border-gray-300 focus:border-gray-400 focus:ring-2 focus:ring-gray-50 hover:border-gray-400";
    } else if (isToday) {
      skin =
        "bg-[#EEF3FF] text-gray-800 border border-[#4C6FBB] focus:border-[#2952A3] focus:ring-2 focus:ring-[#D0DDFF] hover:border-[#3B5EAA] shadow-[0_1px_4px_rgba(76,111,187,0.18)]";
    } else {
      skin =
        "bg-white text-gray-800 border border-[#D6E1FF] focus:border-[#4C6FBB] focus:ring-2 focus:ring-[#EEF3FF] hover:border-[#A8BFEA] shadow-[0_1px_3px_rgba(76,111,187,0.08)]";
    }

    // ── Today column wrapper ─────────────────────────────────────────────────
    const todayColumnClass = isToday
      ? "bg-[linear-gradient(180deg,#E6EEFF_0%,#F0F5FF_50%,#E6EEFF_100%)] border-l border-r border-[#C7D7F5]"
      : "";

    // ── Notes badge ──────────────────────────────────────────────────────────
    // A 15×15 circular badge anchored to the top-right corner of the input
    // via `absolute -top-[7px] -right-[7px]` on a `relative` parent wrapper.
    //
    // hasNotes  → filled blue circle with white icon, always visible
    // !hasNotes → white circle with grey border + icon, hidden until row hover
    //             (group-hover on the <tr> reveals it via `group-hover:opacity-100`)
    const notesBadgeClass = [
      "absolute -top-[7px] -right-[7px]",
      "w-[15px] h-[15px] rounded-full",
      "flex items-center justify-center",
      "transition-all duration-150",
      "border",
      hasNotes
        ? "bg-[#3B6FD4] border-[#3B6FD4] shadow-[0_1px_4px_rgba(59,111,212,0.40)] opacity-100"
        : "bg-white border-[#CBD5E0] opacity-0 group-hover:opacity-100 hover:!border-[#3B6FD4] hover:!bg-[#EEF3FF]",
      disabled || isTemplateRestricted
        ? "cursor-not-allowed opacity-30 pointer-events-none"
        : "cursor-pointer",
    ].join(" ");

    return (
      <td
        key={`${project.id}__${issue?.id || "adhoc"}__${cell.date}__${idx}`}
        className={`text-center align-middle ${todayColumnClass}`}
      >
        {/*
          Fixed-width centering wrapper.
          The inner `relative inline-flex` div is the anchor point for the
          absolutely-positioned notes badge — so the badge always sits flush
          with the input corner regardless of viewport or column width.
        */}
        <div className="mx-auto flex items-center justify-center px-1 py-2" style={{ width: 80 }}>
          <div className="relative inline-flex">

            {/* ── Time input ─────────────────────────────────────────────── */}
            <input
              value={hhmmVal}
              disabled={disabled || isTemplateRestricted}
              readOnly={disabled || isTemplateRestricted}
               onFocus={() => setSelectedCellDate(cell.date)}
              title={
                payrollBlocked
                  ? "Payroll ended"
                  : isTemplateRestricted
                  ? restrictedMsg
                  : disabled
                  ? "This date is locked"
                  : undefined
              }
              onChange={(e) => {
                const newVal = e.target.value;
                setLocalHhmm((p) => ({ ...p, [cell.date]: newVal }));
                const newMin = hhmmToMinutes(newVal);
                const oldMin = entry.minutes ?? 0;
                entry.minutes = newMin;
                const delta = newMin - oldMin;
                if (delta) onDeltaMinutes?.(cell.date, delta);
              }}
              onBlur={(e) => {
                const norm = normalizeHHMM(e.target.value ?? "00:00");
                setLocalHhmm((p) => ({ ...p, [cell.date]: norm }));
              }}
              
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const norm = normalizeHHMM(
                    (e.currentTarget as HTMLInputElement).value
                  );
                  setLocalHhmm((p) => ({ ...p, [cell.date]: norm }));
                  (e.currentTarget as HTMLInputElement).blur();
                }
              }}
              placeholder="00:00"
              aria-label={`Log time for ${cell.date}`}
              className={[baseInput, skin].join(" ")}
            />

            {/* ── Notes badge button ─────────────────────────────────────── */}
            <button
              onClick={(e) => openNotes(cell, e)}
              title={hasNotes ? "View / Edit note" : "Add note"}
              disabled={disabled || isTemplateRestricted}
              aria-label={hasNotes ? "Edit note" : "Add note"}
              className={notesBadgeClass}
            >
              {hasNotes ? (
                // White chat-bubble on filled blue badge
                <svg
                  width="8"
                  height="8"
                  viewBox="0 0 24 24"
                  fill="white"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              ) : (
                // Grey outline chat-bubble, shown on row hover
                <svg
                  width="8"
                  height="8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#222528"
                  strokeWidth="2.5"
                  aria-hidden="true"
                >
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              )}
            </button>

          </div>
        </div>
      </td>
    );
  };

  const renderDeleteCell = () => (
    <td className="text-center align-middle w-9">
      {onRowDelete && (
        <button
            onClick={handleRowDelete}
          title="Remove row"
          className="w-6 h-6 inline-flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-full transition-colors"
          aria-label="Remove row"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </td>
  );

  return (
    <>
      {/* `group` enables child group-hover: utilities for the notes badge */}
      <tr className="h-[52px] hover:bg-[#FAFBFF] transition-colors group border-b border-[#F0F3FA]">
        {renderProjectIssueCell()}
        {dayCells.map(renderDayCell)}
        {renderDeleteCell()}
      </tr>

      {notesFor && (
        <NotesModal
          open={!!notesFor}
          onClose={() => setNotesFor(null)}
          entryId={notesFor.entryKey}
          defaultText={notesFor.text}
          anchorRef={{ current: notesFor.anchorEl }}
          onSaved={(t) => {
  for (const c of dayCells) {
    if (c.date === notesFor.date) {
      c.entry = c.entry ?? {};
      c.entry.note = t;

      // ✅ FIX: update prevNote so collectChanges detects future changes
      c.entry.prevNote = t;

      break;
    }
  }

  setPendingNotes((prev) => ({ ...prev, [notesFor.date]: t }));
  setNotesFor(null);
}}

          pushToast={pushToast}
        />
      )}
    </>
  );
});

TimeEntryRow.displayName = "TimeEntryRow";
export default TimeEntryRow;
