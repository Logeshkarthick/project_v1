// TotalsBar.tsx — Figma-accurate weekly totals row
'use client';

import { IoFingerPrintSharp } from 'react-icons/io5';
import type { TimesheetStatus } from '@/features/my-entries/services/TimesheetService';

type PerDay = Record<string, { hhmm: string; minutes: number }>;
type StatusesByDay = Record<string, TimesheetStatus | string>;
type OverridesByDay = Record<string, { hhmm: string; minutes: number }>;

const pad2 = (n: number) => String(n).padStart(2, '0');
const minutesToHHMM = (m: number) => {
  const v = Math.max(0, m || 0);
  return `${pad2(Math.floor(v / 60))}:${pad2(v % 60)}`;
};
const isHHMM = (v?: string) => typeof v === 'string' && /^\d{1,2}:[0-5]\d$/.test(v.trim());

export default function TotalsBar({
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
    <tr className="bg-white">
      {/* "Total Hours" label cell */}
      <td className="px-5 py-3 align-middle sticky left-0 z-20 bg-white border-r border-[#F0F4FA]">
        <span className="text-sm font-bold text-gray-800">Total Hours</span>
      </td>

      {dayOrder.map((d) => {
        const isToday = todayDate === d;
        const computed = perDay[d];
        const backend = backendTotalsByDay?.[d];
        const minutes = Number.isFinite(computed?.minutes)
          ? (computed?.minutes ?? 0)
          : (backend?.minutes ?? 0);
        const display = minutesToHHMM(minutes);
        const bio = biometricByDay[d];
        const showBio = isHHMM(bio);
        const hasPTO = ptoSet.has(d);

        return (
          <td
            key={`total_${d}`}
            className={[
              'text-center align-middle py-2',
              // ── Today: same gradient + left/right framing borders as header & body ──
              isToday
                ? 'bg-[linear-gradient(180deg,#E6EEFF_0%,#F0F5FF_50%,#E6EEFF_100%)] border-l border-r border-[#C7D7F5]'
                : '',
            ].join(' ')}
          >
            {/* Total time — blue text on today, default otherwise */}
            <div
              className={[
                'text-sm font-bold tabular-nums',
                isToday ? 'text-[#2F5DAA]' : 'text-gray-800',
              ].join(' ')}
            >
              {display}
            </div>

            {/* Biometric row */}
            <div className="text-[10px] mt-0.5 flex items-center justify-center gap-0.5 font-medium min-h-[14px] tabular-nums text-gray-400">
              {showBio ? (
                <>
                  <IoFingerPrintSharp className="text-[11px]" />
                  {bio}
                </>
              ) : (
                <span className="text-gray-300 font-normal">00:00</span>
              )}
            </div>

            {/* PTO chip */}
            {hasPTO && (
              <div className="mt-0.5 inline-block px-2 py-0.5 text-[9px] font-bold rounded-full text-white tracking-wide bg-green-500">
                PTO
              </div>
            )}
          </td>
        );
      })}

      {/* Delete column spacer */}
      <td className="align-middle" />
    </tr>
  );
}