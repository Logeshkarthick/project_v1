// WeeklyView.tsx — Figma-accurate layout
'use client';

import {useEffect,useMemo,useRef,useState,createRef,type RefObject,} from 'react';
import TimeEntryRow, {TimeEntryRowHandle,} from '@/features/my-entries/components/TimeEntryRow';
import TotalsBar from '@/features/my-entries/forms/TotalsBar';
import type { Toast } from '@/features/my-entries/forms/Toasts';
import {projectService,logService,logQueryService} from '@/features/my-entries/services/MyEntriesService';
import { timesheetService } from '@/features/my-entries/services/TimesheetService';
import ApproverBar from '@/features/my-entries/forms/ApproverBar';
import { useApprovers } from '@/features/my-entries/hooks/useApprovers';
import { useMaxHoursPerDay } from '@/features/my-entries/hooks/useMaxHoursPerDay';
import { validateDailyHours } from '@/features/my-entries/utils/validateDailyHours';
import { useZeroHoursConfig } from '@/features/my-entries/hooks/useZeroHoursConfig';
import { validateZeroHours } from '@/features/my-entries/utils/validateZeroHours';
import {isDateAllowedForEntry} from '@/features/my-entries/utils/pastDateValidator';
import { validateLeaveHoliday } from '@/features/my-entries/utils/leaveHolidayValidator';
import {getDayColumnClass,getDayStatusTooltip,} from '@/features/my-entries/utils/timesheetStatusRules';
import { useUnlockConfig } from "@/features/my-entries/hooks/useUnlockConfig";
import {calculateUnlockExpiry,getRemainingUnlockTime,} from '@/features/my-entries/utils/unlockUtils';
import { useTimeOffResolver } from '@/features/my-entries/hooks/useTimeOffResolver';
import { validateTemplateRestriction } from '@/features/my-entries/utils/validateTemplateRestriction';
import { useTemplateRestrictConfig } from '@/features/my-entries/hooks/useTemplateRestrictConfig';
import { isPayrollEndedForDate } from '@/features/my-entries/utils/payrollSlaUtils';
import SaveButton from '@/shared/components/Buttons/SaveButton';



