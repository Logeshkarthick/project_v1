export function validatePastDate(
  entryDate: string,   // YYYY-MM-DD
  today: string,       // YYYY-MM-DD
  config: {
    enabled: boolean;
    allowedFromDate?: string | null;
    payCycleEndDate?: string | null;
    slaRestrictedDays?: number | null;
    futureDateEnabled?: boolean | null;
  } | null
): string | null {
  if (!config) return null;

  // ✅ Enforce only when enabled === false
  if (config.enabled !== false) {
    return null;
  }

  const { allowedFromDate, payCycleEndDate } = config;

  if (!allowedFromDate || !payCycleEndDate) {
    return null;
  }

  // ✅ PAYCYCLE RANGE CHECK (string-safe)
  if (entryDate < allowedFromDate || entryDate > payCycleEndDate) {
    return 'Time entry restricted outside current paycycle';
  }

  // ✅ FUTURE DATE CHECK — ONLY if explicitly disabled
  if (
    config.futureDateEnabled === false &&
    entryDate > today
  ) {
    return 'Time entry restricted outside current paycycle';
  }

  // ✅ SLA CHECK
  if (config.slaRestrictedDays && config.slaRestrictedDays > 0) {
    const diffDays =
      Math.floor(
        (new Date(`${today}T00:00:00`).getTime() -
         new Date(`${entryDate}T00:00:00`).getTime()) /
        (1000 * 60 * 60 * 24)
      );

    if (diffDays > config.slaRestrictedDays) {
      return 'Time entry restricted outside current paycycle';
    }
  }

  return null;
}
