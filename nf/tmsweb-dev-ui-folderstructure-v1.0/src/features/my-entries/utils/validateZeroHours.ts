export function validateZeroHours(
  totalMinutes: number,
  zeroHoursAllowed: boolean
): string | null {
  if (zeroHoursAllowed) {
    return null;
  }

  if (!Number.isFinite(totalMinutes)) {
    return null;
  }

  if (totalMinutes === 0) {
    return 'Time entry cannot be 00:00 hours.';
  }

  return null;
}