const pad2 = (n: number) => String(n).padStart(2, '0');
const toLocalYMD = (d: Date) =>`${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;const minutesToHHMM = (min: number) =>
  `${pad2(Math.floor((min || 0) / 60))}:${pad2((min || 0) % 60)}`;
const minutesFromEntry = (e?: { minutes?: number; logTime?: string | null }) =>
  !e
    ? 0
    : typeof e?.minutes === 'number'
    ? e.minutes
    : typeof e?.logTime === 'string'
    ? parseInt(e.logTime.split(':')[0]) * 60 +
      parseInt(e.logTime.split(':')[1] || '0', 10)
    : 0;

    const SYSTEM_PTO_KEY = (from: string, to: string) =>
  `SYSTEM_PTO_${from}_${to}`;

const SYSTEM_PERMISSION_KEY = (from: string, to: string) =>
  `SYSTEM_PERMISSION_${from}_${to}`;


const SYSTEM_HOLIDAY_KEY = (from: string, to: string) =>
  `SYSTEM_HOLIDAY_${from}_${to}`;


function dayColumnClass(
  dateISO: string,
  statusesByDay?: Record<string, string>
) {
  return getDayColumnClass(statusesByDay?.[dateISO]);
}


export function formatWeekRange(from: string, to: string): string {
  if (!from || !to) return '';

  const f = new Date(from + 'T00:00:00');
  const t = new Date(to + 'T00:00:00');

  const sameMonth =
    f.getFullYear() === t.getFullYear() &&
    f.getMonth() === t.getMonth();

  const sameYear = f.getFullYear() === t.getFullYear();

  const dayFmt = new Intl.DateTimeFormat(undefined, { day: '2-digit' });
  const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'short' });
  const fullFmt = new Intl.DateTimeFormat(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  if (sameMonth) {
    return `${dayFmt.format(f)}–${dayFmt.format(t)} ${monthFmt.format(f)} ${f.getFullYear()}`;
  }

  if (sameYear) {
    return `${dayFmt.format(f)} ${monthFmt.format(f)} – ${dayFmt.format(t)} ${monthFmt.format(t)} ${f.getFullYear()}`;
  }

  return `${fullFmt.format(f)} – ${fullFmt.format(t)}`;
}


const formatDayHeader = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return {
    weekday: d.toLocaleDateString(undefined, { weekday: 'short' }),
    day: d.getDate(),
    month: d.toLocaleDateString(undefined, { month: 'short' }),
  };
};


type UIProject = { id: string; key: string; name: string };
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
      issueDisplay?: string;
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
  plannedRow?: boolean;
  canModifyPlannedRow?: boolean;
};

export default function WeeklyView({
  data,
  refresh,
  onTotals,
  pushToast,
  showTopToolbar = true,
  approvers = [],
  biometricByDay = {},
  rangeFrom,
  rangeTo,
    leaveHolidayConfig,
    payrollEndDate,
}: {
  data: any;
  refresh?: () => void;
  onTotals: (t: any) => void;
  pushToast: (t: Toast) => void;
  showTopToolbar?: boolean;
  approvers?: { projectId: string; projectName: string; level: number; primary?: string; secondary?: string }[];
   payrollEndDate?: string | null;
  biometricByDay?: Record<string, string>;
  rangeFrom: string;
  rangeTo: string;
    leaveHolidayConfig:any;
}) {
  const days = useMemo(() => {
    const arr: string[] = [];
    let cur = new Date(`${rangeFrom}T00:00:00`);
    const end = new Date(`${rangeTo}T00:00:00`);
    while (cur <= end) {
      arr.push(toLocalYMD(cur));
      cur.setDate(cur.getDate() + 1);
    }
    return arr;
  }, [rangeFrom, rangeTo]);
  const todayDate = useMemo(() => toLocalYMD(new Date()), []);
  const [rows, setRows] = useState<RowShape[]>([]);
  const [projects, setProjects] = useState<UIProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [perDayTotals, setPerDayTotals] = useState<Record<string, number>>({});
  const [overallMinutes, setOverallMinutes] = useState(0);
  const [backendPerDay, setBackendPerDay] =useState<Record<string, { hhmm: string; minutes: number }>>({});
  const rowRefs = useRef<Record<string, RefObject<TimeEntryRowHandle>>>({});
  const initializedRef = useRef(false);
  const dirtyRef = useRef(false);
  const markDirty = () => {dirtyRef.current = true;};
  const { maxMinutes } = useMaxHoursPerDay();
const { zeroHoursAllowed } = useZeroHoursConfig();
  const unlockConfig = useUnlockConfig();

const { templateRestrictConfig } = useTemplateRestrictConfig();
  const todayISO = toLocalYMD(new Date());
const [employeeNumber, setEmployeeNumber] = useState<string>('');

useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = sessionStorage.getItem('employeeNumber') || '';
    setEmployeeNumber(stored);
  }, []);

  const timeOffMap = useTimeOffResolver(employeeNumber);

  const restrictionsByDate = data?.restrictions?.byDate ?? {};
  const statusesByDay =data?.timesheetDayStatusByDate ?? {};
  const backendTotalsByDay =data?.timesheetBackendTotalsByDate ?? {};

function hasAnyNonZeroEntry(
  dayCells: Array<{ entry?: { minutes?: number } }>
): boolean {
  return dayCells.some(c => (c.entry?.minutes ?? 0) > 0);
}

const currentProjectId = useMemo(() => {
  return rows?.[0]?.project?.id || undefined;
}, [rows]);

const { approvers: fetchedApprovers } =
  useApprovers(employeeNumber, currentProjectId);
const approversForBar = useMemo(
  () => (approvers?.length ? approvers : fetchedApprovers),
  [approvers, fetchedApprovers]
);

const getUnlockTooltip = (date: string) => {
    const status = statusesByDay?.[date];
    if (status !== 'UNLOCKED') {
      return getDayStatusTooltip(status);
    }
    let tooltip = 'Unlocked';
    const backendDay = backendPerDay?.[date];
    if (!backendDay || !backendDay.updatedAt || !unlockConfig) {
      return tooltip;
    }
    const expiry = calculateUnlockExpiry(
      backendDay.updatedAt,
      unlockConfig
    );
    const remaining = getRemainingUnlockTime(expiry);
    tooltip += ` – ${remaining.label}`;
    const reason =
      (data?.reasonsByDate && data.reasonsByDate[date]) ||
      backendDay?.reason;
    if (reason) {
      tooltip += `\nReason: ${reason}`;
    }
    return tooltip;
  };
  const computeTotalsFromRows = (src: RowShape[], dayKeys: string[]) => {
    const sums: Record<string, number> = {};
    for (const d of dayKeys) sums[d] = 0;
    let overall = 0;
    for (const r of src)
      for (const c of r.dayCells) {
        const m = minutesFromEntry(c.entry);
        sums[c.date] = (sums[c.date] ?? 0) + m;
        overall += m;
      }
    setPerDayTotals(sums);
    setOverallMinutes(overall);
  };

  useEffect(() => {
    if (dirtyRef.current) return;
    const zero: Record<string, number> = {};
    for (const d of days) zero[d] = 0;
    setPerDayTotals(zero);
    setOverallMinutes(0);
  }, [days]);

  
  const fetchedProjects = useRef(false);
  useEffect(() => {
    if (fetchedProjects.current) return;
    fetchedProjects.current = true;

    (async () => {
      try {
        setProjectsLoading(true);
        const empId =
          typeof window !== 'undefined'
            ? sessionStorage.getItem('empId') ||
              sessionStorage.getItem('employeeId') ||
              ''
            : '';

        if (!empId) {
          pushToast({
            id: timesheetService.uuid(),
            type: 'error',
            message:
              'Employee id not found in session — cannot load projects.',
          });
          return;
        }

        const raw = await projectService.getProjectsByEmployee(empId);
        const list: UIProject[] = (raw || []).map((p: any) => ({
          id: p.id,
          key:
            p.projectCode ||
            (p.projectName || '').replace(/\s+/g, '.').toUpperCase(),
          name: p.projectName || 'Unnamed Project',
        }));
        setProjects(list);
      } catch {
        pushToast({
          id: timesheetService.uuid(),
          type: 'error',
          message: 'Failed to load your projects',
        });
      } finally {
        setProjectsLoading(false);
      }
    })();
  }, [pushToast]);

  useEffect(() => {
    const defaultProj =
      projects[0] || { id: '', key: 'NO.PROJECT', name: 'Select a project' };

    if (!initializedRef.current || rows.length === 0) {
      const single: RowShape = {
        _key: timesheetService.uuid(),
        project: defaultProj,
        issue: null,
        dayCells: days.map((d) => {
          const holidayCheck = leaveHolidayConfig
            ? validateLeaveHoliday(d, leaveHolidayConfig)
            : { allowed: true };

        const off = timeOffMap[d];
const isFullDayPTO =
  off?.type === 'PTO' && off?.minutes === 480;

  
const isFullDayHoliday =
  off?.type === "HOLIDAY" && off?.minutes === 480;


const disabled =
  !holidayCheck.allowed ||
  isFullDayPTO ||
  isFullDayHoliday;



          return {
            date: d,
            disabled,
            blockedReason: holidayCheck.reason,
           entry: {
  id: null,
  projectId: defaultProj.id,
  issueId: null,
  minutes: isFullDayHoliday ? 480 : 0,
  logTime: isFullDayHoliday ? '08:00' : '00:00',
  status: 'NEW',
  note: isFullDayHoliday ? off?.label : null,
  disabled,
},
          };
        }),
        canModifyPlannedRow: data?.settings?.canModifyPlanned,
      };
      setRows([single]);
      computeTotalsFromRows([single], days);
      initializedRef.current = true;
      return;
    }

    setRows((prev) =>
      prev.map((r) => ({
        ...r,
        dayCells: r.dayCells.map((c) => {
         const slaBlocked =
  !!data?.restrictions?.byDate?.[c.date]?.blocked;

// ✅ Once disabled, always disabled
const disabled = c.disabled || slaBlocked;

if (
  c.disabled === disabled &&
  c.entry?.disabled === disabled
) {
  return c;
}

return {
  ...c,
  disabled,
  entry: c.entry
    ? { ...c.entry, disabled }
    : c.entry,
};
        }),
      }))
    );
  }, [days, projects, data?.settings?.canModifyPlanned, data?.restrictions?.byDate]);


useEffect(() => {
  let active = true;

  (async () => {
    try {
      const employeeId =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('empId') ||
            sessionStorage.getItem('employeeId') ||
            ''
          : '';

      if (!employeeId || !rangeFrom || !rangeTo || days.length === 0) return;

      const saved = await logQueryService.getByEmployeeAndRange({
        employeeId,
        from: rangeFrom,
        to: rangeTo,
      });

      if (!active) return;

      const groups = new Map<
        string,
        {
          projectId: string;
          taskId: string;
          cells: Record<string, any>;
        }
      >();

      for (const it of saved || []) {
        const key = `${it.projectId}__${it.taskId}`;
        if (!groups.has(key)) {
          groups.set(key, {
            projectId: it.projectId,
            taskId: it.taskId,
            cells: {},
          });
        }
        const dateKey = (it.logDate ?? '').slice(0, 10);
        groups.get(key)!.cells[dateKey] = it;
      }

      const built: RowShape[] = [];

      for (const [, g] of groups) {
        const proj =
          projects.find(p => p.id === g.projectId) || {
            id: g.projectId,
            key: 'PROJECT',
            name: 'Project',
          };

        built.push({
          _key: timesheetService.uuid(),
          project: proj,
          issue: { id: g.taskId, display: `TASK #${g.taskId}` },

          dayCells: days.map(d => {
            const it = g.cells[d];
            const off = timeOffMap[d];

            const holidayCheck = leaveHolidayConfig
              ? validateLeaveHoliday(d, leaveHolidayConfig)
              : { allowed: true };

            const systemBlocked =
              !holidayCheck.allowed ||
              !!data?.restrictions?.byDate?.[d]?.blocked;
              
            const isFullDayPTO = off?.type === 'PTO' && off.fullDay === true && off?.minutes === 480;
            const isHalfDayPTO = off?.type === 'PTO' && off.fullDay === false;
            const isPermission = off?.type === 'PERMISSION';
            const isFullDayHoliday =off?.type === 'HOLIDAY' && off?.minutes === 480;

            const remainingMinutes = isFullDayPTO
              ? 0
              : isHalfDayPTO
                ? 240
                : isPermission
                  ? 480 - off.minutes
                  : 480;

            const payrollBlocked = payrollEndDate
              ? isPayrollEndedForDate(d, payrollEndDate)
              : false;

const disabled =
  systemBlocked ||
  payrollBlocked ||
  isFullDayPTO ||
  isFullDayHoliday;

            const safeMinutes = it
              ? (typeof it.minutes === 'number'
                  ? it.minutes
                  : parseInt((it.logTime || '0:0').split(':')[0]) * 60 +
                    parseInt((it.logTime || '0:0').split(':')[1] || '0', 10))
              : 0;

            if (it) {
              return {
                date: d,
                disabled,
                blockedReason: payrollBlocked ? 'Payroll ended' : holidayCheck.reason,
                entry: {
                  id: it.id ?? null,
                  projectId: proj.id,
                  issueId: it.taskId,
                  minutes: safeMinutes,
                  note: it.note ?? null,
                  disabled,
                },
              };
            }

            return {
              date: d,
              disabled,
              blockedReason: payrollBlocked ? 'Payroll ended' : holidayCheck.reason,
              entry: {
                id: null,
                projectId: proj.id,
                issueId: g.taskId,
             minutes: isFullDayHoliday ? 480 : 0,
logTime: isFullDayHoliday ? '08:00' : '00:00',
note: isFullDayHoliday ? off?.label : null,
disabled,

              },
            };
          }),
        });
      }

      for (let i = built.length - 1; i >= 0; i--) {
        if (
          built[i]._key?.startsWith('SYSTEM_PTO') ||
          built[i]._key?.startsWith('SYSTEM_PERMISSION')
        ) {
          built.splice(i, 1);
        }
      }

     const ptoRow: RowShape = {
  _key: SYSTEM_PTO_KEY(rangeFrom, rangeTo),
  project: { id: 'SYSTEM', key: 'SYSTEM', name: 'System' },
  issue: { id: 'PTO', display: 'PTO' },
  plannedRow: true,
  dayCells: days.map(d => {
    const off = timeOffMap[d];
    const isPTO = off?.type === 'PTO';

    return {
      date: d,
      disabled: true,
      blockedReason: isPTO ? 'PTO applied' : undefined,
      entry: {
        minutes: isPTO ? off.minutes : 0,
        logTime: isPTO
          ? `${String(Math.floor(off.minutes / 60)).padStart(2, '0')}:${String(
              off.minutes % 60
            ).padStart(2, '0')}`
          : '00:00',
        disabled: true,
        note: isPTO ? off.label : null,
      },
    };
  }),
};
if (hasAnyNonZeroEntry(ptoRow.dayCells)) {
  built.push(ptoRow);
}

