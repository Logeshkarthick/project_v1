// TotalsBarDaily.tsx — Figma-accurate Today-view totals row
'use client';

import { IoFingerPrintSharp } from 'react-icons/io5';
import type { TimesheetStatus } from '@/features/my-entries/services/TimesheetService';

type PerDay = Record<string, { hhmm: string; minutes: number }>;
type StatusesByDay = Record<string, TimesheetStatus | string>;
type OverridesByDay = Record<string, { hhmm: string; minutes: number }>;

const pad2 = (n: number) => String(n).padStart(2, '0');
const hhmm = (m: number) => `${pad2(Math.floor((m || 0) / 60))}:${pad2((m || 0) % 60)}`;
const isHHMM = (v?: string) => typeof v === 'string' && /^\d{1,2}:[0-5]\d$/.test(v.trim());

export default function TotalsBarDaily({
  dayOrder,
  perDay,
  overallHHMM,
  shiftMinutes,
  todayDate,
  ptoDates = [],
  biometricByDay = {},
  statusesByDay,
  backendTotalsByDay,
}: {
  dayOrder: string[];
  perDay: PerDay;
  overallHHMM: string;
  shiftMinutes: number;
  todayDate?: string;
  ptoDates?: string[];
  biometricByDay?: Record<string, string>;
  statusesByDay?: StatusesByDay;
  backendTotalsByDay?: OverridesByDay;
}) {
  const ptoSet = new Set(ptoDates);

  return (
    <div
      className="grid border-t border-[#EEF1F8] bg-white"
      style={{ gridTemplateColumns: '1fr 120px 1fr' }}
    >
      {/* Label */}
      <div className="px-5 py-3 flex items-center border-r border-[#F0F4FA]">
        <span className="text-sm font-bold text-gray-800">Total Hours</span>
      </div>

      {dayOrder.map(d => {
        const isToday = todayDate === d;
        const computed = perDay[d];
        const backend = backendTotalsByDay?.[d];
        const minutes = Number.isFinite(computed?.minutes)
          ? (computed?.minutes ?? 0)
          : (backend?.minutes ?? 0);
        const t = hhmm(minutes);
        const bio = biometricByDay[d];
        const showBio = isHHMM(bio);

        return (
          <div
            key={d}
            className={`flex flex-col items-center justify-center py-2.5 ${
              isToday
                ? 'bg-[linear-gradient(180deg,#EEF3FF_0%,#F7FAFF_55%,#EEF3FF_100%)]'
                : ''
            }`}
          >
            <span className="text-sm font-bold text-gray-800 tabular-nums">{t}</span>

            <span className="text-[10px] mt-0.5 flex items-center gap-0.5 font-medium min-h-[14px] tabular-nums text-gray-400">
              {showBio ? (
                <>
                  <IoFingerPrintSharp className="text-[11px]" />
                  {bio}
                </>
              ) : (
                <span className="text-gray-300 font-normal">--:--</span>
              )}
            </span>

            {ptoSet.has(d) && (
              <span className="mt-0.5 px-2 py-0.5 text-[9px] font-bold rounded-full text-white tracking-wide bg-green-500">
                PTO
              </span>
            )}
          </div>
        );
      })}

      <div className="w-8" />
    </div>
  );
}
