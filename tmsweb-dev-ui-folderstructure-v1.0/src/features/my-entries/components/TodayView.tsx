// TodayView.tsx
"use client";

import { useEffect, useMemo, useRef, useState, createRef, type RefObject } from "react";
import TimeEntryRowDaily, { TimeEntryRowHandle } from "@/features/my-entries/components/TimeEntryRowDaily";
import ApproverBar from "@/features/my-entries/forms/ApproverBar";
import TotalsBarDaily from "@/features/my-entries/forms/TotalsBarDaily";
import type { Toast } from "@/features/my-entries/forms/Toasts";
import {
  logService,
  projectService,
  logQueryService,
} from "@/features/my-entries/services/MyEntriesService";
import { timesheetService } from "@/features/my-entries/services/TimesheetService";
import SaveButton from "@/shared/components/Buttons/SaveButton";
import { useMaxHoursPerDay } from "@/features/my-entries/hooks/useMaxHoursPerDay";
import { validateDailyHours } from "@/features/my-entries/utils/validateDailyHours";
import { useZeroHoursConfig } from "@/features/my-entries/hooks/useZeroHoursConfig";
import { validateZeroHours } from "@/features/my-entries/utils/validateZeroHours";
import { usePastDateConfig } from "@/features/my-entries/hooks/usePastDateConfig";
import { validatePastDate } from "@/features/my-entries/utils/validatePastDate";
import { useUnlockConfig } from "@/features/my-entries/hooks/useUnlockConfig";
import {
  calculateUnlockExpiry,
  getRemainingUnlockTime,
} from "@/features/my-entries/utils/unlockUtils";
import {
  getDayColumnClass,
  getDayStatusTooltip,
  normalizeStatus,
} from "@/features/my-entries/utils/timesheetStatusRules";
import { useTimeOffResolver } from "@/features/my-entries/hooks/useTimeOffResolver";
import { validateTemplateRestriction } from "@/features/my-entries/utils/validateTemplateRestriction";
import { useTemplateRestrictConfig } from "@/features/my-entries/hooks/useTemplateRestrictConfig";

type UIProject = { id: string; key: string; name: string };
const pad2 = (n: number) => String(n).padStart(2, "0");
const minutesToHHMM = (min: number) =>
  `${pad2(Math.floor((min || 0) / 60))}:${pad2((min || 0) % 60)}`;

