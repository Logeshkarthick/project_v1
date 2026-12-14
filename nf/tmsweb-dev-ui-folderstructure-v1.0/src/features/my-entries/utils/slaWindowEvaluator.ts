export type SlaDecision = {
  editable: boolean;
  reason?: string;
};

const DAY_INDEX: Record<string, number> = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
};

const toMinutes = (t?: string | null) => {
  if (!t) return null;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};

const toYMD = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;

/**
 * ✅ Single source of truth for Timesheet SLA
 */
export function evaluateTimesheetSla(
  dateISO: string,
  sla: any,
  now = new Date(),
): SlaDecision {
  if (!sla || sla.active !== true) {
    return { editable: true };
  }

  const freq = sla.frequency;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startMin = toMinutes(sla.startsAt);
  const endMin = toMinutes(sla.endsAt);

  const date = new Date(`${dateISO}T00:00:00`);
  const todayISO = toYMD(now);

  /* ───────────── DAILY ───────────── */
  if (freq === 'DAILY') {
    if (dateISO !== todayISO) {
      return { editable: false, reason: 'Only today allowed' };
    }
    if (startMin !== null && nowMinutes < startMin) {
      return { editable: false, reason: 'SLA not started' };
    }
    if (endMin !== null && nowMinutes > endMin) {
      return { editable: false, reason: 'SLA closed' };
    }
    return { editable: true };
  }

  /* ───────────── WEEKLY ───────────── */
 if (freq === 'WEEKLY') {
  const startDow = DAY_INDEX[sla.startDayOfWeek];
  const endDow = DAY_INDEX[sla.endDayOfWeek];
  const dateDow = date.getDay();
  if (dateDow < startDow || dateDow > endDow) {
    return { editable: false, reason: 'Outside SLA weekdays' };
  }
  if (dateISO === todayISO) {
    if (startMin !== null && nowMinutes < startMin) {
      return { editable: false, reason: 'SLA not started' };
    }
    if (endMin !== null && nowMinutes > endMin) {
      return { editable: false, reason: 'SLA closed' };
    }
  }
  return { editable: true };
}

  /* ───────────── MONTHLY STANDARD ───────────── */
  if (freq === 'MONTHLY_STANDARD') {
    const d = date.getDate();
    const sameMonth =
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (!sameMonth) {
      return { editable: false, reason: 'Outside month' };
    }
    if (d < sla.startDayOfMonth || d > sla.endDayOfMonth) {
      return { editable: false, reason: 'Outside SLA days' };
    }
    if (startMin !== null && nowMinutes < startMin) {
      return { editable: false, reason: 'SLA not started' };
    }
    if (endMin !== null && nowMinutes > endMin) {
      return { editable: false, reason: 'SLA closed' };
    }
    return { editable: true };
  }

  /* ───────────── MONTHLY CROSS ───────────── */
  if (freq === 'MONTHLY_CROSS') {
    const y = now.getFullYear();

    // SLA window: startMonth/startDay → endMonth/endDay
    const start = new Date(y, sla.startMonth - 1, sla.startDayOfMonth);
    const end =
      sla.endMonth >= sla.startMonth
        ? new Date(y, sla.endMonth - 1, sla.endDayOfMonth)
        : new Date(y + 1, sla.endMonth - 1, sla.endDayOfMonth);

    if (date < start || date > end) {
      return { editable: false, reason: 'Outside cross-month window' };
    }
    if (startMin !== null && nowMinutes < startMin) {
      return { editable: false, reason: 'SLA not started' };
    }
    if (endMin !== null && nowMinutes > endMin) {
      return { editable: false, reason: 'SLA closed' };
    }
    return { editable: true };
  }

  return { editable: true };
}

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
  return dateISO <= payrollEndDate;
}
