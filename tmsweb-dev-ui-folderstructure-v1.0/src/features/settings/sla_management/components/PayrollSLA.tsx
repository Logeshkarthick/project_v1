'use client';

import SelectInputSLA from '@/features/settings/sla_management/forms/SelectInputSLA';
import TextInputSLA from '@/features/settings/sla_management/forms/TextInputSLA';

type Props = {
  endDayDisplay: string;
  setEndDayDisplay: (v: string) => void;

  endsAfterDays: string;
  setEndsAfterDays: (v: string) => void;

  deadline: string;
  setDeadline: (v: string) => void;
};

const BASE_END_DAYS = [...Array.from({ length: 31 }, (_, i) => String(i + 1)), 'EOM'];

const prettyDayLabel = (d: string) => {
  if (d === 'EOM') return 'EOM';
  const n = parseInt(d, 10);
  if (!Number.isFinite(n)) return d;
  const j = n % 10,
    k = n % 100;
  const suffix =
    j === 1 && k !== 11
      ? 'st'
      : j === 2 && k !== 12
      ? 'nd'
      : j === 3 && k !== 13
      ? 'rd'
      : 'th';
  return `${n}${suffix}`;
};

const ENDS_AFTER_DAY_OPTIONS = Array.from({ length: 10 }, (_, i) => String(i + 1));

export default function PayrollSLA({
  endDayDisplay,
  setEndDayDisplay,
  endsAfterDays,
  setEndsAfterDays,
  deadline,
  setDeadline,
}: Props) {
  const options = BASE_END_DAYS.includes(endDayDisplay)
    ? BASE_END_DAYS
    : [...BASE_END_DAYS, endDayDisplay];

  const endDayLabeledOptions = options.map(prettyDayLabel);

  return (
    <div className="space-y-2 font-poppins">
      <p className="text-sm font-semibold text-slate-700 text-black">
        Payroll SLA
      </p>

      <div className="space-y-4">
        {/* Payroll End Date */}
        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          <span className="text-xs font-medium text-slate-600">
            Payroll End Date
          </span>

          <div className="w-[140px]">
            <SelectInputSLA
              label=""
              value={prettyDayLabel(endDayDisplay)}
              options={endDayLabeledOptions}
              onChange={(label) => {
                if (label === 'EOM') {
                  setEndDayDisplay('EOM');
                  return;
                }
                const raw = String(parseInt(label, 10));
                if (!Number.isNaN(Number(raw))) setEndDayDisplay(raw);
              }}
            />
          </div>

          <span className="text-xs font-medium text-slate-600">
            {endDayDisplay === 'EOM' ? 'End of Month' : 'of each month'}
          </span>
        </div>

        {/* Approval window */}
        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          <span className="text-xs font-medium text-slate-600">
            Starts after
          </span>

          <div className="w-[140px]">
            <SelectInputSLA
              label=""
              value={prettyDayLabel(endDayDisplay)}
              options={[prettyDayLabel(endDayDisplay)]}
              onChange={() => {}}
            />
          </div>

          <span className="text-slate-300">|</span>

          <span className="text-xs font-medium text-slate-600">
            Ends After
          </span>

          <div className="w-[96px]">
            <SelectInputSLA
              label=""
              value={ENDS_AFTER_DAY_OPTIONS.includes(endsAfterDays) ? endsAfterDays : '1'}
              options={ENDS_AFTER_DAY_OPTIONS}
              onChange={setEndsAfterDays}
            />
          </div>

          <span className="text-xs font-medium text-slate-600">
            days at
          </span>

          <div className="w-[110px]">
            <TextInputSLA
              label=""
              value={deadline ?? ''}
              onChange={setDeadline}
            />
          </div>

          <span className="text-xs font-medium text-slate-600">
            HH:MM
          </span>
        </div>
      </div>
    </div>
  );
}