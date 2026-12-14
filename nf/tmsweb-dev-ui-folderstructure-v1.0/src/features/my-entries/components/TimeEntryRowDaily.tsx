// TimeEntryRowDaily.tsx
"use client";

import { useImperativeHandle, useMemo, useState, useEffect, forwardRef, useCallback } from "react";
import { timesheetService } from "@/features/my-entries/services/TimesheetService";
import IssueSelect from "@/features/my-entries/forms/IssueSelect";
import NotesModal from "@/features/my-entries/forms/NotesModal";
import ProjectSelect from "@/features/my-entries/forms/ProjectSelect";
import type { Toast } from "@/features/my-entries/forms/Toasts";
import type { LogTimeItem } from "@/features/my-entries/services/MyEntriesService";
import { canEditDay, getStatusFlags } from "@/features/my-entries/utils/timesheetStatusRules";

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
  blockedReason?: string;
};

export interface TimeEntryRowDailyProps {
  project: UIProject;
  initialIssue: { id: string | null; display: string } | null;
  dayCells: DayCell[];
  pushToast: (t: Toast) => void;
  todayDate?: string;
  projects: UIProject[];
  issueWidthClass?: string;
  dayStatusesByDate?: Record<string, string>;
  zeroHoursEnabled: boolean;
  onProjectChange: (project: UIProject | null) => void;
  onDeltaMinutes?: (date: string, delta: number) => void;
  onRowDelete?: () => void;
  onIssueChange?: (issue: { id: string; display: string } | null) => void;
}