const holidayRow: RowShape = {
  _key: SYSTEM_HOLIDAY_KEY(rangeFrom, rangeTo),
  project: { id: 'SYSTEM', key: 'SYSTEM', name: 'System' },
  issue: { id: 'HOLIDAY', display: 'Holiday' },
  plannedRow: true,
  dayCells: days.map(d => {
    const off = timeOffMap[d];
    const isHoliday = off?.type === 'HOLIDAY';

    return {
      date: d,
      disabled: true,
      blockedReason: isHoliday ? off.label : undefined,
      entry: {
        minutes: isHoliday ? 480 : 0,
        logTime: isHoliday ? '08:00' : '00:00',
        disabled: true,
        note: isHoliday ? off.label : null,
      },
    };
  }),
};

if (hasAnyNonZeroEntry(holidayRow.dayCells)) {
  built.push(holidayRow);
}
      const permissionRow: RowShape = {
  _key: SYSTEM_PERMISSION_KEY(rangeFrom, rangeTo),
  project: { id: 'SYSTEM', key: 'SYSTEM', name: 'System' },
  issue: { id: 'PERMISSION', display: 'Permission' },
  plannedRow: true,
  dayCells: days.map(d => {
    const off = timeOffMap[d];
    const isPerm = off?.type === 'PERMISSION';

    return {
      date: d,
      disabled: true,
      blockedReason: isPerm ? 'Permission applied' : undefined,
      entry: {
        minutes: isPerm ? off.minutes : 0,
        logTime: isPerm
          ? `${String(Math.floor(off.minutes / 60)).padStart(2, '0')}:${String(
              off.minutes % 60
            ).padStart(2, '0')}`
          : '00:00',
        disabled: true,
        note: isPerm ? off.label : null,
      },
    };
  }),
};



