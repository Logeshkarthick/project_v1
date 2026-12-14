// src/utils/datetime.ts
export type DateRange = { start: Date | null; end: Date | null };

export function toStartOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function sameDay(a?: Date | null, b?: Date | null) {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// Format: dd-MMM - dd-MMM-yyyy (e.g., 20-Aug - 21-Aug-2025)
export function formatDisplayPeriod(range: DateRange) {
  const { start, end } = range;
  if (!start || !end) return "";
  const dd = (d: Date) => String(d.getDate()).padStart(2, "0");
  const mon = (d: Date) =>
    [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ][d.getMonth()];
  const yyyy = end.getFullYear();
  return `${dd(start)}-${mon(start)} - ${dd(end)}-${mon(end)}-${yyyy}`;
}

export function daysInRange(range: DateRange, includeWeekends = true): Date[] {
  const out: Date[] = [];
  if (!range.start || !range.end) return out;
  const s = toStartOfDay(range.start);
  const e = toStartOfDay(range.end);
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    const dow = d.getDay(); // 0=Sun, 6=Sat
    if (!includeWeekends && (dow === 0 || dow === 6)) continue;
    out.push(new Date(d));
  }
  return out;
}

export function formatDayLabel(d: Date) {
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
  const dd = String(d.getDate()).padStart(2, "0");
  const mon = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ][d.getMonth()];
  return `${day}, ${dd}-${mon}`;
}

export function hhmmToMinutes(hhmm: string) {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(hhmm || "");
  if (!m) return 0;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}
export function minutesToHHMM(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
