// services/my_entries/TimesheetService.ts
'use client';

import { LOG_ROUTES } from '@/constants/APIConstants/myentries/MyEntriesConstants';
import { decryptData } from '@/utils/Crypto/crypto';

/* ---------------------------------- Utils --------------------------------- */

const JSON_HEADERS = { 'Content-Type': 'application/json' };

const looksLikeMongoId = (v?: string) => /^[a-f0-9]{24}$/i.test(v || '');
const looksLikeBase64 = (v?: string) =>
  !!v && /^[A-Za-z0-9+/=]+$/.test(v) && v.length % 4 === 0;

const resolveEmployeeId = async (employeeId: string) => {
  if (!employeeId) return '';
  if (looksLikeMongoId(employeeId)) return employeeId;
  if (looksLikeBase64(employeeId)) return (await decryptData(employeeId)) || '';
  return employeeId;
};

/* ----------------------------- Auth-aware fetch ----------------------------- */

function getAuthHeaders() {
  if (typeof window === 'undefined') return JSON_HEADERS;

  const token =
    sessionStorage.getItem('accessToken') ||
    sessionStorage.getItem('token');

  return {
    ...JSON_HEADERS,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchJsonOrNull<T>(url: string, options: RequestInit = {}) {
  const res = await fetch(url, {
    ...options,
    credentials: 'include', // ✅ REQUIRED for cookie-based auth
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (res.status === 404) return null;

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`${res.status}: ${txt}`);
  }

  const txt = await res.text();
  try {
    return JSON.parse(txt) as T;
  } catch {
    return txt as unknown as T;
  }
}

/* ------------------------------ Time utilities ------------------------------ */

const pad2 = (n: number) => String(n).padStart(2, '0');

export const minutesToHHMM = (min: number) =>
  `${pad2(Math.floor((min || 0) / 60))}:${pad2((min || 0) % 60)}`;

export const hhmmToMinutes = (v: string) => {
  if (!v) return 0;
  const [h, m] = v.split(':').map((x) => parseInt(x, 10));
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
};

export const uuid = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 8).toString(16);
  });

/* --------------------------------- Service --------------------------------- */

export const timesheetService = {
  uuid,
  minutesToHHMM,
  hhmmToMinutes,

  async fetchTimesheet(from: string, to: string, view: 'today' | 'weekly') {
    const storedId =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('empId') ||
          sessionStorage.getItem('employeeId') ||
          ''
        : '';

    if (!storedId) {
      throw new Error('Employee ID not found in sessionStorage');
    }

    const employeeId = await resolveEmployeeId(storedId);

    let days: any[] = [];
if (from === to) {
  const range = await this.getTimesheetRange(employeeId, from, to);

  const day = range?.[0]; // ✅ FIX: define `day`

  days = day
    ? [day]
    : [
        {
          logDate: from,
          issues: [],
          totalMinutes: 0,
          totalTime: '00:00',
          status: 'NEW',
        },
      ];
}

    const entries: any[] = [];
    for (const d of days) {
      const logDate = (d.logDate || '').slice(0, 10);
      for (const issue of d.issues || []) {
        for (const log of issue.logs || []) {
          entries.push({
            id: log.entryId,
            employeeId,
            projectId: issue.projectId,
            taskId: issue.issueId,
            logDate,
            minutes: log.minutes,
            logTime: log.logTime,
          });
        }
      }
    }

    const totalsByDay = await this.getRangeTotalsAndStatus(
      employeeId,
      from,
      to
    );

    const overallMinutes = Object.values(totalsByDay).reduce(
      (sum, d) => sum + (d.minutes || 0),
      0
    );




    return {
      data: {
        view,
        dateRange: { from, to },
        entries,
        planned: [],
        totals: {
          perDay: totalsByDay,
          overallMinutes,
          overallHHMM: minutesToHHMM(overallMinutes),
        },
        restrictions: { byDate: {} },
        settings: {},
        sla: null,
      },
    };
  },

  async getTimesheetDay(employeeId: string, logDate: string) {
    const id = await resolveEmployeeId(employeeId);
    return fetchJsonOrNull(
      LOG_ROUTES.GET_TIMESHEET_DAY(id, logDate)
    );
  },

  async getTimesheetRange(employeeId: string, start: string, end: string) {
    const id = await resolveEmployeeId(employeeId);
    const data = await fetchJsonOrNull<any[]>(
      LOG_ROUTES.GET_TIMESHEET_RANGE(id, start, end)
    );
    return Array.isArray(data) ? data : [];
  },

  async getRangeTotalsAndStatus(employeeId: string, start: string, end: string) {
    const arr = await this.getTimesheetRange(employeeId, start, end);
    const out: Record<string, { minutes: number; hhmm: string; status?: string }> =
      {};
    for (const it of arr) {
      const key = (it.logDate ?? '').slice(0, 10);
      const minutes = it.totalMinutes ?? 0;
      out[key] = {
        minutes,
        hhmm: it.totalTime ?? minutesToHHMM(minutes),
        status: it.status,
      };
    }
    return out;
  },

  searchIssues: (q: string, projectId?: string) =>
    fetchJsonOrNull(
      `/api/issues/search?q=${encodeURIComponent(q)}&projectId=${projectId ?? ''}&limit=20`
    ),

  createIssue: (payload: any) =>
    fetchJsonOrNull('/api/issues', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  upsertEntry: (payload: any) =>
    payload.id
      ? fetchJsonOrNull(`/api/timesheet/entries/${payload.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      : fetchJsonOrNull('/api/timesheet/entries', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  deleteEntry: (id: string) =>
    fetchJsonOrNull(`/api/timesheet/entries/${id}`, {
      method: 'DELETE',
    }),

  undoDelete: (id: string, undoToken: string) =>
    fetchJsonOrNull(`/api/timesheet/entries/${id}/undo-delete`, {
      method: 'POST',
      body: JSON.stringify({ undoToken }),
    }),

  upsertNote: (id: string, text: string) =>
    fetchJsonOrNull(`/api/timesheet/entries/${id}/notes`, {
      method: 'PUT',
      body: JSON.stringify({ text }),
    }),

  resubmitEntry: (id: string) =>
    fetchJsonOrNull(`/api/timesheet/entries/${id}/resubmit`, {
      method: 'POST',
    }),

  getApprovers: () => fetchJsonOrNull('/api/approvers/my'),
};