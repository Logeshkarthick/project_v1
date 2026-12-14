

export function uiToApiTsTimeframe(
  f: 'Daily' | 'Weekly' | 'Monthly - Standard' | 'Monthly - Cross'
): 'DAILY' | 'WEEKLY' | 'FORTNIGHTLY' | 'MONTHLY_STANDARD' | 'MONTHLY_CROSS' {
  switch (f) {
    case 'Daily': return 'DAILY';
    case 'Weekly': return 'WEEKLY';
    case 'Monthly - Standard': return 'MONTHLY_STANDARD';
    case 'Monthly - Cross': return 'MONTHLY_CROSS';
    default: return 'WEEKLY';
  }
}

export function approvalTimeframeFromTs(
  f: 'Daily' | 'Weekly' | 'Monthly - Standard' | 'Monthly - Cross'
): 'DAILY' | 'WEEKLY' | 'FORTNIGHTLY' | 'MONTHLY_STANDARD' | 'MONTHLY_CROSS' {
  switch (f) {
    case 'Daily': return 'DAILY';
    case 'Weekly': return 'WEEKLY';
    case 'Monthly - Standard': return 'MONTHLY_STANDARD';
    case 'Monthly - Cross': return 'MONTHLY_CROSS';
    default: return 'WEEKLY';
  }
}

export function uiDayToJavaEnum(day: 'Sunday'|'Monday'|'Tuesday'|'Wednesday'|'Thursday'|'Friday'|'Saturday'):
  'SUNDAY'|'MONDAY'|'TUESDAY'|'WEDNESDAY'|'THURSDAY'|'FRIDAY'|'SATURDAY' {
  return (day || 'Sunday').toUpperCase() as any;
}

export function numberOrEomToEndDayApi(v: string):
  'DAY_1'|'DAY_2'|'DAY_3'|'DAY_4'|'DAY_5'|'DAY_6'|'DAY_7'|'DAY_8'|'DAY_9'|'DAY_10'|
  'DAY_11'|'DAY_12'|'DAY_13'|'DAY_14'|'DAY_15'|'DAY_16'|'DAY_17'|'DAY_18'|'DAY_19'|'DAY_20'|
  'DAY_21'|'DAY_22'|'DAY_23'|'DAY_24'|'DAY_25'|'DAY_26'|'DAY_27'|'DAY_28'|'DAY_29'|'DAY_30'|'DAY_31'|'EOM'
{
  if (!v) return 'EOM';
  if (v.toUpperCase() === 'EOM') return 'EOM';
  const n = parseInt(v, 10);
  if (!Number.isFinite(n) || n < 1 || n > 31) return 'EOM';
  return `DAY_${n}` as any;
}

export function toInt(v?: string | number | null): number | undefined {
  const n = typeof v === 'string' ? parseInt(v, 10) : v;
  return Number.isFinite(n as number) ? (n as number) : undefined;
}

export function isValidTime(s?: string): boolean {
  if (!s) return false;
  if (/^([01]\d|2[0-3]):([0-5]\d)$/.test(s)) return true;    
  if (/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/.test(s)) return true; 
  return false;
}

export function normalizeTimeToHHmm(s?: string, fallback: string = '00:00'): string {
  if (!s) return fallback;
  const hhmm = /^([01]\d|2[0-3]):([0-5]\d)$/;
  const hhmmss = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

  if (hhmm.test(s)) return s;
  const m = s.match(hhmmss);
  if (m) return `${m[1]}:${m[2]}`;
  return fallback;
}

export function toHHmmFromAny(s?: string, fallback: string = '00:00'): string {
  if (!s) return fallback;

  // If already HH:mm or HH:mm:ss
  if (isValidTime(s)) return normalizeTimeToHHmm(s, fallback);

  // Try ISO
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  return fallback;
}

export function isValidTimeHHmm(s?: string): boolean {
  if (!s) return false;
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(s);
}

/** Convert friendly UI labels to API anchors. */
export function labelToAnchor(label: string):
  'TIMESHEET_END'|'L1_END'|'L2_END'|'L3_END'|'L4_END'|'PAYROLL_END'
{
  if (!label) return 'TIMESHEET_END';
  const s = label.toUpperCase();
  if (s.includes('PAYROLL')) return 'PAYROLL_END';
  if (s.includes('L4')) return 'L4_END';
  if (s.includes('L3')) return 'L3_END';
  if (s.includes('L2')) return 'L2_END';
  if (s.includes('L1')) return 'L1_END';
  return 'TIMESHEET_END';
}

/** Convert API anchors back to friendly UI labels. */
export function anchorToUiLabel(
  anchor: 'TIMESHEET_END'|'L1_END'|'L2_END'|'L3_END'|'L4_END'|'PAYROLL_END',
  timesheetEndLabel: string = 'Timesheet SLA end date'
): string {
  switch (anchor) {
    case 'TIMESHEET_END': return timesheetEndLabel;
    case 'L1_END': return 'L1 end date';
    case 'L2_END': return 'L2 end date';
    case 'L3_END': return 'L3 end date';
    case 'L4_END': return 'L4 end date';
    case 'PAYROLL_END': return 'Payroll end date';
    default: return timesheetEndLabel;
  }
}