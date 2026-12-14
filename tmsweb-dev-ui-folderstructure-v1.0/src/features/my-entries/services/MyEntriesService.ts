'use client';
import axios from 'axios';
import { decryptData } from '@/utils/Crypto/crypto';
import {
  EMPLOYEE_ROUTES,
  TASK_ROUTES,
  LOG_ROUTES,
  EMP_DIR_ROUTES,
  BIOMETRIC_ROUTES,
  SLA_ROUTES,
  TIME_ENTRY_ROUTES,
UNLOCK_TIMESHEET_ROUTES,
  UNLOCK_DEFAULTS,
BIOMETRIC_API_BASE_URL,
TIME_OFF_ROUTES,
TIME_ENTRY_SETTINGS_ROUTES

} from '@/constants/APIConstants/myentries/MyEntriesConstants';


export const NOTE_CHAR_LIMIT = 100;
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
async function fetchJson<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`${res.status}: ${txt}`);
  }

  // ✅ FIX: handle empty body safely
  const text = await res.text();
  if (!text) return null as unknown as T;

  return JSON.parse(text) as T;
}


const sanitizeNote = (note?: string | null) =>
  note === undefined ? undefined : (note ?? '').trim().slice(0, NOTE_CHAR_LIMIT);

export type ProjectDTO = {
  id: string;
  projectCode?: string;
  projectName?: string;
};

export const projectService = {
  async getProjectsByEmployee(employeeId: string): Promise<ProjectDTO[]> {
    const id = await resolveEmployeeId(employeeId);
    const url = `${EMPLOYEE_ROUTES.GET_PROJECTS_BY_EMPLOYEE_ID(id)}`;
    return fetchJson<ProjectDTO[]>(url);
  },
};

export type IssueOption = {
  id: string;
  projectId: string;
  display: string;
  typeKey: string;
  templateName?: string | null;
  taskName?: string | null;
};

