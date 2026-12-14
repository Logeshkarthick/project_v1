// src/views/settings/sla/SLAView.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import ConfirmDialog from '@/features/settings/sla_management/forms/ConfirmDialog';
import SelectInputSLA from '@/features/settings/sla_management/forms/SelectInputSLA';
import ToggleSwitch from '@/features/settings/sla_management/forms/ToggleSwitch';
import TimesheetSLA from '@/features/settings/sla_management/components/TimesheetSLA';
import ApprovalSLA from '@/features/settings/sla_management/components/ApprovalSLA';
import PayrollSLA from '@/features/settings/sla_management/components/PayrollSLA';
import { slaService } from '@/features/settings/sla_management/services/slaService';
import {
  TSFrequency,
  TimesheetSlaUpsertRequest,
  ApprovalSlaUpsertRequest,
  PayrollSlaUpsertRequest,
  SlaUpsertAllRequest,
  DayOfWeekUI,
} from '@/features/settings/sla_management/types/sla';
import {
  uiDayToJavaEnum,
  uiToApiTsTimeframe,
  approvalTimeframeFromTs,
  numberOrEomToEndDayApi,
  toInt,
  isValidTime,
  normalizeTimeToHHmm,
  labelToAnchor,
  anchorToUiLabel,
  toHHmmFromAny,
} from '@/features/settings/sla_management/utils/slaMappings';
import { SLA_MESSAGES } from '@/constants/SettingsConstants';
import { showToast } from '@/features/settings/sla_management/forms/toast';
import SaveButton from '@/features/settings/sla_management/forms/SaveButton';
import AuditLog from '@/features/settings/sla_management/components/AuditLog';

type SLAViewProps = {
  onDirtyChange?: (dirty: boolean) => void; // NEW
};

const DEFAULT_REGIONS = ['IN'];
const CREATED_BY_DEFAULT = 'admin@company.com';
const FIXED_SEQUENTIAL_ENFORCED = true;
const FIXED_USE_HRMS_DEFAULT = false;
const ALWAYS_DRY_RUN = false;