export type TimeEntryRowHandle = {
  collectChanges: (employeeId: string) => { creates: LogTimeItem[]; updates: LogTimeItem[] };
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

const TimeEntryRow = forwardRef<TimeEntryRowHandle, TimeEntryRowDailyProps>(
  function TimeEntryRow(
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
      onIssueChange,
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
    const [editingDate, setEditingDate] = useState<string | null>(null);

    useEffect(() => {
      setIssue(initialIssue ?? null);
    }, [initialIssue?.id, initialIssue?.display, project.id]);

    useEffect(() => {
      setLocalHhmm((prev) => {
        const next = { ...prev };
        for (const c of dayCells) {
          if (editingDate === c.date) continue;
          next[c.date] = minutesToHHMM(c.entry?.minutes ?? 0);
        }
        return next;
      });
    }, [dayCells, editingDate]);

    useEffect(() => {
      for (const c of dayCells) {
        c.entry = c.entry ?? {};
        c.entry.issueId = issue?.id ?? null;
      }
    }, [issue, dayCells]);

    useImperativeHandle(ref, () => ({
      collectChanges(employeeId: string) {
        const creates: LogTimeItem[] = [];
        const updates: LogTimeItem[] = [];

        for (const c of dayCells) {
          if (!c) continue;
          const isToday = todayDate === c.date;
          const entry = c.entry ?? {};
          if (!isToday && c.disabled) continue;

          const dayStatus = dayStatusesByDate?.[c.date];
          const { isApproved } = getStatusFlags(dayStatus, entry.status);
          if (isApproved) continue;
          if (!isToday && !canEditDay(dayStatus)) continue;

          const hhmm = normalizeHHMM(localHhmm[c.date] ?? "00:00");
          const minutes = hhmmToMinutes(hhmm);
          const projectId = project.id?.trim();
          const taskId = (issue?.id ?? entry.issueId ?? "").toString().trim();
          if (!projectId || !taskId) continue;

          const noteInput = pendingNotes[c.date] ?? entry.note ?? undefined;
          const note = noteInput?.trim() ?? undefined;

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
      <td className="px-4 align-middle" style={{ width: 160 }}>
        <div className="flex items-center gap-2 min-w-0">
          <ProjectSelect
            value={project}
            options={projects}
            onChange={(p) => {
              onProjectChange(p);
              setIssue(null);
              onIssueChange?.(null);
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
                    templateName: null,
                  }
                : null
            }
            projectId={project.id}
            className={issueWidthClass}
            placeholder="Select Issue"
            onChange={(opt) => {
              setIssue(opt);
              onIssueChange?.(opt ? { id: opt.id, display: opt.display } : null);
            }}
          />
        </div>
      </td>
    );

    const renderDayCell = useCallback(
      (cell: DayCell, idx: number) => {
        const dayStatus = dayStatusesByDate?.[cell.date];
        const entry = cell.entry ?? {};
        const hhmmVal = localHhmm[cell.date] ?? minutesToHHMM(entry.minutes ?? 0);
        const noteVal = pendingNotes[cell.date] ?? entry.note ?? "";
        const hasNotes = (noteVal ?? "").trim().length > 0;
        const flags = getStatusFlags(dayStatus, entry.status);
        const { isApproved, isRejected, isPending } = flags;
        const isToday = todayDate === cell.date;
        const payrollBlocked = cell.blockedReason === "Payroll ended";

        const editable = !isApproved && !payrollBlocked && (isToday || !cell.disabled);
        const disabled = !editable;

        // ── Input base & skin ─────────────────────────────────────────────────
        const baseInput =
          "w-[56px] h-8 text-xs tabular-nums text-center rounded-md outline-none transition-all";
        let skin = "";
        if (isApproved) {
          skin = "bg-white text-green-600 border border-green-500 cursor-not-allowed";
        } else if (disabled) {
          skin = "bg-gray-50 text-gray-300 border border-gray-100 cursor-default";
        } else if (isRejected) {
          skin =
            "bg-white text-gray-800 font-semibold border border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100 hover:border-red-600";
        } else if (isPending) {
          skin =
            "bg-white text-gray-800 font-semibold border border-gray-300 focus:border-gray-400 focus:ring-2 focus:ring-gray-100 hover:border-gray-400";
        } else {
          skin =
            "bg-white text-gray-800 font-semibold border border-[#D6E1FF] focus:border-blue-400 focus:ring-2 focus:ring-blue-50 shadow-sm hover:border-blue-300";
        }

        // ── Notes badge ───────────────────────────────────────────────────────
        // 15×15 circular badge anchored to top-right of the input via
        // `absolute -top-[7px] -right-[7px]` on a `relative inline-flex` wrapper.
        //
        // hasNotes  → filled bold-black circle with white icon, always visible
        // !hasNotes → white circle with grey border, hidden until row hover
        //             (`group` on <tr> + `group-hover:opacity-100` reveals it)
        const notesBadgeClass = [
          "absolute -top-[7px] -right-[7px]",
          "w-[15px] h-[15px] rounded-full",
          "flex items-center justify-center",
          "transition-all duration-150",
          "border",
          hasNotes
            ? "bg-[#1a1a1a] border-[#1a1a1a] shadow-[0_1px_4px_rgba(0,0,0,0.30)] opacity-100"
            : "bg-white border-[#CBD5E0] opacity-0 group-hover:opacity-100 hover:!border-[#1a1a1a] hover:!bg-gray-100",
          disabled
            ? "cursor-not-allowed opacity-30 pointer-events-none"
            : "cursor-pointer",
        ].join(" ");

        return (
          <td
            key={`${project.id}__${issue?.id || "adhoc"}__${cell.date}__${idx}`}
            className="text-center align-middle"
          >
            {/*
              Outer: fixed-width centering wrapper (unchanged).
              Inner: `relative inline-flex` — the anchor for the notes badge.
              No inline style hacks on the button.
            */}
            <div
              className={`mx-auto flex items-center justify-center p-1 ${
                isToday
                  ? "bg-[linear-gradient(180deg,#EEF3FF_0%,#F7FAFF_55%,#EEF3FF_100%)] rounded-md"
                  : ""
              }`}
              style={{ width: 85 }}
            >
              <div className="relative inline-flex">

                {/* ── Time input ───────────────────────────────────────────── */}
                <input
                  value={hhmmVal}
                  disabled={disabled}
                  onFocus={() => setEditingDate(cell.date)}
                  onChange={(e) => {
                    const newVal = e.target.value;
                    setLocalHhmm((p) => ({ ...p, [cell.date]: newVal }));
                  }}
                  onBlur={(e) => {
                    const norm = normalizeHHMM(e.target.value ?? "00:00");
                    setLocalHhmm((p) => ({ ...p, [cell.date]: norm }));
                    const newMin = hhmmToMinutes(norm);
                    const oldMin = entry.minutes ?? 0;
                    entry.prevMinutes = oldMin;
                    entry.minutes = newMin;
                    const delta = newMin - oldMin;
                    if (delta !== 0) onDeltaMinutes?.(cell.date, delta);
                    setEditingDate(null);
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

                {/* ── Notes badge button ────────────────────────────────────── */}
                <button
                  onClick={(e) => {
                    if (disabled) {
                      let msg = "";
                      if (isApproved) msg = "Time entry has been approved";
                      else if (payrollBlocked) msg = "Payroll period has ended";
                      else msg = "This cell is not editable";
                      pushToast({
                        id: timesheetService.uuid(),
                        type: "info",
                        message: msg,
                      });
                      return;
                    }
                    openNotes(cell, e);
                  }}
                  title={hasNotes ? "View / Edit note" : "Add note"}
                  disabled={disabled}
                  aria-label={hasNotes ? "Edit note" : "Add note"}
                  className={notesBadgeClass}
                >
                  {hasNotes ? (
                    // White chat-bubble on filled black badge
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
                    // Grey outline chat-bubble, revealed on row hover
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
      },
      [project.id, issue?.id, localHhmm, pendingNotes, dayStatusesByDate, todayDate, onDeltaMinutes, pushToast]
    );

    const renderDeleteCell = () => (
      <td className="text-center align-middle w-8">
        {onRowDelete && (
          <button
            onClick={() => onRowDelete?.()}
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
        {/* `group` enables group-hover: on the notes badge for empty state */}
        <tr className="h-[56px] hover:bg-gray-50/30 transition-colors group">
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
  }
);

TimeEntryRow.displayName = "TimeEntryRow";
export default TimeEntryRow;