if (hasAnyNonZeroEntry(permissionRow.dayCells)) {
  built.push(permissionRow);
}

      if (!dirtyRef.current && built.length > 0) {
        setRows(built);
        computeTotalsFromRows(built, days);
      }
    } catch (e) {
      console.error('[prefill-range] failed:', e);
    }
  })();

  return () => {
    active = false;
  };
}, [
  rangeFrom,
  rangeTo,
  days,
  projects,
  timeOffMap,
  leaveHolidayConfig,
  data?.restrictions?.byDate,
]);

  const patchCreatedIds = (created: Array<{
    id: string;
    employeeId: string;
    projectId: string;
    taskId: string;
    logDate: string;
    minutes: number;
    logTime: string;
    note?: string | null;
  }>) => {
    if (!created?.length) return;
    setRows((prev) => {
      const copy = prev.map((r) => ({
        ...r,
        dayCells: r.dayCells.map((c) => ({
          ...c,
          entry: { ...(c.entry || {}) },
        })),
      }));
      for (const ok of created) {
        const createdDateKey = (ok.logDate ?? '').slice(0, 10);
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
              typeof ok.minutes === 'number'
                ? ok.minutes
                : parseInt((ok.logTime || '0:0').split(':')[0]) * 60 +
                  parseInt((ok.logTime || '0:0').split(':')[1] || '0', 10);
            entry.id = ok.id;
            entry.minutes = m;
            entry.note = ok.note ?? null;
            entry.logTime = ok.logTime;
            entry.prevMinutes = m;
            entry.prevNote = ok.note ?? null;
            if (!entry.issueId) entry.issueId = ok.taskId;
            cell.entry = entry;
          }
        }
      }
      computeTotalsFromRows(copy, days);
      return copy;
    });
  };

  const [saving, setSaving] = useState(false);
  const saveWeek = async () => {
    try {
      setSaving(true);
      const employeeId =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('empId') ||
            sessionStorage.getItem('employeeId') ||
            ''
          : '';
      if (!employeeId) {
        pushToast({
          id: timesheetService.uuid(),
          type: 'error',
          message: 'Employee id not found in session',
        });
        return;
      }
    for (const r of rows) {
if (
  r._key?.startsWith('SYSTEM_PTO') ||
  r._key?.startsWith('SYSTEM_PERMISSION') ||
  r._key?.startsWith('SYSTEM_HOLIDAY')
) {
  continue;
}

  for (const c of r.dayCells) {
    if (c.disabled && c.blockedReason) {
      pushToast({
        id: timesheetService.uuid(),
        type: 'error',
        message: c.blockedReason,
      });
      return;
    }
  }
}

for (const day of days) {
  const minutesForDay = rows.reduce((sum, row) => {
    const cell = row.dayCells.find(c => c.date === day);
    return sum + (cell?.entry?.minutes ?? 0);
  }, 0);

  const error = validateZeroHours(minutesForDay, zeroHoursAllowed);
  if (error) {
    pushToast({
      id: timesheetService.uuid(),
      type: 'error',
      message: error,
    });
    return;
  }
}

for (const day of days) {
  const minutesForDay = rows.reduce((sum, r) => {
    const cell = r.dayCells.find(c => c.date === day);
    return sum + (cell?.entry?.minutes ?? 0);
  }, 0);

  const error = validateDailyHours(minutesForDay, maxMinutes);
  if (error) {
    pushToast({
      id: timesheetService.uuid(),
      type: 'error',
      message: error,
    });
    return;
  }
}

  for (const row of rows) {
    const templateId = row.issue?.templateId ?? null;
    const templateName = row.issue?.templateName ?? null;

    const err = validateTemplateRestriction(
      templateId,
      templateName,
      templateRestrictConfig
    );

    if (err) {
      pushToast({
        id: timesheetService.uuid(),
        type: 'error',
        message: err,
      });
      return;
    }
  }

const creates: any[] = [];
const updates: any[] = [];

// collect changes FIRST
for (const r of rows) {
  const chunk =
    rowRefs.current[r._key]?.current?.collectChanges(employeeId);

  if (chunk) {
    creates.push(...chunk.creates);
    updates.push(...chunk.updates);
  }
}

// ✅ now filter
const validCreates = creates.filter(
  (c) => (c.minutes ?? 0) > 0
);

const validUpdates = updates;

if (!validCreates.length && !validUpdates.length) {
  pushToast({
    id: timesheetService.uuid(),
    type: 'error',
    message: 'No time entries to save',
  });
  return;
}

// ✅ API WILL NOW BE CALLED
const resp = await logService.saveMixed({
  creates: validCreates,
  updates: validUpdates,
});

      let createdArr: any[] = Array.isArray(resp?.created) ? resp.created : [];
      let updatedArr: any[] = Array.isArray(resp?.updated) ? resp.updated : [];
      let createErrArr: any[] = Array.isArray(resp?.createErrors)
        ? resp.createErrors
        : [];
      let updateErrArr: any[] = Array.isArray(resp?.updateErrors)
        ? resp.updateErrors
        : [];

      const isNotFoundMessage = (msg?: string) =>
        !!msg &&
        (msg.toLowerCase().includes('not found') ||
          msg.includes('"status":404') ||
          msg.includes(' 404]'));
      const nf = updateErrArr.filter((e: any) => isNotFoundMessage(e?.message));
      if (nf.length > 0) {
        const fallbackCreates = nf.map((e: any) => e?.item).filter(Boolean);
        if (fallbackCreates.length > 0) {
          try {
            const fbResp = await (logService as any).logTimes(fallbackCreates);
            const fbOk = Array.isArray(fbResp?.ok) ? fbResp.ok : [];
            const fbErrors = Array.isArray(fbResp?.errors) ? fbResp.errors : [];
            updatedArr = [...updatedArr, ...fbOk];
            const handled = new Set(
              nf.map((e: any) => (typeof e?.id === 'string' ? e.id : ''))
            );
            updateErrArr = updateErrArr.filter((e: any) => !handled.has(e?.id));
            createErrArr = [...createErrArr, ...fbErrors];
            patchCreatedIds(fbOk);
          } catch (fbErr) {
            console.error('[saveWeek] Fallback create failed:', fbErr);
          }
        }
      }

      const okCount = (createdArr?.length || 0) + (updatedArr?.length || 0);
      const errCount = (createErrArr?.length || 0) + (updateErrArr?.length || 0);
      if (okCount > 0)
        pushToast({
          id: timesheetService.uuid(),
          type: 'success',
          message: 'Time Logged Successfully',
        });
      if (errCount > 0) {
        console.error('[bulk-errors]', {
          creates: createErrArr,
          updates: updateErrArr,
        });
        pushToast({
          id: timesheetService.uuid(),
          type: 'error',
          message: `Failed ${errCount} item(s). ${
            createErrArr[0]?.message ||
            updateErrArr[0]?.message ||
            'See console for details.'
          }`,
        });
      }

      try {
        const from = rangeFrom,
          to = rangeTo;
        const map = await timesheetService.getRangeTotalsAndStatus(
          employeeId,
          from,
          to
        );
        const totals: Record<string, { hhmm: string; minutes: number }> = {};
        const statuses: Record<string, string> = {};
        for (const d of days) {
          const it = map[d];
          if (it) {
            totals[d] = { hhmm: it.hhmm, minutes: it.minutes };
            if (it.status) statuses[d] = it.status;
          } else totals[d] = { hhmm: '00:00', minutes: 0 };
        }
        setBackendPerDay(totals);
      } catch {
      }
    } catch (e) {
      console.error(e);
      pushToast({
        id: timesheetService.uuid(),
        type: 'error',
        message: 'Save failed — see console',
      });
    } finally {
      setSaving(false);
    }
  };
    const perDayForBar = useMemo(() => {
    const obj: Record<string, { hhmm: string; minutes: number }> = {};
    for (const d of days) {
      const m = perDayTotals[d] ?? 0;
      obj[d] = { hhmm: minutesToHHMM(m), minutes: m };
    }
    return obj;
  }, [perDayTotals, days]);

 const ptoDates = useMemo(() => {
  const dates: string[] = [];
  for (const r of rows) {
    if (!r._key?.startsWith('SYSTEM_PTO')) continue;
    for (const c of r.dayCells) {
      if ((c.entry?.minutes ?? 0) > 0) {
        dates.push(c.date);
      }
    }
  }
  return dates;
}, [rows]);

  const overallHHMM = minutesToHHMM(overallMinutes);
  const addBlankRow = () => {
  markDirty();

  if (projects.length === 0) {
    pushToast({
      id: timesheetService.uuid(),
      type: 'error',
      message: 'No projects available — cannot add a row yet.',
    });
    return;
  }

  const defaultProj = projects[0];

  const blank: RowShape = {
    _key: timesheetService.uuid(),
    project: defaultProj,
    issue: null,
    dayCells: days.map(d => {
      const holidayCheck = leaveHolidayConfig
        ? validateLeaveHoliday(d, leaveHolidayConfig)
        : { allowed: true };

      const slaBlocked = !!data?.restrictions?.byDate?.[d]?.blocked;

const off = timeOffMap[d];
const isFullDayPTO =
  off?.type === 'PTO' && off?.minutes === 480;

const isFullDayHoliday =
  off?.type === 'HOLIDAY' && off?.minutes === 480;

const disabled =
  slaBlocked ||
  !holidayCheck.allowed ||
  isFullDayPTO ||
  isFullDayHoliday;



      return {
        date: d,
        disabled,
      blockedReason: isFullDayHoliday
  ? off?.label
  : holidayCheck.reason,
        entry: {
          id: null,
          projectId: defaultProj.id,
          issueId: null,
          status: 'NEW',
          disabled,
          minutes: isFullDayHoliday ? 480 : 0,
logTime: isFullDayHoliday ? '08:00' : '00:00',
note: isFullDayHoliday ? off?.label : null,
        },
      };
    }),
    canModifyPlannedRow: data?.settings?.canModifyPlanned,
  };

  setRows(prev => [...prev, blank]);
};

