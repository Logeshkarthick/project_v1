'use client';

import { useEffect, useMemo } from 'react';
import SelectInputSLA from '@/features/settings/sla_management/forms/SelectInputSLA';
import TextInputSLA from '@/features/settings/sla_management/forms/TextInputSLA';
import { DayOfWeekUI, TSFrequency } from '@/features/settings/sla_management/types/sla';

type Props = {
  frequency: TSFrequency;
  onRequestChangeFrequency: (val: TSFrequency) => void;

  startTime: string;
  setStartTime: (v: string) => void;
  endTime: string;
  setEndTime: (v: string) => void;

  startDayOfWeek: DayOfWeekUI;
  setStartDayOfWeek: (v: DayOfWeekUI) => void;
  endDayOfWeek: DayOfWeekUI;
  setEndDayOfWeek: (v: DayOfWeekUI) => void;

  startDayOfMonth: string;
  setStartDayOfMonth: (v: string) => void;
  endDayOfMonth: string;
  setEndDayOfMonth: (v: string) => void;

  startMonth: string;
  setStartMonth: (v: string) => void;
  endMonth: string;
  setEndMonth: (v: string) => void;
};

// helper → normalize to HH:MM; accepts "H:MM", "HH:MM", "HH:MM:SS"
function toHHMM(raw: string): string {
  if (!raw) return '';
  const match = raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (match) {
    const hh = match[1].padStart(2, '0');
    const mm = match[2].padStart(2, '0');
    return `${hh}:${mm}`;
  }
  // Gentle salvage for compact "hmm" or "hhmm" inputs like "0310" -> "03:10"
  const compact = raw.replace(/\s/g, '');
  const compactMatch = compact.match(/^(\d{1,2})(\d{2})$/);
  if (compactMatch) {
    const hh = compactMatch[1].padStart(2, '0');
    const mm = compactMatch[2];
    return `${hh}:${mm}`;
  }
  return raw;
}