export const taskService = {
  async searchTasks(projectId: string, q: string): Promise<IssueOption[]> {
    // ✅ SYSTEM is a UI-only project
    if (!projectId || projectId === 'SYSTEM') {
      return [];
    }

    const url =
      TASK_ROUTES.GET_TASK_NAMES_HIERARCHY_BY_PROJECT_ID(projectId);

    const list = await fetchJson<any[]>(url);
    const norm = q.toLowerCase();

    // ✅ Normalize backend status variations
    const normalizeStatus = (s?: string) =>
      (s ?? '')
        .toUpperCase()
        .replace(/-/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const EXCLUDED_STATUSES = [
      'CLOSED',
      'CARRIED',
      'CARRIED & CLOSED',
      'DEFERRED',
    ];

    return (list ?? [])
      .filter((t) => {
        // ✅ Exclude closed / carried / deferred
        const status = normalizeStatus(t.taskStatus);
        if (EXCLUDED_STATUSES.includes(status)) return false;

        // ✅ Exclude PTO tasks
        const isPTO =
          t.taskTypeId == null &&
          (t.taskName ?? '').toUpperCase() === 'PTO';
        if (isPTO) return false;

        // ✅ ✅ Exclude HOLIDAY tasks (MAIN FIX)
        if (t.taskTypeId === 'HOLIDAY') return false;

        // ✅ Search filter
        if (!q) return true;

        return (
          t.taskName?.toLowerCase().includes(norm) ||
          String(t.taskId).includes(q)
        );
      })
      .map((t) => ({
        id: String(t.taskId),
        projectId,
        taskName: t.taskName ?? null,
        templateName: t.templateName ?? null,
        display: `${t.templateName ?? 'Task'} #${t.taskId} – ${t.taskName}`,
        typeKey: 'TASK',
      }));
  },

  async searchIssues(q: string, projectId: string) {
    const items = await this.searchTasks(projectId, q);
    return {
      data: {
        count: items.length,
        items,
      },
    };
  },
};

export type LogTimeItem = {
  id?: string;
  employeeId: string;
  projectId: string;
  taskId: string;
  logDate: string;
  minutes: number;
  logTime?: string;
  note?: string | null;
};

export const logService = {
  async logTimes(items: LogTimeItem[]) {
    if (!items.length) return { ok: [], errors: [] };
    const payload = await Promise.all(
      items.map(async i => ({
        ...i,
        employeeId: await resolveEmployeeId(i.employeeId),
        note: sanitizeNote(i.note) ?? null,
      }))
    );
   return fetchJson(`${LOG_ROUTES.POST_LOG_TIME_BULK}`, {
  method: 'POST',
  body: JSON.stringify(payload),
});
  },

  async createOne(item: LogTimeItem) {
    const empId = await resolveEmployeeId(item.employeeId);
    return fetchJson(`${LOG_ROUTES.POST_LOG_TIME}`, {
  method: 'POST',
  body: JSON.stringify({
    ...item,
    employeeId: empId,
    note: sanitizeNote(item.note),
  }),
});
  },

async updateOne(id: string, payload: any) {
  return fetchJson(`${LOG_ROUTES.PUT_LOG_TIME(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
},

async upsertNote(id: string, note: string) {
  return fetchJson(`${LOG_ROUTES.PUT_LOG_TIME(id)}`, {
    method: 'PUT',
    body: JSON.stringify({
      note: sanitizeNote(note),
    }),
  });
},


 async deleteLogTime(entryId: string): Promise<void> {
    if (!entryId) return;

    return fetchJson<void>(
      LOG_ROUTES.DELETE_LOG_TIME(entryId),
      {
        method: "DELETE",
      }
    );
  },


  async saveMixed(params: { creates: LogTimeItem[]; updates: LogTimeItem[] }) {
    const result = {
      created: [] as any[],
      updated: [] as any[],
      createErrors: [] as any[],
      updateErrors: [] as any[],
    };
    if (params.creates.length) {
      try {
        const r = await this.logTimes(params.creates);
        result.created = r.ok ?? [];
        result.createErrors = r.errors ?? [];
      } catch (e: any) {
        params.creates.forEach(i =>
          result.createErrors.push({ item: i, message: e.message })
        );
      }
    }
    for (const u of params.updates) {
      if (!u.id) continue;
      try {
        const r = await this.updateOne(u.id, {
          minutes: u.minutes,
          logTime: u.logTime,
          note: sanitizeNote(u.note),
        });
        result.updated.push(r);
      } catch (e: any) {
        result.updateErrors.push({ id: u.id, item: u, message: e.message });
      }
    }

    return result;
  },
};


export const logQueryService = {
  async getByEmployeeAndRange(params: {
    employeeId: string;
    from: string;
    to: string;
  }) {
    const id = await resolveEmployeeId(params.employeeId);
    const url = new URL(`${LOG_ROUTES.GET_LOGS_BY_EMPLOYEE}`);
    url.searchParams.set('employeeId', id);
    url.searchParams.set('from', params.from);
    url.searchParams.set('to', params.to);
    return fetchJson(url.toString());
  },
};

/* ───────────────────────────── employeeDirectoryService ───────────────────────────── */

export const employeeDirectoryService = {
  async getEmployeeById(employeeId: string) {
    const id = await resolveEmployeeId(employeeId);
    return fetchJson(`${EMP_DIR_ROUTES.GET_EMPLOYEE_BY_ID(id)}`);
  },
};

/* ───────────────────────────── biometricService ───────────────────────────── */

export type BiometricEntry = {
  employeeId: string;
  workTimeHHMM: string;
  processDate: string;
};

export const biometricService = {
  async getTimeEntriesByEmployeeNumber(employeeNumber: string) {
    if (!employeeNumber) return [];

    const url = BIOMETRIC_ROUTES.POST_TIME_ENTRY_BULK;

    console.log('[biometricService] Final URL =', url);

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        employeeIds: [String(employeeNumber)],
      }),
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`${res.status}: ${txt}`);
    }

    return res.json();
  },
};


/* ───────────────────────────── slaConfigService  ───────────────────────────── */

export type TimesheetSlaViewProfile = {
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY_STANDARD' | 'MONTHLY_CROSS';
};

export const slaConfigService = {
  async getTimesheetSlaViewProfile(regions: string[]) {
    return fetchJson(
      `${SLA_ROUTES.GET_TIMESHEET_VIEW_PROFILE(regions)}`
    );
  },
};

/* ───────────────────────────── MaxHoursConfig  ───────────────────────────── */


export type MaxHoursConfig = {
  configId: string;
  maxHoursDisplay?: string | null;
};
export async function getMaxHoursPerDay(): Promise<number | null> {
  try {
    const res = await fetch(
      TIME_ENTRY_SETTINGS_ROUTES.GET_MAX_HOURS_PER_DAY,
      {
        method: 'GET',
        headers: JSON_HEADERS,
        credentials: 'include', // ✅ REQUIRED (cookies / auth)
      }
    );

    if (!res.ok) return null;

    const data: MaxHoursConfig = await res.json();

    if (!data?.maxHoursDisplay) return null;

    const [h, m] = data.maxHoursDisplay.split(':').map(Number);

    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;

    // ✅ Return minutes (e.g. "08:00" → 480)
    return h * 60 + m;
  } catch (err) {
    console.error('[getMaxHoursPerDay] failed', err);
    return null;
  }
}

/* ───────────────────────────── isZeroHoursEnabled  ───────────────────────────── */

export type ZeroHoursConfigResponse = {
  configId: string;
  enabled: boolean;
};

export async function isZeroHoursAllowed(): Promise<boolean> {
  try {
    const res = await fetch(
    TIME_ENTRY_SETTINGS_ROUTES.GET_ZERO_HOURS,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      }
    );

    if (!res.ok) {
      // safest default: DO NOT allow 0 hours if API fails
      return false;
    }

    const data: ZeroHoursConfigResponse = await res.json();
    return Boolean(data?.enabled);
  } catch (e) {
    console.error('[isZeroHoursAllowed] failed', e);
    return false;
  }
}
/* ───────────────────────── Past Date Config ───────────────────────── */

export type PastDateConfigResponse = {
  id: string;
  regionCodes: string[];
  enabled: boolean;
  periodType: 'CURRENT_PAYCYCLE';
  allowedFromDate: string | null;   // YYYY-MM-DD
  payCycleEndDate: string | null;   // YYYY-MM-DD
  slaRestrictedDays?: number | null;
};

/**
 * Fetch past-date (current paycycle) configuration
 * Returns:
 *  - config object when API succeeds
 *  - null when API fails (safe fallback)
 */
export async function getPastDateConfig(
  regionCodes: string[]
): Promise<PastDateConfigResponse | null> {
  try {
    const url =
      `${TIME_ENTRY_SETTINGS_ROUTES.GET_PAST_DATE_CONFIG}` +
      `?regionCodes=${encodeURIComponent(regionCodes.join(','))}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // ✅ required
    });

    if (!res.ok) {
      // ✅ safest fallback
      return null;
    }

    const data: PastDateConfigResponse = await res.json();
    return data;
  } catch (error) {
    console.error('[getPastDateConfig] failed', error);
    return null; // ✅ safest fallback
  }
}