function prevDayISO(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function getTodayStatusFlags(status?: string) {
  const S = (status ?? "").toUpperCase();
  return {
    isApproved: S === "APPROVED" || S === "FULLY_APPROVED",
    isRejected: S.endsWith("_REJECTED"),
    isPending: S.endsWith("_PENDING"),
    status: S,
  };
}

type RowShape = {
  _key: string;
  project: UIProject;
  issue: { id: string | null; display: string } | null;
  dayCells: Array<{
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
  }>;
  canModifyPlannedRow?: boolean;
  plannedRow?: boolean;
};

export default function TodayView({
  data,
  onTotals,
  pushToast,
  approvers = [],
  biometricByDay = {},
  loadBiometricByRange,
}: {
  data: any;
  onTotals?: (t: any) => void;
  pushToast: (t: Toast) => void;
  approvers?: {
    projectId: string;
    projectName: string;
    level: number;
    primary?: string;
    secondary?: string;
  }[];
  biometricByDay?: Record<string, string>;
  loadBiometricByRange?: (
    empId: string,
    from: string,
    to: string
  ) => Promise<Record<string, string>>;
}) {
  useEffect(() => {
    const sid = data?.employeeId;
    if (sid && !sessionStorage.getItem("empId") && !sessionStorage.getItem("employeeId")) {
      sessionStorage.setItem("empId", sid);
      sessionStorage.setItem("employeeId", sid);
    }
  }, []);

  const [employeeId, setEmployeeId] = useState<string>("");
  const today = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  }, []);
  const todayISO = today;

  const { pastDateConfig } = usePastDateConfig(["IN"]);
  const employeeNumber =
    typeof window !== "undefined" ? sessionStorage.getItem("employeeNumber") || "" : "";
  const timeOffMap = useTimeOffResolver(employeeNumber);
  const todayOff = timeOffMap[today];

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id =
      sessionStorage.getItem("empId") || sessionStorage.getItem("employeeId") || "";
    if (id && id !== employeeId) setEmployeeId(id);
  }, [employeeId]);

  const header = useMemo(() => {
    if (!today) return { dayLabel: "Thu", date: "21", month: "Aug" };
    const dt = new Date(`${today}T00:00:00`);
    return {
      dayLabel: dt.toLocaleDateString(undefined, { weekday: "short" }),
      date: String(dt.getDate()),
      month: dt.toLocaleDateString(undefined, { month: "short" }),
    };
  }, [today]);

  const [rows, setRows] = useState<RowShape[]>([]);
  const [projects, setProjects] = useState<UIProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState<boolean>(true);
  const [todayTotalMinutes, setTodayTotalMinutes] = useState(0);
  const rowRefs = useRef<Record<string, RefObject<TimeEntryRowHandle>>>({});
  const [localBiometricMap, setLocalBiometricMap] = useState<Record<string, string>>({});
  const biometricMerged = useMemo(
    () => ({ ...biometricByDay, ...localBiometricMap }),
    [biometricByDay, localBiometricMap]
  );
  const [backendTotalsByDay, setBackendTotalsByDay] = useState<
    Record<string, { hhmm: string; minutes: number }>
  >({});
  const [statusesByDay, setStatusesByDay] = useState<Record<string, string>>({});

  const showOnlyTimeOff =
  todayOff?.type === "PTO" ||
  todayOff?.type === "PERMISSION" ||
  todayOff?.type === "HOLIDAY";

  const rowsToRender: RowShape[] = [];
  if (showOnlyTimeOff && todayOff) {
    rowsToRender.push({
      _key: `SYSTEM_${todayOff.type}_TODAY`,
      project: { id: "SYSTEM", key: "SYSTEM", name: "System" },
      issue: { id: todayOff.type, 
       display:
  todayOff.type === "PTO"
    ? "PTO"
    : todayOff.type === "PERMISSION"
    ? "Permission"
    : "Holiday", },
      plannedRow: true,
      dayCells: [
        {
          date: today,
          disabled: true,
          blockedReason: `${todayOff.type} applied`,
          entry: {
            minutes: todayOff.minutes,
            logTime: `${String(Math.floor(todayOff.minutes / 60)).padStart(2, "0")}:00`,
            disabled: true,
            note: todayOff.label,
          },
        },
      ],
    });
  }

  useEffect(() => {
    const src = data?.timesheetDayStatusByDate ?? {};
    const next: Record<string, string> = {};
    for (const [d, s] of Object.entries(src)) {
      next[d] = normalizeStatus(s as string);
    }
    setStatusesByDay(next);
  }, [data?.timesheetDayStatusByDate]);

  useEffect(() => {
    if (data?.timesheetDayStatusByDate?.[today]) {
      setStatusesByDay((prev) => ({
        ...prev,
        [today]: normalizeStatus(data.timesheetDayStatusByDate[today]),
      }));
      setRows((prev) => [...prev]);
    }
  }, [today, data?.timesheetDayStatusByDate]);

  useEffect(() => {
    if (!employeeId) return;
    (async () => {
      try {
        const day = await timesheetService.getDayTotalsAndStatus(employeeId, today);
        if (day?.status) {
          setStatusesByDay((prev) => ({ ...prev, [today]: normalizeStatus(day.status) }));
          setRows((prev) => [...prev]);
        }
      } catch {
        /* safe no-op */
      }
    })();
  }, [employeeId, today]);

  const initializedRef = useRef(false);
  const dirtyRef = useRef(false);
  const markDirty = () => {
    dirtyRef.current = true;
  };
  const unlockConfig = useUnlockConfig();
  const todayStatus = statusesByDay?.[today];
  let tooltip = getDayStatusTooltip(statusesByDay?.[today]);
  if (statusesByDay?.[today] === "UNLOCKED" && unlockConfig && backendTotalsByDay?.[today]?.updatedAt) {
    const expiry = calculateUnlockExpiry(backendTotalsByDay[today].updatedAt, unlockConfig);
    tooltip = `Unlocked – ${getRemainingUnlockTime(expiry).label}`;
  }

  const todayColClass = getDayColumnClass(todayStatus);

  const recomputeTodayFromRows = (src: RowShape[]) => {
    let sum = 0;
    for (const r of src) for (const c of r.dayCells) sum += c.entry?.minutes || 0;
    setTodayTotalMinutes(sum);
    try {
      onTotals?.({ [today]: { minutes: sum, hhmm: minutesToHHMM(sum) } });
    } catch {
      /* optional */
    }
  };

  const projectsMemoKey = useMemo(() => projects.map((p) => p.id).join("|"), [projects]);
  const restrictionsMemoKey = useMemo(
    () => JSON.stringify(data?.restrictions?.byDate ?? {}),
    [data?.restrictions?.byDate]
  );
  const canModifyPlannedBool = !!data?.settings?.canModifyPlanned;
  const biometricMemoKey = useMemo(() => JSON.stringify(biometricByDay ?? {}), [biometricByDay]);
  const fetchedOnceRef = useRef(false);
  const { maxMinutes } = useMaxHoursPerDay();
  const { zeroHoursAllowed } = useZeroHoursConfig();
  const { templateRestrictConfig } = useTemplateRestrictConfig();

  useEffect(() => {
    if (fetchedOnceRef.current) return;
    fetchedOnceRef.current = true;
    (async () => {
      try {
        setProjectsLoading(true);
        const empId =
          typeof window !== "undefined"
            ? sessionStorage.getItem("empId") || sessionStorage.getItem("employeeId") || ""
            : "";
        if (!empId) {
          pushToast({
            id: timesheetService.uuid(),
            type: "error",
            message: "Employee id not found in session — cannot load projects.",
          });
          setProjects([]);
          return;
        }
        const raw = await projectService.getProjectsByEmployee(empId);
        const list: UIProject[] = (raw || []).map((p: any) => ({
          id: p.id,
          key:
            p.projectCode || (p.projectName || "").replace(/\s+/g, ".").toUpperCase(),
          name: p.projectName || "Unnamed Project",
        }));
        setProjects(list);
      } catch {
        pushToast({
          id: timesheetService.uuid(),
          type: "error",
          message: "Failed to load your projects",
        });
      } finally {
        setProjectsLoading(false);
      }
    })();
  }, [pushToast]);

  const restrictionsByDate = data?.restrictions?.byDate as
    | Record<string, { blocked?: boolean; reason?: string }>
    | undefined;
  const canModifyPlanned = data?.settings?.canModifyPlanned;

  const normalizeTimesheetStatus = (raw?: string) => {
    const v = (raw ?? "").toUpperCase();
    if (v === "FULLY_APPROVED") return "APPROVED";
    return v;
  };

  useEffect(() => {
    if (!today) return;
    const defaultProj =
      projects.length > 0
        ? projects[0]
        : { id: "", key: "NO.PROJECT", name: "Select a project" };
    const restricted = false;

    if (!initializedRef.current && projects.length > 0) {
      const single: RowShape = {
        _key: timesheetService.uuid(),
        project: defaultProj,
        issue: null,
        dayCells: [
          {
            date: today,
            entry: {
              id: null,
              projectId: defaultProj.id || "",
              issueId: null,
              minutes: 0,
              status: "NEW",
              prevMinutes: 0,
              disabled: restricted,
              note: null,
            },
            disabled: restricted,
          },
        ],
        canModifyPlannedRow: canModifyPlanned,
      };
      setRows([single]);
      setTodayTotalMinutes(0);
      initializedRef.current = true;
      return;
    }

    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        dayCells: r.dayCells.map((c) => {
          if (c.date !== today) return c;
          return {
            ...c,
            disabled: restricted,
            entry: c.entry ? { ...c.entry, disabled: restricted } : c.entry,
          };
        }),
      }))
    );
  }, [today, projects, restrictionsByDate, canModifyPlanned]);

  const addBlankRow = () => {
    if (projects.length === 0) return;
    markDirty();
    const defaultProj = projects[0];
    setRows((prev) => [
      ...prev,
      {
        _key: timesheetService.uuid(),
        project: defaultProj,
        issue: null,
        dayCells: [
          {
            date: today,
            entry: {
              projectId: defaultProj.id,
              issueId: null,
              minutes: 0,
              status: "NEW",
              prevMinutes: 0,
            },
            disabled: false,
          },
        ],
        canModifyPlannedRow: canModifyPlanned,
      },
    ]);
  };

  const removeRow = (key: string) => {
    markDirty();
    setRows((prev) => {
      const victim = prev.find((r) => r._key === key);
      if (victim) {
        const minus = victim.dayCells.reduce((a, c) => a + (c.entry?.minutes || 0), 0);
        setTodayTotalMinutes((prev) => Math.max(0, prev - minus));
      }
      return prev.filter((r) => r._key !== key);
    });
    delete rowRefs.current[key];
  };

  const patchCreatedIds = (
    created: Array<{
      id: string;
      employeeId: string;
      projectId: string;
      taskId: string;
      logDate: string;
      minutes: number;
      logTime: string;
      note?: string | null;
    }>
  ) => {
    if (!created?.length) return;
    setRows((prev) => {
      const copy = prev.map((r) => ({
        ...r,
        dayCells: r.dayCells.map((c) => ({ ...c, entry: { ...(c.entry || {}) } })),
      }));
      for (const ok of created) {
        const createdDateKey = (ok.logDate ?? "").slice(0, 10);
        for (const row of copy) {
          const rowTaskId = row.issue?.id || null;
          if (
            !(
              row.project.id === ok.projectId &&
              (!!rowTaskId ? rowTaskId === ok.taskId : true)
            )
          )
            continue;
          for (const cell of row.dayCells) {
            if (cell.date !== createdDateKey) continue;
            const cellTaskId = cell.entry?.issueId || rowTaskId || null;
            if (cellTaskId && cellTaskId !== ok.taskId) continue;
            const entry: any = cell.entry || {};
            const m =
              typeof ok.minutes === "number"
                ? ok.minutes
                : parseInt((ok.logTime || "0:0").split(":")[0]) * 60 +
                  parseInt((ok.logTime || "0:0").split(":")[1] || "0", 10);
            entry.id = ok.id;
            entry.minutes = m;
            entry.note = ok.note ?? null;
            entry.logTime = ok.logTime;
            entry.prevMinutes = m;
            entry.prevNote = ok.note ?? null;
            entry.disabled = false;
            cell.disabled = false;
            entry.status = "NEW";
            if (!entry.issueId) entry.issueId = ok.taskId;
            cell.entry = entry;
          }
        }
      }
      setTimeout(() => recomputeTodayFromRows(copy), 0);
      return copy;
    });
  };

  const [saving, setSaving] = useState(false);

  const saveToday = async () => {
    try {
      setSaving(true);
      const employeeIdFromSession =
        typeof window !== "undefined"
          ? sessionStorage.getItem("empId") || sessionStorage.getItem("employeeId") || ""
          : "";
      if (!employeeIdFromSession) {
        pushToast({
          id: timesheetService.uuid(),
          type: "error",
          message: "Employee id not found in session",
        });
        return;
      }

      const creates: any[] = [],
        updates: any[] = [];
      for (const r of rows) {
        const chunk = rowRefs.current[r._key]?.current?.collectChanges(employeeIdFromSession);
        if (chunk) {
          creates.push(...chunk.creates);
          updates.push(...chunk.updates);
        }
      }

      if (!creates.length && !updates.length) {
        pushToast({
          id: timesheetService.uuid(),
          type: "success",
          message: "Timesheet updated successfully",
        });
        return;
      }

      const recomputedTotalMinutes = rows.reduce(
        (sum, row) => sum + row.dayCells.reduce((s, c) => s + (c.entry?.minutes ?? 0), 0),
        0
      );
      const error = validateDailyHours(recomputedTotalMinutes, maxMinutes);
      if (error) {
        pushToast({ id: timesheetService.uuid(), type: "error", message: error });
        return;
      }

      const err = validatePastDate(todayISO, todayISO, pastDateConfig);
      if (err) {
        pushToast({ id: timesheetService.uuid(), type: "error", message: err });
        return;
      }

      const zeroErr = validateZeroHours(recomputedTotalMinutes, zeroHoursAllowed);
      if (zeroErr) {
        pushToast({ id: timesheetService.uuid(), type: "error", message: zeroErr });
        return;
      }

      for (const row of rows) {
        const templateId = row.issue?.templateId ?? null;
        const templateName = row.issue?.templateName ?? null;
        const err = validateTemplateRestriction(templateId, templateName, templateRestrictConfig);
        if (err) {
          pushToast({ id: timesheetService.uuid(), type: "error", message: err });
          return;
        }
      }

      const resp = await (logService as any).saveMixed({ creates, updates });
      let createdArr: any[] = Array.isArray(resp?.created) ? resp.created : [];
      let updatedArr: any[] = Array.isArray(resp?.updated) ? resp.updated : [];
      let createErrArr: any[] = Array.isArray(resp?.createErrors) ? resp.createErrors : [];
      let updateErrArr: any[] = Array.isArray(resp?.updateErrors) ? resp.updateErrors : [];

      const isNotFoundMessage = (msg?: string) =>
        !!msg &&
        (msg.toLowerCase().includes("not found") ||
          msg.includes('"status":404') ||
          msg.includes(" 404]"));
      const nf = updateErrArr.filter((e: any) => isNotFoundMessage(e?.message));
      if (nf.length > 0) {
        const fallbackCreates = nf.map((e: any) => e?.item).filter(Boolean);
        if (fallbackCreates.length > 0) {
          try {
            const fbResp = await (logService as any).logTimes(fallbackCreates);
            const fbOk = Array.isArray(fbResp?.ok) ? fbResp.ok : [];
            const fbErrors = Array.isArray(fbResp?.errors) ? fbResp.errors : [];
            updatedArr = [...updatedArr, ...fbOk];
            const handled = new Set(nf.map((e: any) => (typeof e?.id === "string" ? e.id : "")));
            updateErrArr = updateErrArr.filter((e: any) => !handled.has(e?.id));
            createErrArr = [...createErrArr, ...fbErrors];
            patchCreatedIds(fbOk);
          } catch (fbErr) {
            console.error("[saveToday] Fallback create failed:", fbErr);
          }
        }
      }

      const okCount = (createdArr?.length || 0) + (updatedArr?.length || 0);
      const errCount = (createErrArr?.length || 0) + (updateErrArr?.length || 0);
      if (okCount > 0)
        pushToast({
          id: timesheetService.uuid(),
          type: "success",
          message: "Timesheet updated successfully",
        });
      if (errCount > 0) {
        console.error("[bulk-errors]", { creates: createErrArr, updates: updateErrArr });
        pushToast({
          id: timesheetService.uuid(),
          type: "error",
          message: `Failed ${errCount} item(s). ${
            createErrArr[0]?.message || updateErrArr[0]?.message || "See console for details."
          }`,
        });
      }

      patchCreatedIds(createdArr);
      setTimeout(() => recomputeTodayFromRows(rows), 0);
      try {
        const agg = await timesheetService.getDayTotalsAndStatus(employeeIdFromSession, today);
        if (agg) {
          setBackendTotalsByDay({ [today]: { hhmm: agg.hhmm, minutes: agg.minutes } });
          if (agg.status) {
            setStatusesByDay({ [today]: agg.status });
            setRows((prev) => [...prev]);
          }
        }
      } catch {
        /* noop */
      }
    } catch (e) {
      console.error(e);
      pushToast({
        id: timesheetService.uuid(),
        type: "error",
        message: "Save failed — see console",
      });
    } finally {
      setSaving(false);
    }
  };

  const shiftMinutes: number = data?.settings?.workdayMinutes ?? 480;
  const dayOrder = useMemo(() => [today], [today]);
  const perDayForBar = useMemo(
    () => ({
      [today]: { hhmm: minutesToHHMM(todayTotalMinutes), minutes: todayTotalMinutes },
    }),
    [today, todayTotalMinutes]
  );

  const activeProjectId = useMemo(() => {
    const ids = new Set<string>();
    for (const r of rows) {
      const pid = r?.project?.id;
      if (pid) ids.add(pid);
    }
    if (ids.size === 1) return Array.from(ids)[0];
    if (projects.length > 0) return projects[0].id;
    return undefined;
  }, [rows, projectsMemoKey]);
