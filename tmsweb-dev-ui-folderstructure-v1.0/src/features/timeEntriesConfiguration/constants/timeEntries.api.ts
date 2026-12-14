// ─── Base ─────────────────────────────────────────────────────────────────────
// Previously: @/constants/TimeEntriesSettings.ts
// Now lives inside the feature: src/features/timeEntries/constants/timeEntries.api.ts
import { API_BASE_URL } from "@/constants/apiConstants";

// ─── Max Hours Per Day ────────────────────────────────────────────────────────
const MAX_HOURS_BASE = `${API_BASE_URL}/max-hours-per-day`;
export const MAX_HOURS_API = {
  SAVE: `${MAX_HOURS_BASE}/save`,  // POST
  GET:  `${MAX_HOURS_BASE}/get`,   // GET
};

// ─── Zero Hours ───────────────────────────────────────────────────────────────
const ZERO_HOURS_BASE = `${API_BASE_URL}/zero-hours`;
export const ZERO_HOURS_API = {
  SAVE:     `${ZERO_HOURS_BASE}/save`,      // POST
  GET:      `${ZERO_HOURS_BASE}/get`,       // GET
  VALIDATE: `${ZERO_HOURS_BASE}/validate`,  // GET
};

// ─── Past Date Entry ──────────────────────────────────────────────────────────
const PAST_DATE_BASE = `${API_BASE_URL}/time-entries/past-date`;
export const PAST_DATE_API = {
  CREATE:   PAST_DATE_BASE,
  UPDATE:   (id: string) => `${PAST_DATE_BASE}/${id}`,
  TOGGLE:   (id: string) => `${PAST_DATE_BASE}/${id}/toggle`,
  GET:      PAST_DATE_BASE,
  VALIDATE: `${PAST_DATE_BASE}/validate`,
};

// ─── Future Date Entry ────────────────────────────────────────────────────────
const FUTURE_DATE_BASE = `${API_BASE_URL}/time-entries/future-date`;
export const FUTURE_DATE_API = {
  CREATE:   FUTURE_DATE_BASE,
  UPDATE:   (id: string) => `${FUTURE_DATE_BASE}/${id}`,
  GET:      FUTURE_DATE_BASE,
  VALIDATE: `${FUTURE_DATE_BASE}/validate`,
  TOGGLE_BY_ID: (id: string, enabled: boolean, updatedBy: string) =>
    `${FUTURE_DATE_BASE}/${encodeURIComponent(id)}/toggle?enabled=${encodeURIComponent(String(enabled))}&updatedBy=${encodeURIComponent(updatedBy)}`,
};

// ─── Restrict Leave & Holiday ─────────────────────────────────────────────────
const LEAVE_HOLIDAY_BASE = `${API_BASE_URL}/time-entries/leave-holiday`;
export const LEAVE_HOLIDAY_API = {
  SAVE:        `${LEAVE_HOLIDAY_BASE}/save`,
  TOGGLE:      `${LEAVE_HOLIDAY_BASE}/toggle`,
  GET:         `${LEAVE_HOLIDAY_BASE}/get`,
  VALIDATE:    `${LEAVE_HOLIDAY_BASE}/validate`,
  LEAVE_TYPES: `${LEAVE_HOLIDAY_BASE}/leave-types`,
  HOLIDAYS:    `${LEAVE_HOLIDAY_BASE}/holidays`,
};

// ─── Template Restriction ─────────────────────────────────────────────────────
const TEMPLATE_BASE          = `${API_BASE_URL}/templates`;
const TEMPLATE_RESTRICT_BASE = `${API_BASE_URL}/template-restrict`;
export const TEMPLATE_API = {
  GET_ALL:          `${TEMPLATE_BASE}/getAllTemplates`,
  GET_CONFIG_BY_ID: (id: string) => `${TEMPLATE_RESTRICT_BASE}/${id}`,
  UPDATE_CONFIG:    (id: string) => `${TEMPLATE_RESTRICT_BASE}/${id}`,
  LIST_CONFIGS:     `${TEMPLATE_RESTRICT_BASE}/list`,
  CREATE_CONFIG:    TEMPLATE_RESTRICT_BASE,
  VALIDATE:         `${TEMPLATE_RESTRICT_BASE}/validate/template`,
};

// ─── Status Exception (Sections 7 & 8) ───────────────────────────────────────
const STATUS_EXCEPTION_BASE = `${API_BASE_URL}/time-entries`;
export const STATUS_EXCEPTION_API = {
  SAVE_OR_UPDATE: `${STATUS_EXCEPTION_BASE}/save`,
  GET_CONFIG:     `${STATUS_EXCEPTION_BASE}/get`,
  STATUS_MASTER:  `${STATUS_EXCEPTION_BASE}/status-master`,
  GET_EFFECTIVE:  `${STATUS_EXCEPTION_BASE}/effective`,
  VALIDATE:       `${STATUS_EXCEPTION_BASE}/validate`,
};

// ─── Unlock Config (Section 9) ────────────────────────────────────────────────
const UNLOCK_BASE  = `${API_BASE_URL}/time-entries`;
const WINDOWS_BASE = `${API_BASE_URL}/unlock/windows`;
export const UNLOCK_API = {
  CONFIG:           `${UNLOCK_BASE}/unlock-config`,
  UNLOCK_TIMESHEET: `${UNLOCK_BASE}/unlock/timesheet`,
  UNLOCK_APPROVAL:  `${UNLOCK_BASE}/unlock/approval`,
  WINDOWS:          WINDOWS_BASE,
  WINDOWS_ACTIVE:   `${WINDOWS_BASE}/active`,
};

// ─── Full Config (single save-all / get-all) ──────────────────────────────────
const FULL_CONFIG_BASE = `${API_BASE_URL}/time-entries`;
export const FULL_CONFIG_API = {
  SAVE_ALL: `${FULL_CONFIG_BASE}/save-all`,
  GET_ALL:  `${FULL_CONFIG_BASE}/get-all`,
};
