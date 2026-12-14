export function validateDailyHours(
  totalMinutes: number,
  maxMinutes: number | null
): string | null {
  if (maxMinutes == null) {
    return null;
  }
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) {
    return null;
  }
  if (totalMinutes > maxMinutes) {
    const hours = Math.floor(maxMinutes / 60);
    const minutes = maxMinutes % 60;
    const hhmm =
      `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    return `Cannot exceed ${hhmm} hours per day.`;
  }
  return null;
}