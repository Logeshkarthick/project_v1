'use client';

import { useMemo } from 'react';
import SelectInputSLA from '@/features/settings/sla_management/forms/SelectInputSLA';
import TextInputSLA from '@/features/settings/sla_management/forms/TextInputSLA';

type LevelUi = {
  startsAfter: string;
  endsAfterDays: string;
  deadlineAt: string;
};

type Props = {
  maxLevels: string;
  levelUi: Record<1 | 2 | 3 | 4 | 5, LevelUi>;
  setLevelUi: (i: 1 | 2 | 3 | 4 | 5, v: LevelUi) => void;
  timesheetEndLabel?: string;
};

export default function ApprovalSLA({
  maxLevels,
  levelUi,
  setLevelUi,
  timesheetEndLabel = 'Timesheet SLA end date',
}: Props) {
  const max = useMemo(
    () => Math.min(5, Math.max(1, Number(maxLevels) || 1)),
    [maxLevels]
  );

  const levels = useMemo(
    () => Array.from({ length: max }, (_, i) => (i + 1) as 1 | 2 | 3 | 4 | 5),
    [max]
  );

  const getStartsAfterOptions = (levelNumber: number): string[] => {
    const base = [timesheetEndLabel];
    for (let i = 1; i < levelNumber; i++) base.push(`L${i} end date`);
    return base;
  };

  return (
    <div className="space-y-2 font-[Poppins]">
      <p className="text-sm font-semibold text-slate-700" style={{ color: 'black' }}>Approval SLA</p>

      {/* Simple rows with clean spacing */}
      <div className="space-y-3">
        {levels.map((levelNumber) => {
          const idx = levelNumber as 1 | 2 | 3 | 4 | 5;
          const data = levelUi[idx];
          const startsAfterOptions = getStartsAfterOptions(levelNumber);

          const defaultDays = levelNumber === 1 ? '1' : '2';
          const defaultStartsAfter =
            levelNumber === 1 ? timesheetEndLabel : `L${levelNumber - 1} end date`;
          const defaultDeadline = '23:45';

          // Make updates safe even if a level is momentarily undefined
          const safeMerge = (patch: Partial<LevelUi>): LevelUi => ({
            startsAfter: data?.startsAfter ?? defaultStartsAfter,
            endsAfterDays: data?.endsAfterDays ?? defaultDays,
            // Keep default only for first-time init; user clearing to "" will overwrite via patch below
            deadlineAt: data?.deadlineAt ?? defaultDeadline,
            ...patch,
          });

          return (
            <div
              key={levelNumber}
              className="flex flex-wrap items-center gap-4 md:gap-6 font-poppins"
            >
              <span className="text-sm font-semibold text-slate-700 w-8">
                L{levelNumber}
              </span>

              {/* Starts After (wider to accommodate long labels) */}
              <span className="text-xs font-medium text-slate-600">Starts After</span>
              <div className="w-[280px] md:w-[360px]">
                <SelectInputSLA
                  label=""
                  value={data?.startsAfter ?? defaultStartsAfter}
                  options={startsAfterOptions}
                  onChange={(v) => setLevelUi(idx, safeMerge({ startsAfter: v }))}
                />
              </div>

              {/* Ends After */}
              <span className="text-xs font-medium text-slate-600">Ends After</span>
              <div className="w-[110px]">
                <SelectInputSLA
                  label=""
                  value={data?.endsAfterDays ?? defaultDays}
                  options={Array.from({ length: 31 }, (_, i) => String(i + 1))}
                  onChange={(v) => setLevelUi(idx, safeMerge({ endsAfterDays: v }))}
                />
              </div>

              <span className="text-xs font-medium text-slate-600">days at</span>

              {/* Deadline (now allows clearing to stay empty) */}
              <div className="w-[120px]">
                <TextInputSLA
                  label=""
                  value={data?.deadlineAt ?? ''}  // <- allow empty string; no fallback
                  onChange={(v) => setLevelUi(idx, safeMerge({ deadlineAt: v }))}
                />
              </div>

              <span className="text-xs font-medium text-slate-600">HH:MM</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}