/* ───────────────────────── Template Restriction Config ───────────────────────── */

export type TemplateRestrictConfigResponse = {
  id: string;
  allTemplatesByDefault: boolean;
  restrictedTemplateIds: string[];
  restrictedTemplateNames: string[] | null;
};

export async function getTemplateRestrictConfig():
  Promise<TemplateRestrictConfigResponse | null> {
  try {
    const res = await fetch(
      TIME_ENTRY_SETTINGS_ROUTES.GET_TEMPLATE_RESTRICT,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      }
    );

    if (!res.ok) return null;

    const data: TemplateRestrictConfigResponse[] = await res.json();
    return data?.[0] ?? null;
  } catch (e) {
    console.error('[getTemplateRestrictConfig] failed', e);
    return null;
  }
}

/* ───────────────────────────── LeaveHolidayConfig   ───────────────────────────── */



export type LeaveHolidayConfig = {
  enabled: boolean;
  leaveTypes: string[];
  leaveDurations: string[];
  holidayIds: string[];
  holidayNames: string[];
  availableHolidays: {
    holidayName: string;
    holidayDate: string;
    holidayReason: string;
  }[];
};

export async function getLeaveHolidayConfig() {
  const url = `${TIME_ENTRY_ROUTES.GET_LEAVE_HOLIDAY_CONFIG}`;

  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch Leave/Holiday config: ${res.status}`
    );
  }

  return res.json();
}


/* ───────────────────────────── updateTimesheetStatus   ───────────────────────────── */

export type UnlockConfig = {
  validityDays: number;
  validityHours: number;
};

type UnlockConfigApiResponse = {
  validityDays?: number;
  validityHours?: number;
};

export async function fetchUnlockConfig(): Promise<UnlockConfig> {
  try {
    const data = await fetchJson<UnlockConfigApiResponse>(
      `${UNLOCK_TIMESHEET_ROUTES.GET_UNLOCK_CONFIG}`
    );

    return {
      validityDays:
        data?.validityDays ??
        UNLOCK_DEFAULTS.DEFAULT_VALIDITY_DAYS,
      validityHours:
        data?.validityHours ??
        UNLOCK_DEFAULTS.DEFAULT_VALIDITY_HOURS,
    };
  } catch (error) {
    console.warn('[fetchUnlockConfig] failed', error);

    // ✅ Safe fallback – never break UI
    return {
      validityDays: UNLOCK_DEFAULTS.DEFAULT_VALIDITY_DAYS,
      validityHours: UNLOCK_DEFAULTS.DEFAULT_VALIDITY_HOURS,
    };
  }
}


/* ───────────────────────── Leave & Permission Service ───────────────────────── */

export type TimeOff = {
  type: "PTO" | "PERMISSION" | "HOLIDAY";
  minutes: number;
  fullDay: boolean;
  label: string;
};

export type TimeOffMap = Record<string, TimeOff>;

export async function getApprovedTimeOff(
  employeeNumber: string
): Promise<TimeOffMap> {
  if (!employeeNumber) {
    // console.warn('[getApprovedTimeOff] employeeNumber missing');
    return {};
  }

  // ✅ STORE GLOBALLY (FIX)
  try {
    sessionStorage.setItem('employeeNumber', String(employeeNumber));
  } catch (err) {
    console.error(
      '[getApprovedTimeOff] failed to store employeeNumber in sessionStorage',
      err
    );
  }

  try {
    const response = await axios.get<TimeOffMap>(
      TIME_OFF_ROUTES.GET_APPROVED_TIME_OFF,
      {
        params: { employeeId: String(employeeNumber) },
        withCredentials: true,
      }
    );

    return response.data ?? {};
  } catch (error) {
    console.error(
      '[getApprovedTimeOff] API failed for employeeNumber',
      employeeNumber,
      error
    );
    return {};
  }
}