const WEEK_DAYS_UI: DayOfWeekUI[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const FREQUENCY_OPTIONS: TSFrequency[] = ['Daily', 'Weekly', 'Monthly - Standard', 'Monthly - Cross'];

export default function TimesheetSLA({
  frequency,
  onRequestChangeFrequency,
  startTime, setStartTime,
  endTime, setEndTime,
  startDayOfWeek, setStartDayOfWeek,
  endDayOfWeek, setEndDayOfWeek,
  startDayOfMonth, setStartDayOfMonth,
  endDayOfMonth, setEndDayOfMonth,
  startMonth, setStartMonth,
  endMonth, setEndMonth,
}: Props) {

  // Set default only when frequency changes AND endTime is truly uninitialized (null/undefined).
  // Do NOT overwrite empty string "" which is a valid user-cleared state.
  useEffect(() => {
    const uninitialized =
      (endTime as unknown as string | null | undefined) == null;

    if (uninitialized) {
      setEndTime(frequency === 'Monthly - Cross' ? '00:00' : '23:45');
    }
    // Intentionally exclude endTime from deps to avoid re-populating when user clears it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frequency, setEndTime]);

  const parsedStartDay = useMemo(() => {
    const n = parseInt(startDayOfMonth || '1', 10);
    return Number.isFinite(n) ? n : 1;
  }, [startDayOfMonth]);

  const endDayOptionsForMonthlyStandard = useMemo(() => {
    if (frequency !== 'Monthly - Standard') return MONTH_DAYS;
    if (!startDayOfMonth) return MONTH_DAYS;
    return MONTH_DAYS.filter(d => parseInt(d, 10) >= parsedStartDay);
  }, [frequency, startDayOfMonth, parsedStartDay]);

  useEffect(() => {
    if (frequency !== 'Monthly - Standard') return;
    const e = parseInt(endDayOfMonth || '0', 10);
    if (!endDayOfMonth) return;
    if (Number.isFinite(e) && e < parsedStartDay) {
      setEndDayOfMonth(String(parsedStartDay).padStart(2, '0'));
    }
  }, [frequency, parsedStartDay, endDayOfMonth, setEndDayOfMonth]);

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-slate-700" style={{ color: 'black' }}>Timesheet Login SLA (for all user)</p>

      {/* Row with comfortable gaps */}
      <div className="flex flex-wrap items-center gap-4 md:gap-6">

        {/* Frequency */}
        <div className="min-w-[180px]">
          <SelectInputSLA
            label=""
            value={frequency}
            options={FREQUENCY_OPTIONS as unknown as string[]}
            onChange={(v) => onRequestChangeFrequency(v as TSFrequency)}
          />
        </div>

        {/* Daily */}
        {frequency === 'Daily' && (
          <>
            <span className="text-xs font-medium text-slate-600">starts at</span>
            <div className="w-[96px]">
              <TextInputSLA
                label=""
                placeholder="HH:MM"
                value={toHHMM(startTime)}
                onChange={setStartTime}
              />
            </div>

            <span className="text-xs font-medium text-slate-600">ends at</span>
            <div className="w-[96px]">
              <TextInputSLA
                label=""
                placeholder="HH:MM"
                value={toHHMM(endTime ?? '')}
                onChange={setEndTime}
              />
            </div>
          </>
        )}

        {/* Weekly */}
        {frequency === 'Weekly' && (
          <>
            <span className="text-xs font-medium text-slate-600">starts on</span>
            <div className="w-[160px]">
              <SelectInputSLA label="" value={startDayOfWeek} options={WEEK_DAYS_UI} onChange={(v) => setStartDayOfWeek(v as DayOfWeekUI)} />
            </div>
            <div className="w-[96px]">
              <TextInputSLA label="" placeholder="HH:MM" value={toHHMM(startTime)} onChange={setStartTime} />
            </div>

            <span className="text-xs font-medium text-slate-600">ends on</span>
            <div className="w-[160px]">
              <SelectInputSLA label="" value={endDayOfWeek} options={WEEK_DAYS_UI} onChange={(v) => setEndDayOfWeek(v as DayOfWeekUI)} />
            </div>
            <div className="w-[96px]">
              <TextInputSLA label="" placeholder="HH:MM" value={toHHMM(endTime)} onChange={setEndTime} />
            </div>
          </>
        )}

        {/* Monthly Standard */}
        {frequency === 'Monthly - Standard' && (
          <>
            <span className="text-xs font-medium text-slate-600">starts day of the month</span>
            <div className="w-[80px]">
              <SelectInputSLA
                label=""
                value={startDayOfMonth}
                options={MONTH_DAYS}
                onChange={(v) => {
                  setStartDayOfMonth(v);
                  const s = parseInt(v || '1', 10);
                  const e = parseInt(endDayOfMonth || '0', 10);
                  if (endDayOfMonth && Number.isFinite(e) && e < s) {
                    setEndDayOfMonth(String(s).padStart(2, '0'));
                  }
                }}
              />
            </div>
            <div className="w-[96px]">
              <TextInputSLA label="" placeholder="HH:MM" value={toHHMM(startTime)} onChange={setStartTime} />
            </div>

            <span className="text-xs font-medium text-slate-600">ends day of the month</span>
            <div className="w-[80px]">
              <SelectInputSLA
                label=""
                value={endDayOfMonth}
                options={endDayOptionsForMonthlyStandard}
                onChange={(v) => {
                  if (startDayOfMonth) {
                    const s = parseInt(startDayOfMonth, 10);
                    const e = parseInt(v || '0', 10);
                    if (Number.isFinite(e) && e < s) return;
                  }
                  setEndDayOfMonth(v);
                }}
              />
            </div>
            <div className="w-[96px]">
              <TextInputSLA label="" placeholder="HH:MM" value={toHHMM(endTime)} onChange={setEndTime} />
            </div>
          </>
        )}

        {/* Monthly Cross */}
        {frequency === 'Monthly - Cross' && (
          <>
            <span className="text-xs font-medium text-slate-600">start</span>
            <div className="w-[80px]">
              <SelectInputSLA label="" value={startMonth} options={MONTHS} onChange={setStartMonth} />
            </div>
            <span className="text-slate-400 text-xs">/</span>
            <div className="w-[80px]">
              <SelectInputSLA label="" value={startDayOfMonth} options={MONTH_DAYS} onChange={setStartDayOfMonth} />
            </div>
            <div className="w-[96px]">
              <TextInputSLA label="" placeholder="HH:MM" value={toHHMM(startTime)} onChange={setStartTime} />
            </div>

            <span className="text-xs font-medium text-slate-600">end</span>
            <div className="w-[80px]">
              <SelectInputSLA label="" value={endMonth} options={MONTHS} onChange={setEndMonth} />
            </div>
            <span className="text-slate-400 text-xs">/</span>
            <div className="w-[80px]">
              <SelectInputSLA label="" value={endDayOfMonth} options={MONTH_DAYS} onChange={setEndDayOfMonth} />
            </div>
            <div className="w-[96px]">
              <TextInputSLA label="" placeholder="HH:MM" value={toHHMM(endTime)} onChange={setEndTime} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}