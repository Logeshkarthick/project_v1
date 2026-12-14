type LeaveHolidayConfig = {
  enabled: boolean;
  leaveTypes: string[];
  holidayNames: string[];
  availableHolidays: {
    holidayName: string;
    holidayDate: string;
  }[];
};
export function validateLeaveHoliday(dateISO: string, config?: any) {
  if (!config?.enabled) {
    return { allowed: true };
  }

  const dateKey = dateISO; // already local YYYY-MM-DD

  for (const h of config.availableHolidays ?? []) {
    const utcDate = new Date(h.holidayDate);

    // ✅ convert UTC holiday to local date
    const localDate = new Date(
      utcDate.getTime() - utcDate.getTimezoneOffset() * 60000
    );

    const holidayKey = localDate.toISOString().slice(0, 10);

    if (holidayKey === dateKey) {
      return {
        allowed: false,
        reason: `Time entry restricted for ${h.holidayName}.`,
      };
    }
  }

  return { allowed: true };
}
