export type TimeOffEntry = {
  type: 'PTO' | 'PERMISSION';
  minutes: number;
  logTime: string;
  isFullDay: boolean;
  label: string;
};

export function mapLeaveAndPermissionToTimeOff(
  records: any[]
): Record<string, TimeOffEntry> {
  const map: Record<string, TimeOffEntry> = {};

  for (const r of records) {
    const date = r.fromDate; // YYYY-MM-DD

    // ✅ LEAVE → PTO
    if (r.leaveCategory === 'Leave') {
      const isHalfDay = r.leaveDuration === 'Half day';
      const minutes = isHalfDay ? 240 : 480;

      map[date] = {
        type: 'PTO',
        minutes,
        logTime: minutes === 480 ? '08:00' : '04:00',
        isFullDay: !isHalfDay,
        label: `${r.leaveType} - ${r.leaveDuration}`,
      };
    }

    // ✅ PERMISSION
    if (r.leaveCategory === 'Permission') {
      const minutes = Number(r.leaveHours || 0) * 60;

      map[date] = {
        type: 'PERMISSION',
        minutes,
        logTime: `${String(minutes / 60).padStart(2, '0')}:00`,
        isFullDay: false,
        label: `Permission - ${r.leaveDescription}`,
      };
    }
  }

  return map;
}