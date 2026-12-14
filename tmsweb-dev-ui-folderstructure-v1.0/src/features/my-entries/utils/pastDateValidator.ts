export type PastDateValidationResult = {
  allowed: boolean;
  reason?: string;
};

export type PastDateConfig = {
  enabled: boolean;
  allowedFromDate: string;
  payCycleEndDate: string;
  slaRestrictedDays?: number | null;
};

/**
 * Central rule engine for past-date validation
 */
export function isDateAllowedForEntry(
  dateISO: string,
  config?: PastDateConfig | null
): PastDateValidationResult {
  if (!config || !config.enabled) {
    return { allowed: true };
  }

  const entryDate = new Date(dateISO);
  entryDate.setHours(0, 0, 0, 0);

  const from = new Date(config.allowedFromDate);
  from.setHours(0, 0, 0, 0);

  const to = new Date(config.payCycleEndDate);
  to.setHours(0, 0, 0, 0);

  // ❌ Outside pay cycle
  if (entryDate < from || entryDate > to) {
    return {
      allowed: false,
      reason: 'Time entry restricted outside current paycycle',
    };
  }

  // ✅ SLA restriction (rolling past window)
  if (typeof config.slaRestrictedDays === 'number') {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffDays = Math.floor(
      (today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays > config.slaRestrictedDays) {
      return {
        allowed: false,
        reason: 'Time entry restricted outside SLA window',
      };
    }
  }

  return { allowed: true };
}