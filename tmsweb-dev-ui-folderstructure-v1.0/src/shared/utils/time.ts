// src/utils/time.ts
export function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export function minutesToHHMM(min: number) {
  const m = Math.max(0, Math.floor(min || 0));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${pad2(h)}:${pad2(mm)}`;
}

/**
 * Parse various user time inputs to minutes.
 * Examples accepted:
 *  "2" => 120
 *  "2h" => 120
 *  "2.5" => 150
 *  "2.5h" => 150
 *  "150" + "m" => 150
 *  "1h 30m" => 90
 *  "1:30" => 90
 *  "00:45" => 45
 */
export function parseTimeInputToMinutes(raw: string): number {
  if (!raw) return 0;
  const s = raw.trim().toLowerCase();

  // HH:MM format
  const hhmm = s.match(/^(\d{1,3}):([0-5]?\d)$/);
  if (hhmm) {
    const h = parseInt(hhmm[1], 10);
    const m = parseInt(hhmm[2], 10);
    if (!isNaN(h) && !isNaN(m)) return h * 60 + m;
  }

  // Xh Ym or variations
  const hy = s.match(/(\d+(\.\d+)?)\s*h/);
  const my = s.match(/(\d+)\s*m/);
  if (hy || my) {
    const hours = hy ? parseFloat(hy[1]) : 0;
    const mins = my ? parseInt(my[1], 10) : 0;
    return Math.round(hours * 60 + mins);
  }

  // pure number with optional h or m suffix
  const pureH = s.match(/^(\d+(\.\d+)?)h$/);
  if (pureH) {
    const hours = parseFloat(pureH[1]);
    return Math.round(hours * 60);
  }

  const pureM = s.match(/^(\d+)m$/);
  if (pureM) {
    const mins = parseInt(pureM[1], 10);
    return Math.max(0, mins);
  }

  // bare number ⇒ interpret as hours if <= 24; else treat as minutes if > 24
  if (/^\d+(\.\d+)?$/.test(s)) {
    const v = parseFloat(s);
    if (v <= 24) return Math.round(v * 60); // 2 => 120 minutes
    return Math.round(v); // 150 => 150 minutes
  }

  return 0;
}

/** Always returns an "HH:MM" string from minutes */
export function ensureLogTimeFromMinutes(minutes: number): string {
  return minutesToHHMM(minutes);
}