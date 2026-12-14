/**
 * Convert payroll SLA endDay (eg: DAY_28) to YYYY-MM-DD
 */
export function parsePayrollEndDate(
  endDay: string,
  referenceDate: string
): string | null {
  if (!endDay?.startsWith('DAY_')) return null;

  const dayNum = Number(endDay.replace('DAY_', ''));
  if (!Number.isFinite(dayNum)) return null;

  const ref = new Date(referenceDate + 'T00:00:00');
  const year = ref.getFullYear();
  const month = ref.getMonth(); // 0-based

  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
  const safeDay = Math.min(dayNum, lastDayOfMonth);

  const payrollEnd = new Date(year, month, safeDay);
  return payrollEnd.toISOString().slice(0, 10); // YYYY-MM-DD
}

/**
 * ✅ FINAL PAYROLL RULE
 * - If status = PAYROLL_ENDED → locked
 * - If date <= payrollEndDate → locked
 */
export function isPayrollEndedForDate(
  dateISO: string,
  payrollEndDate?: string | null,
  dayStatus?: string
): boolean {
  if (!dateISO) return false;

  if (dayStatus?.toUpperCase() === 'PAYROLL_ENDED') {
    return true;
  }

  if (!payrollEndDate) return false;

  // ✅ CRITICAL RULE FIX
  return dateISO <= payrollEndDate;
}