// ─── WEEKLY VIEW JSX ────────────────────────────────────────────────────────
return (
  <div className="flex flex-col h-full min-h-0 rounded-2xl overflow-hidden bg-white border border-[#E8EDF5] shadow-[0_2px_12px_rgba(0,0,0,0.06)]">

    {/* ─── Top Toolbar ─── */}
    {showTopToolbar && (
      <div className="flex-none flex items-center justify-between px-5 py-3 border-b border-[#EEF1F8] bg-white">
        <div className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span className="text-sm font-bold text-gray-700 tabular-nums">{overallHHMM}</span>
        </div>

        <div className="flex items-center gap-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="1.8">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="text-xs font-semibold text-gray-600">
            {formatWeekRange(rangeFrom, rangeTo)}
          </span>
        </div>

        <button className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="21" y1="4" x2="14" y2="4" />
            <line x1="10" y1="4" x2="3" y2="4" />
            <line x1="21" y1="12" x2="12" y2="12" />
            <line x1="8" y1="12" x2="3" y2="12" />
            <line x1="21" y1="20" x2="16" y2="20" />
            <line x1="12" y1="20" x2="3" y2="20" />
          </svg>
        </button>
      </div>
    )}

    {/* ─── Scroll Area ─── */}
    <div className="flex-1 min-h-0 overflow-x-auto">
      <div className="min-w-max flex flex-col h-full">

        <div className="flex-1 min-h-0 overflow-y-auto">
          <table className="table-fixed border-separate border-spacing-0">
            <colgroup>
              <col style={{ width: '460px' }} />
              {days.map(d => <col key={d} style={{ width: '102px' }} />)}
              <col style={{ width: '36px' }} />
            </colgroup>

            <thead>
              <tr>
                <th className="table-fixed px-5 py-3 text-left text-[15px] font-semibold sticky left-0 z-30 bg-white border-b border-[#EEF1F8]">
                  Project &amp; Issue
                </th>

                {days.map(d => {
                  const { weekday, day, month } = formatDayHeader(d);
                  const isToday = d === todayDate;

                  return (
                    <th
                      key={d}
                      className={[
                        "text-center border-b border-[#EEF1F8] py-2",
                        // ── Today: same gradient + framing borders as body cells ──
                        isToday
                          ? "bg-[linear-gradient(180deg,#E6EEFF_0%,#F0F5FF_50%,#E6EEFF_100%)] border-l border-r border-[#C7D7F5]"
                          : "",
                      ].join(" ")}
                    >
                      {/* Date pill */}
                      <div
                        className={[
                          "w-[78px] mx-auto rounded-xl overflow-hidden",
                          // ── Today: blue pill border; others: subtle gray ──
                          isToday
                            ? "border border-[#4C6FBB] shadow-[0_2px_8px_rgba(76,111,187,0.18)]"
                            : "border border-[#E5EAF3]",
                        ].join(" ")}
                      >
                        {/* Top row → Weekday */}
                        <div
                          className={[
                            "text-[10px] font-semibold uppercase py-1 tracking-wide",
                            isToday
                              ? "bg-[#2F5DAA] text-white"
                              : "bg-[#E9EEFF] text-[#5B6B8C]",
                          ].join(" ")}
                        >
                          {weekday}
                        </div>

                        {/* Bottom row → Date */}
                        <div
                          className={[
                            "text-[13px] font-bold py-2",
                            isToday
                              ? "bg-[#EEF3FF] text-[#2F5DAA]"
                              : "bg-white text-[#2D3748]",
                          ].join(" ")}
                        >
                          {day}, {month}
                        </div>
                      </div>
                    </th>
                  );
                })}

                <th className="border-b border-[#EEF1F8]" />
              </tr>
            </thead>

            <tbody>
              {rows.map((r, idx) => (
                <TimeEntryRow
                  key={r._key}
                  ref={rowRefs.current[r._key] || (rowRefs.current[r._key] = createRef())}
                  project={r.project}
                  initialIssue={r.issue}
                  dayCells={r.dayCells}
                  projects={projects}
                  pushToast={pushToast}
                  dayStatusesByDate={statusesByDay}
                  todayDate={todayDate}
                  zeroHoursEnabled={zeroHoursAllowed}
                  onProjectChange={(p) => {
                    if (!p) return;
                    markDirty();
                    setRows(prev => {
                      const copy = [...prev];
                      copy[idx] = { ...copy[idx], project: p };
                      return copy;
                    });
                  }}
                  onRowDelete={() => {
                    markDirty();
                    setRows(prev => prev.filter(x => x._key !== r._key));
                  }}
                  onDeltaMinutes={(date, delta) => {
                    markDirty();
                    setPerDayTotals(prev => ({
                      ...prev,
                      [date]: Math.max(0, (prev[date] ?? 0) + delta),
                    }));
                    setOverallMinutes(prev => Math.max(0, prev + delta));
                  }}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex-none bg-white border-t border-[#EEF1F8]">
          <table className="table-fixed border-separate border-spacing-0 py-1">
            <colgroup>
              <col style={{ width: '450px' }} />
              {days.map(d => <col key={d} style={{ width: '104px' }} />)}
              <col style={{ width: '36px' }} />
            </colgroup>
            <tbody>
              <TotalsBar
                dayOrder={days}
                perDay={perDayForBar}
                overallHHMM={overallHHMM}
                shiftMinutes={data?.settings?.workdayMinutes ?? 480}
                todayDate={todayDate}
                ptoDates={ptoDates}
                biometricByDay={biometricByDay}
                statusesByDay={statusesByDay}
                backendTotalsByDay={backendPerDay}
              />
            </tbody>
          </table>
        </div>

      </div>
    </div>

    {/* Log Time */}
    <div className="flex-none border-t border-[#EEF1F8] bg-white px-5 py-3">
      <button
        onClick={addBlankRow}
        className="flex items-center gap-1.5 px-4 py-1.5 text-[12px] font-semibold
                   text-[#3B6FD4] border border-[#3B6FD4] rounded-full hover:bg-[#EEF3FF]"
      >
        + Log Time
      </button>
    </div>

    {/* Approver + Save */}
    <div className="flex-none border-t border-[#EEF1F8] py-3 bg-white">
      <div className="px-5 flex items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <ApproverBar approvers={approversForBar} />
        </div>
        <SaveButton onSave={saveWeek} disableSave={saving} />
      </div>
    </div>

  </div>
);
}