export default function SLAView({ onDirtyChange }: SLAViewProps) {
  const [enabled, setEnabled] = useState(true);
  const [cancelConfirm, setCancelConfirm] = useState(false);

  const [tsFrequency, setTsFrequency] = useState<TSFrequency>('Weekly');
  const [startTime, setStartTime] = useState<string>('00:00');
  const [endTime, setEndTime] = useState<string>('23:45');
  const [startDayOfWeek, setStartDayOfWeek] = useState<DayOfWeekUI>('Sunday');
  const [endDayOfWeek, setEndDayOfWeek] = useState<DayOfWeekUI>('Sunday');
  const [startDom, setStartDom] = useState<string>('01');
  const [endDom, setEndDom] = useState<string>('28');
  const [startMonth, setStartMonth] = useState<string>('01');
  const [endMonth, setEndMonth] = useState<string>('02');

  const [maxLevels, setMaxLevels] = useState<string>('4');
  const [levelUi, setLevelUiState] = useState<
    Record<1 | 2 | 3 | 4 | 5, { startsAfter: string; endsAfterDays: string; deadlineAt: string }>
  >({
    1: { startsAfter: 'Timesheet SLA end date', endsAfterDays: '1', deadlineAt: '23:45' },
    2: { startsAfter: 'L1 end date', endsAfterDays: '2', deadlineAt: '23:45' },
    3: { startsAfter: 'L2 end date', endsAfterDays: '2', deadlineAt: '23:45' },
    4: { startsAfter: 'L3 end date', endsAfterDays: '2', deadlineAt: '23:45' },
    5: { startsAfter: 'L4 end date', endsAfterDays: '2', deadlineAt: '23:45' },
  });

  const setLevelUi = (
    i: 1 | 2 | 3 | 4 | 5,
    v: { startsAfter: string; endsAfterDays: string; deadlineAt: string }
  ) => setLevelUiState((prev) => ({ ...prev, [i]: v }));

  const [endDayDisplay, setEndDayDisplay] = useState<string>('EOM');
  const [endsAfterDays, setEndsAfterDays] = useState<string>('1');
  const [deadline, setDeadline] = useState<string>('23:45');

  // NEW: keep a snapshot to detect "dirty" state
  const [initialSnapshot, setInitialSnapshot] = useState<any | null>(null);

  // Helper to create a comparable snapshot (use only serializable state)
  const buildSnapshot = (src?: {
    enabled?: boolean;
    tsFrequency?: TSFrequency;
    startTime?: string;
    endTime?: string;
    startDayOfWeek?: DayOfWeekUI;
    endDayOfWeek?: DayOfWeekUI;
    startDom?: string;
    endDom?: string;
    startMonth?: string;
    endMonth?: string;
    maxLevels?: string;
    levelUi?: Record<1 | 2 | 3 | 4 | 5, { startsAfter: string; endsAfterDays: string; deadlineAt: string }>;
    endDayDisplay?: string;
    endsAfterDays?: string;
    deadline?: string;
  }) => ({
    enabled: src?.enabled ?? enabled,
    tsFrequency: src?.tsFrequency ?? tsFrequency,
    startTime: src?.startTime ?? startTime,
    endTime: src?.endTime ?? endTime,
    startDayOfWeek: src?.startDayOfWeek ?? startDayOfWeek,
    endDayOfWeek: src?.endDayOfWeek ?? endDayOfWeek,
    startDom: src?.startDom ?? startDom,
    endDom: src?.endDom ?? endDom,
    startMonth: src?.startMonth ?? startMonth,
    endMonth: src?.endMonth ?? endMonth,
    maxLevels: src?.maxLevels ?? maxLevels,
    // Normalize levelUi keys order
    levelUi: src?.levelUi ?? {
      1: levelUi[1],
      2: levelUi[2],
      3: levelUi[3],
      4: levelUi[4],
      5: levelUi[5],
    },
    endDayDisplay: src?.endDayDisplay ?? endDayDisplay,
    endsAfterDays: src?.endsAfterDays ?? endsAfterDays,
    deadline: src?.deadline ?? deadline,
  });

  const deepEqual = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);

  useEffect(() => {
    (async () => {
      try {
        const [tsList, apList, pyList] = await Promise.all([
          slaService.getTimesheetByRegions(DEFAULT_REGIONS),
          slaService.getApprovalByRegions(DEFAULT_REGIONS),
          slaService.getPayrollByRegions(DEFAULT_REGIONS),
        ]);

        // Prepare local values; then set state; then set snapshot using these same values
        let nextEnabled = true;

        // Defaults before applying API
        let nextTsFrequency: TSFrequency = 'Weekly';
        let nextStartTime = '00:00';
        let nextEndTime = '23:45';
        let nextStartDOW: DayOfWeekUI = 'Sunday';
        let nextEndDOW: DayOfWeekUI = 'Sunday';
        let nextStartDom = '01';
        let nextEndDom = '28';
        let nextStartMonth = '01';
        let nextEndMonth = '02';

        let nextMaxLevels = '4';
        let nextLevelUi: Record<
          1 | 2 | 3 | 4 | 5,
          { startsAfter: string; endsAfterDays: string; deadlineAt: string }
        > = {
          1: { startsAfter: 'Timesheet SLA end date', endsAfterDays: '1', deadlineAt: '23:45' },
          2: { startsAfter: 'L1 end date', endsAfterDays: '2', deadlineAt: '23:45' },
          3: { startsAfter: 'L2 end date', endsAfterDays: '2', deadlineAt: '23:45' },
          4: { startsAfter: 'L3 end date', endsAfterDays: '2', deadlineAt: '23:45' },
          5: { startsAfter: 'L4 end date', endsAfterDays: '2', deadlineAt: '23:45' },
        };

        let nextEndDayDisplay = 'EOM';
        let nextEndsAfterDays = '1';
        let nextDeadline = '23:45';

        // TIMESHEET
        let uiTimesheetEndLabel = `Timesheet SLA (${nextTsFrequency}) end date`;
        const ts = tsList?.[0];
        if (ts) {
          const tf: TSFrequency =
            ts.frequency === 'DAILY'
              ? 'Daily'
              : ts.frequency === 'WEEKLY'
              ? 'Weekly'
              : ts.frequency === 'MONTHLY_STANDARD'
              ? 'Monthly - Standard'
              : 'Monthly - Cross';

          nextTsFrequency = tf;
          nextEnabled = Boolean(ts.active);
          nextStartTime = ts.startsAt || '00:00';

          const endFallback = tf === 'Monthly - Cross' ? '00:00' : '23:45';
          nextEndTime = normalizeTimeToHHmm(ts.endsAt, endFallback);

          if (tf === 'Weekly') {
            nextStartDOW = (ts.startDayOfWeek?.toUpperCase() as DayOfWeekUI) ?? 'Sunday';
            nextEndDOW = (ts.endDayOfWeek?.toUpperCase() as DayOfWeekUI) ?? 'Sunday';
          }
          if (tf === 'Monthly - Standard' || tf === 'Monthly - Cross') {
            nextStartDom = String(ts.startDayOfMonth ?? '01').padStart(2, '0');
            nextEndDom = String(ts.endDayOfMonth ?? '28').padStart(2, '0');
          }
          if (tf === 'Monthly - Cross') {
            nextStartMonth = String(ts.startMonth ?? '01').padStart(2, '0');
            nextEndMonth = String(ts.endMonth ?? '02').padStart(2, '0');
          }
          uiTimesheetEndLabel = `Timesheet SLA (${tf}) end date`;
        }

        // APPROVAL
        const ap = apList?.[0];
        if (ap) {
          if (ap.maxApproverLevel) nextMaxLevels = String(ap.maxApproverLevel);

          const toUiLevel = (
            i: 1 | 2 | 3 | 4 | 5,
            src?: {
              startsAfter?: 'TIMESHEET_END' | 'L1_END' | 'L2_END' | 'L3_END' | 'L4_END' | 'PAYROLL_END';
              endsAfterDays?: number;
              deadlineAt?: string;
            }
          ) => {
            if (!src) return;
            const friendlyLabel = anchorToUiLabel(
              (src.startsAfter as any) ?? (i === 1 ? 'TIMESHEET_END' : (`L${i - 1}_END` as any)),
              uiTimesheetEndLabel
            );
            nextLevelUi[i] = {
              startsAfter: friendlyLabel,
              endsAfterDays: String(src.endsAfterDays ?? (i === 1 ? '1' : '2')),
              deadlineAt: normalizeTimeToHHmm(src.deadlineAt, '23:45'),
            };
          };

          toUiLevel(1, ap.l1);
          toUiLevel(2, ap.l2);
          toUiLevel(3, ap.l3);
          toUiLevel(4, ap.l4);
          toUiLevel(5, ap.l5);
        }

        // PAYROLL
        const py = pyList?.[0];
        if (py) {
          nextEndDayDisplay =
            py.endDay === 'EOM' ? 'EOM' : String(parseInt(py.endDay.replace('DAY_', ''), 10));
          nextEndsAfterDays = String(py.approvalEndsAfterDays ?? 1);
          nextDeadline = toHHmmFromAny(py.approvalDeadlineAt, '23:45');
        }

        // Apply to state
        setEnabled(nextEnabled);
        setTsFrequency(nextTsFrequency);
        setStartTime(nextStartTime);
        setEndTime(nextEndTime);
        setStartDayOfWeek(nextStartDOW);
        setEndDayOfWeek(nextEndDOW);
        setStartDom(nextStartDom);
        setEndDom(nextEndDom);
        setStartMonth(nextStartMonth);
        setEndMonth(nextEndMonth);
        setMaxLevels(nextMaxLevels);
        setLevelUiState(nextLevelUi);
        setEndDayDisplay(nextEndDayDisplay);
        setEndsAfterDays(nextEndsAfterDays);
        setDeadline(nextDeadline);

        // Initialize snapshot once data is loaded
        setInitialSnapshot(
          buildSnapshot({
            enabled: nextEnabled,
            tsFrequency: nextTsFrequency,
            startTime: nextStartTime,
            endTime: nextEndTime,
            startDayOfWeek: nextStartDOW,
            endDayOfWeek: nextEndDOW,
            startDom: nextStartDom,
            endDom: nextEndDom,
            startMonth: nextStartMonth,
            endMonth: nextEndMonth,
            maxLevels: nextMaxLevels,
            levelUi: nextLevelUi,
            endDayDisplay: nextEndDayDisplay,
            endsAfterDays: nextEndsAfterDays,
            deadline: nextDeadline,
          })
        );

        // Tell parent: no changes after initial load
        onDirtyChange?.(false);
      } catch (e) {
        console.error('Failed to load SLA configs', e);
        // In failure case, still ensure parent doesn't get stuck thinking it's dirty
        onDirtyChange?.(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const timesheetEndLabel = useMemo(() => `Timesheet SLA (${tsFrequency}) end date`, [tsFrequency]);

  function validate(): string | null {
    if (!['1', '2', '3', '4', '5'].includes(maxLevels))
      return 'Maximum approver level must be between 1 and 5.';

    const times = [
      startTime,
      endTime,
      deadline,
      levelUi[1].deadlineAt,
      levelUi[2].deadlineAt,
      levelUi[3].deadlineAt,
      levelUi[4].deadlineAt,
      levelUi[5].deadlineAt,
    ].filter(Boolean) as string[];

    for (const t of times) {
      if (!isValidTime(t)) return `Invalid time format: ${t}. Use HH:MM or HH:MM:SS (24h).`;
    }

    if (tsFrequency === 'Monthly - Standard' || tsFrequency === 'Monthly - Cross') {
      const s = parseInt(startDom, 10),
        e = parseInt(endDom, 10);
      if (!(s >= 1 && s <= 31)) return 'Start day of month must be 1..31';
      if (!(e >= 1 && e <= 31)) return 'End day of month must be 1..31';
    }

    if (tsFrequency === 'Monthly - Cross') {
      const sm = parseInt(startMonth, 10),
        em = parseInt(endMonth, 10);
      if (!(sm >= 1 && sm <= 12)) return 'Start month must be 01..12';
      if (!(em >= 1 && em <= 12)) return 'End month must be 01..12';
    }
    return null;
  }

  // NEW: recompute and emit dirty on any relevant change
  useEffect(() => {
    if (!initialSnapshot) {
      onDirtyChange?.(false);
      return;
    }
    const currentSnapshot = buildSnapshot();
    const isDirty = !deepEqual(initialSnapshot, currentSnapshot);
    onDirtyChange?.(isDirty);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    enabled,
    tsFrequency,
    startTime,
    endTime,
    startDayOfWeek,
    endDayOfWeek,
    startDom,
    endDom,
    startMonth,
    endMonth,
    maxLevels,
    levelUi,
    endDayDisplay,
    endsAfterDays,
    deadline,
    initialSnapshot,
  ]);

  async function onSave() {
    const err = validate();
    if (err) {
      showToast('error', err);
      return;
    }

    const startTimeNorm = normalizeTimeToHHmm(startTime, '00:00');
    const endFallback = tsFrequency === 'Monthly - Cross' ? '00:00' : '23:45';
    const endTimeNorm = normalizeTimeToHHmm(endTime, endFallback);
    const deadlineNorm = normalizeTimeToHHmm(deadline, '23:45');

    const l1Deadline = normalizeTimeToHHmm(levelUi[1]?.deadlineAt, '23:45');
    const l2Deadline = normalizeTimeToHHmm(levelUi[2]?.deadlineAt, '23:45');
    const l3Deadline = normalizeTimeToHHmm(levelUi[3]?.deadlineAt, '23:45');
    const l4Deadline = normalizeTimeToHHmm(levelUi[4]?.deadlineAt, '23:45');
    const l5Deadline = normalizeTimeToHHmm(levelUi[5]?.deadlineAt, '23:45');

    const [sh, sm] = startTimeNorm.split(':').map((x) => parseInt(x, 10));
    const [eh, em] = endTimeNorm.split(':').map((x) => parseInt(x, 10));

    const tsPayload: TimesheetSlaUpsertRequest = {
      active: enabled,
      timeframe: uiToApiTsTimeframe(tsFrequency),
      startsAt: startTimeNorm,
      endsAt: endTimeNorm,
      hourStart: Number.isFinite(sh) ? sh : 0,
      hourEnd: Number.isFinite(eh) ? eh : tsFrequency === 'Monthly - Cross' ? 0 : 23,
      minuteStart: Number.isFinite(sm) ? sm : 0,
      minuteEnd: Number.isFinite(em) ? em : tsFrequency === 'Monthly - Cross' ? 0 : 45,
      startDayOfWeek: tsFrequency === 'Weekly' ? (uiDayToJavaEnum(startDayOfWeek) as any) : undefined,
      endDayOfWeek: tsFrequency === 'Weekly' ? (uiDayToJavaEnum(endDayOfWeek) as any) : undefined,
      startDayOfMonth:
        tsFrequency === 'Monthly - Standard' || tsFrequency === 'Monthly - Cross'
          ? toInt(startDom) ?? 1
          : undefined,
      endDayOfMonth:
        tsFrequency === 'Monthly - Standard' || tsFrequency === 'Monthly - Cross'
          ? toInt(endDom) ?? 28
          : undefined,
      startMonth: tsFrequency === 'Monthly - Cross' ? toInt(startMonth) ?? 1 : undefined,
      endMonth: tsFrequency === 'Monthly - Cross' ? toInt(endMonth) ?? 2 : undefined,
      defaulted: false,
      regionCodes: DEFAULT_REGIONS,
      createdBy: CREATED_BY_DEFAULT,
    };

    const max = Math.min(5, Math.max(1, Number(maxLevels) || 1));
    const toRule = (label: string, days: string, time: string) => ({
      startsAfter: labelToAnchor(label),
      endsAfterDays: toInt(days) ?? 0,
      deadlineAt: normalizeTimeToHHmm(time, '23:45'),
    });

    const apPayload: ApprovalSlaUpsertRequest = {
      active: enabled,
      timeframe: approvalTimeframeFromTs(tsFrequency),
      maxApproverLevel: max,
      l1: toRule(
        levelUi[1]?.startsAfter ?? timesheetEndLabel,
        levelUi[1]?.endsAfterDays ?? '1',
        l1Deadline
      ),
      l2:
        max >= 2
          ? toRule(levelUi[2]?.startsAfter ?? 'L1 end date', levelUi[2]?.endsAfterDays ?? '2', l2Deadline)
          : undefined,
      l3:
        max >= 3
          ? toRule(levelUi[3]?.startsAfter ?? 'L2 end date', levelUi[3]?.endsAfterDays ?? '2', l3Deadline)
          : undefined,
      l4:
        max >= 4
          ? toRule(levelUi[4]?.startsAfter ?? 'L3 end date', levelUi[4]?.endsAfterDays ?? '2', l4Deadline)
          : undefined,
      l5:
        max >= 5
          ? toRule(levelUi[5]?.startsAfter ?? 'L4 end date', levelUi[5]?.endsAfterDays ?? '2', l5Deadline)
          : undefined,
      sequentialEnforced: FIXED_SEQUENTIAL_ENFORCED,
      regionCodes: DEFAULT_REGIONS,
      createdBy: CREATED_BY_DEFAULT,
    };

    const pyPayload: PayrollSlaUpsertRequest = {
      active: enabled,
      regionCodes: DEFAULT_REGIONS,
      endDay: numberOrEomToEndDayApi(endDayDisplay),
      approvalStartsAfter: 'PAYROLL_END',
      approvalEndsAfterDays: toInt(endsAfterDays) ?? 1,
      approvalDeadlineAt: deadlineNorm,
      useHRMSDefault: FIXED_USE_HRMS_DEFAULT,
      createdBy: CREATED_BY_DEFAULT,
    };

    const payload: SlaUpsertAllRequest = {
      timesheet: tsPayload,
      approval: apPayload,
      payroll: pyPayload,
      dryRun: ALWAYS_DRY_RUN,
    };

    try {
      const resp = await slaService.upsertAll(payload);
      showToast('success', resp?.message || SLA_MESSAGES.CONFIG_SAVED);

      // After successful save, refresh the baseline so it's no longer "dirty"
      const newSnapshot = buildSnapshot();
      setInitialSnapshot(newSnapshot);
      onDirtyChange?.(false);
    } catch (e: any) {
      showToast('error', e?.message ?? 'Failed to save configuration');
    }
  }

  return (
    <div className="h-full min-h-0 flex flex-col overflow-hidden pl-5" style={{ background: 'var(--sla-page-bg)' }}>
      {/* Scrollable content */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto transition-opacity duration-200 ${
          enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'
        }`}
      >
        {/* Header aligned to same container width as tabs */}
        <div className="w-full">
          <div
            className="mx-auto"
            style={{
              maxWidth: 'var(--settings-max-w)',
              paddingLeft: 'var(--settings-hpad)',
              paddingRight: 'var(--settings-hpad)',
            }}
          >
            <div className="flex items-center justify-between pt-5 pb-3">
              <h2 className="text-base font-semibold leading-tight" style={{ color: 'black' }}>
                Time Sheet SLA
              </h2>

              <div className="flex items-center gap-3">
                <span className="text-sm font-medium" style={{ color: 'black' }}>
                  Enable
                </span>
                <ToggleSwitch
                  checked={enabled}
                  onChange={setEnabled}
                  label="Enable all SLA settings"
                  size="md"
                  variant="indigo"
                />
              </div>
            </div>
             <div className="border-b border-slate-200" />
          </div>
        </div>

        {/* Body aligned to same container */}
        <div
          className="mx-auto pb-6 space-y-6"
          style={{
            maxWidth: 'var(--settings-max-w)',
            paddingLeft: 'var(--settings-hpad)',
            paddingRight: 'var(--settings-hpad)',
          }}
        >
          {/* Small inline control row */}
          <div className="flex items-center gap-4 pt-5">
            <p className="text-sm font-medium" style={{ color: 'black' }}>
              Maximum Time Sheet Approver Level for each Role
            </p>

            <div className="w-[90px]">
              <SelectInputSLA
                label=""
                value={maxLevels}
                options={Array.from({ length: 5 }, (_, i) => String(i + 1))}
                onChange={setMaxLevels}
              />
            </div>
          </div>

          {/* Timesheet area */}
          <div>
            <TimesheetSLA
              frequency={tsFrequency}
              onRequestChangeFrequency={setTsFrequency}
              startTime={startTime}
              setStartTime={setStartTime}
              endTime={endTime}
              setEndTime={setEndTime}
              startDayOfWeek={startDayOfWeek}
              setStartDayOfWeek={setStartDayOfWeek}
              endDayOfWeek={endDayOfWeek}
              setEndDayOfWeek={setEndDayOfWeek}
              startDayOfMonth={startDom}
              setStartDayOfMonth={setStartDom}
              endDayOfMonth={endDom}
              setEndDayOfMonth={setEndDom}
              startMonth={startMonth}
              setStartMonth={setStartMonth}
              endMonth={endMonth}
              setEndMonth={setEndMonth}
            />
          </div>

          {/* Approval SLA panel */}
          <div className="rounded-[var(--sla-radius-lg)]" style={{ background: 'var(--sla-panel-bg)' }}>
            <ApprovalSLA
              maxLevels={maxLevels}
              levelUi={levelUi}
              setLevelUi={setLevelUi}
              timesheetEndLabel={timesheetEndLabel}
            />
          </div>

          {/* Payroll SLA panel */}
          <div className="rounded-[var(--sla-radius-lg)] " style={{ background: 'var(--sla-panel-bg)' }}>
            <PayrollSLA
              endDayDisplay={endDayDisplay}
              setEndDayDisplay={setEndDayDisplay}
              endsAfterDays={endsAfterDays}
              setEndsAfterDays={setEndsAfterDays}
              deadline={deadline}
              setDeadline={setDeadline}
            />
          </div>

          <AuditLog />
        </div>
      </div>

      {/* Sticky footer */}
      <div
        className="flex-none w-full sticky bottom-0"
        style={{
          background: 'var(--settings-footer-bg)',
          boxShadow: 'var(--settings-footer-shadow)',
        }}
      >
        <div
          className="mx-auto flex items-center justify-between py-3"
          style={{
            maxWidth: 'var(--settings-max-w)',
            paddingLeft: 'var(--settings-hpad)',
            paddingRight: 'var(--settings-hpad)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCancelConfirm(true)}
              className="px-5 py-2 text-sm rounded-3xl border bg-white text-slate-700 hover:bg-slate-50"
              style={{ borderColor: 'transparent' }}
            >
              Cancel
            </button>
            <SaveButton onSave={onSave} disableSave={false} />
          </div>

          {/* Right side kept empty for symmetry / future actions */}
          <div />
        </div>
      </div>

      <ConfirmDialog
        open={cancelConfirm}
        title="Discard Changes"
        message="Unsaved Changes: Are you sure you want to leave this page? Changes you made will not be saved."
        cancelLabel="No"
        confirmLabel="Yes"
        onCancel={() => setCancelConfirm(false)}
        onConfirm={() => setCancelConfirm(false)}
      />
    </div>
  );
}