return (
  <>
    <div className="flex flex-col rounded-2xl overflow-hidden bg-white border border-[#E8EDF5] shadow-[0_2px_12px_rgba(0,0,0,0.06)] h-full min-h-0">

      {/* ─── Header ─── */}
      <div
        className="flex-none grid border-b border-[#EEF1F8] items-center bg-white"
        style={{ gridTemplateColumns: "1fr 120px 1fr" }}
      >
        {/* Left */}
        <div className="px-5 py-3">
          <span className="text-[15px] font-semibold text-black-700 tracking-wide">
            Project &amp; Issue
          </span>
          {projectsLoading && (
            <span className="ml-2 text-[10px] text-gray-400">(loading…)</span>
          )}
        </div>

        {/* ✅ UPDATED TODAY CALENDAR */}
        <div
          className={` border-[#EEF1F8] ${todayColClass} flex justify-center py-2`}
          title={tooltip}
        >
          <div className="w-[78px] rounded-xl overflow-hidden border border-[#E5EAF3]">

            {/* Top Row → Day */}
            <div className="text-[10px] font-semibold uppercase py-1 bg-[#2F5DAA] text-white text-center">
              {header.dayLabel}
            </div>

            {/* Bottom Row → Date */}
            <div className="text-[13px] font-bold py-2 bg-[#F4F7FF] text-[#2F5DAA] text-center">
              {header.date}, {header.month}
            </div>

          </div>
        </div>

        {/* Right spacer */}
        <div />
      </div>

      {/* ─── Body ─── */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <table className="w-full table-fixed border-separate border-spacing-0">
          <colgroup>
            <col style={{ width: "100%" }} />
            <col style={{ width: "120px" }} />
            <col style={{ width: "40px" }} />
          </colgroup>

          <tbody>
            {rows.map((r, idx) => {
              if (!rowRefs.current[r._key]) {
                rowRefs.current[r._key] = createRef<TimeEntryRowHandle>();
              }

              return (
                <TimeEntryRowDaily
                  key={r._key}
                  ref={rowRefs.current[r._key]}
                  project={r.project}
                  initialIssue={r.issue}
                  dayCells={r.dayCells}
                  todayDate={today}
                  projects={projects}
                  pushToast={pushToast}
                  onProjectChange={(p) => {
                    if (!p) return;
                    setRows((prev) => {
                      const copy = [...prev];
                      const row = copy[idx];
                      copy[idx] = {
                        ...row,
                        project: p,
                        issue: null,
                        dayCells: row.dayCells.map((cell) => ({
                          ...cell,
                          entry: { ...(cell.entry ?? {}), projectId: p.id, issueId: null },
                        })),
                      };
                      return copy;
                    });
                  }}
                  onIssueChange={(issue) => {
                    setRows((prev) => {
                      const copy = [...prev];
                      const row = copy[idx];
                      copy[idx] = {
                        ...row,
                        issue,
                        dayCells: row.dayCells.map((cell) => ({
                          ...cell,
                          entry: { ...(cell.entry ?? {}), issueId: issue?.id ?? null },
                        })),
                      };
                      return copy;
                    });
                  }}
                  onRowDelete={() => {
                    markDirty();
                    removeRow(r._key);
                  }}
                  onDeltaMinutes={(date, delta) => {
                    markDirty();
                    setRows((prev) => [...prev]);
                    setTodayTotalMinutes((prev) => Math.max(0, prev + delta));
                  }}
                  issueWidthClass="w-full"
                  dayStatusesByDate={statusesByDay}
                  zeroHoursEnabled={zeroHoursAllowed}
                />
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ─── Log Time ─── */}
      <div className="flex-none px-5 py-3 border-t border-[#EEF1F8] bg-white">
        <button
          disabled={projectsLoading || projects.length === 0}
          onClick={addBlankRow}
          className="flex items-center gap-1.5 px-4 py-1.5 text-[12px] font-semibold
                     text-[#3B6FD4] border border-[#3B6FD4] rounded-full
                     hover:bg-[#EEF3FF] transition-colors active:scale-95
                     disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
          Log Time
        </button>
      </div>

      {/* ─── Totals ─── */}
      <div className="flex-none border-t border-[#EEF1F8]">
        <TotalsBarDaily
          dayOrder={dayOrder}
          perDay={perDayForBar}
          overallHHMM={minutesToHHMM(todayTotalMinutes)}
          shiftMinutes={data?.settings?.workdayMinutes ?? 480}
          todayDate={today}
          biometricByDay={biometricMerged}
          backendTotalsByDay={backendTotalsByDay}
          statusesByDay={statusesByDay}
        />
      </div>

      {/* ─── Approver + Save ─── */}
      <div className="flex-none border-t border-[#EEF1F8] py-3 bg-white">
        <div className="px-5 flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <ApproverBar
              employeeId={employeeId}
              projectId={activeProjectId}
              approvers={approvers}
            />
          </div>
          <SaveButton onSave={saveToday} disableSave={saving} />
        </div>
      </div>

    </div>
  </>
);
}