// src/utils/biometric.ts
export type BiometricDaily = {
  employeeId: string;     
  workTimeHHMM: string;   
  processDate: string;    
};

const EMP_MAP_API = 'http://localhost:8081/getEmployeeDetailsById';
const BIOMETRIC_BASE = 'http://192.168.8.90:8086/Biometric_Api/time-entry';
const BIOMETRIC_SUPPORTS_RANGE = true;
export function pad2(n: number) { return String(n).padStart(2, '0'); }

export function minutesToHHMM(min: number) {
  const m = Math.max(0, min || 0);
  const h = Math.floor(m / 60), mm = m % 60;
  return `${pad2(h)}:${pad2(mm)}`;
}

export function parseHHMMToMinutes(v?: string | null): number {
  if (!v) return 0;
  const s = String(v).trim();
  const hhmm = s.match(/^(\d{1,3}):([0-5]?\d)$/);
  if (hhmm) {
    const h = parseInt(hhmm[1], 10);
    const m = parseInt(hhmm[2], 10);
    return Math.max(0, h * 60 + m);
  }
  const hMatch = s.match(/(\d+)\s*h/);
  const mMatch = s.match(/(\d+)\s*m/);
  if (hMatch || mMatch) {
    const h = hMatch ? parseInt(hMatch[1], 10) : 0;
    const m = mMatch ? parseInt(mMatch[1], 10) : 0;
    return Math.max(0, h * 60 + m);
  }
  if (/^\d+$/.test(s)) return parseInt(s, 10) * 60;
  return 0;
}

export function toLocalYMD(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/* ---------- session helpers ---------- */
export function getSessionObjectId(): string {
  if (typeof window === 'undefined') return '';
  return sessionStorage.getItem('empId') || sessionStorage.getItem('employeeId') || '';
}

export function getSessionEmployeeNumber(): string {
  if (typeof window === 'undefined') return '';
  return sessionStorage.getItem('employeeNumber') || '';
}

export async function ensureEmployeeNumber(): Promise<string> {
  if (typeof window === 'undefined') return '';

  const cached = getSessionEmployeeNumber();
  if (cached) return cached;

  const objectId = getSessionObjectId();
  if (!objectId) {
    throw new Error('Missing empId in sessionStorage');
  }

  const url = `${EMP_MAP_API}?employeeId=${encodeURIComponent(objectId)}`;
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) {
    throw new Error(`Emp mapping failed (${res.status})`);
  }
  const body = await res.json() as { employeeNumber?: string };
  const employeeNumber = body?.employeeNumber;
  if (!employeeNumber) {
    throw new Error('employeeNumber not found in mapping response');
  }

  sessionStorage.setItem('employeeNumber', employeeNumber);
  return employeeNumber;
}

export async function fetchBiometricDailyRaw(
  employeeNumber: string,
  startDate?: string,
  endDate?: string
): Promise<BiometricDaily[]> {
  let url = `${BIOMETRIC_BASE}/${encodeURIComponent(employeeNumber)}`;
  if (BIOMETRIC_SUPPORTS_RANGE && startDate && endDate) {
    const qs = new URLSearchParams({ startDate, endDate }).toString();
    url += `?${qs}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Biometric fetch failed (${res.status})`);
  const body = await res.json();
  return Array.isArray(body) ? body : (body?.data ?? []);
}


export async function getBiometricPerDay(days: string[]) {
  if (!days?.length) return {};
  const employeeNumber = await ensureEmployeeNumber();
  const start = days[0], end = days[days.length - 1];
  const raw = await fetchBiometricDailyRaw(employeeNumber, start, end);
  const map: Record<string, { hhmm: string; minutes: number }> =
    Object.fromEntries(days.map(d => [d, { hhmm: '00:00', minutes: 0 }])) as any;

  for (const e of raw) {
    if (!e?.processDate) continue;
    const key = toLocalYMD(new Date(e.processDate));
    if (!(key in map)) continue;
    const mins = parseHHMMToMinutes(e.workTimeHHMM);
    map[key] = { hhmm: e.workTimeHHMM || minutesToHHMM(mins), minutes: mins };
  }

  return map;
}

export async function getBiometricForDate(isoDate: string): Promise<{ hhmm: string; minutes: number }> {
  const m = await getBiometricPerDay([isoDate]);
  return m[isoDate] || { hhmm: '00:00', minutes: 0 };
}
