// constants/MyEntriesConstants.ts
import { API_BASE_URL } from "@/constants/APIConstants/auth/apiConstants";
export const BIOMETRIC_API_BASE_URL =
  process.env.NEXT_PUBLIC_BIOMETRIC_API_BASE_URL ?? 'http://192.168.8.90:8086';
   export const LEAVE_API_BASE_URL =
  process.env.NEXT_PUBLIC_LEAVE_API_BASE_URL ?? 'http://localhost:8077';


// ---------------- Prefixes ----------------
export const API_PREFIX = `${API_BASE_URL}`;
export const TASKS_PREFIX = `${API_BASE_URL}/tasks`;
export const LOGS_PREFIX = `${API_BASE_URL}/myentries`;
export const BIOMETRIC_PREFIX = `${BIOMETRIC_API_BASE_URL}/Biometric_Api`;
export const SLA_PREFIX = `${API_BASE_URL}/sla/config/regions`;
// ---------------- Employee ----------------
export const EMPLOYEE_ROUTES = {
  GET_PROJECTS_BY_EMPLOYEE_ID: (id: string) =>
    `${API_BASE_URL}/employees/getProjectsByEmployeeId/${encodeURIComponent(id)}`,
  GET_EMPLOYEE_BY_EMPLOYEE_ID: (id: string) =>
    `${API_BASE_URL}/employees/getEmployeeByEmployeeId?employeeId=${encodeURIComponent(id)}`,
  
  GET_APPROVER_STATUS_BY_EMPLOYEE_ID: (id: string) =>
    `${API_BASE_URL}/employees/approvers/status/${encodeURIComponent(id)}`,
};
// ---------------- Tasks ----------------
export const TASK_ROUTES = {
  GET_TASK_NAMES_HIERARCHY_BY_PROJECT_ID: (projectId: string) =>
    `${TASKS_PREFIX}/getTaskNamesHierarchyByProjectId?projectId=${encodeURIComponent(projectId)}`,
  GET_CHILD_TASKS_BY_PARENT_ID: (parentId: string) =>
    `${TASKS_PREFIX}/getChildTasksByParentId?parentTaskId=${encodeURIComponent(parentId)}`,
};

// ---------------- Logs / MyEntries ----------------
export const LOG_ROUTES = {
  POST_LOG_TIME: `${LOGS_PREFIX}/logtimes`,
  POST_LOG_TIME_BULK: `${LOGS_PREFIX}/logtimes/saveMyEntries`,
  GET_LOGS_BY_EMPLOYEE: `${LOGS_PREFIX}/logtimes/by-employee`,
  PUT_LOG_TIME: (id: string) =>
    `${LOGS_PREFIX}/logtimes/${encodeURIComponent(id)}`,
  GET_TIMESHEET_DAY: (empId: string, date: string) =>
    `${LOGS_PREFIX}/timesheet-days/${encodeURIComponent(empId)}/${encodeURIComponent(date)}`,
  UPDATE_TIMESHEET_STATUS: (timesheetId: string) =>
    `/myentries/timesheet-days/command/${timesheetId}/status`,
  GET_TIMESHEET_RANGE: (empId: string, start: string, end: string) =>
    `${LOGS_PREFIX}/timesheet-days/${encodeURIComponent(empId)}?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
  DELETE_LOG_TIME: (id: string) =>
    `${LOGS_PREFIX}/logtimes/${encodeURIComponent(id)}`,


};

// ---------------- Employee Directory ----------------
export const EMP_DIR_ROUTES = {
  GET_EMPLOYEE_BY_ID: (id: string) =>
    `http://localhost:8080/worklogz360/employees/getEmployeeDetailsById?employeeId=${encodeURIComponent(id)}`,
};


// ---------------- Biometric ----------------
export const BIOMETRIC_ROUTES = {
  POST_TIME_ENTRY_BULK: `${BIOMETRIC_PREFIX}/time-entry/bulk`,
};

// ---------------- SLA / View Profile ----------------
export const SLA_ROUTES = {
  GET_TIMESHEET_VIEW_PROFILE: (regions: string[]) =>
    `${SLA_PREFIX}/timesheet/view-profile?regions=${encodeURIComponent(regions.join(','))}`,
  GET_SLA_TIME: () => `${SLA_PREFIX}/sla-time`,
};

// ---------------- Default Region Codes ----------------
export const DEFAULT_REGION_CODES = (process.env.NEXT_PUBLIC_REGION_CODES ?? 'IN')
  .split(',')
  .map(r => r.trim())
  .filter(Boolean);

// ---------------- Time Entries / Leave & Holiday ----------------
export const TIME_ENTRY_ROUTES = {
  GET_LEAVE_HOLIDAY_CONFIG:
    '/worklogz360/time-entries/leave-holiday/get',
};

// ---------------- Unlock timesheet ----------------

export const UNLOCK_TIMESHEET_ROUTES = {
  GET_UNLOCK_CONFIG:
    `${API_BASE_URL}/time-entries/unlock-config`,
};

export const UNLOCK_DEFAULTS = {
  DEFAULT_VALIDITY_DAYS: 0,
  DEFAULT_VALIDITY_HOURS: 0,
};

export const UNLOCK_UI = {
  ICON: '🔓',
  LABEL: 'Unlocked',
  EXPIRED_LABEL: 'Unlock expired',
  TOOLTIP_PREFIX: 'Unlocked',
};

// ---------------- Leave & Permission Routes ----------------
export const TIME_OFF_ROUTES = {
  GET_APPROVED_TIME_OFF:
    `${LEAVE_API_BASE_URL}/worklogz360/time-off/approved`
};

export const TIME_ENTRY_SETTINGS_ROUTES = {
  GET_MAX_HOURS_PER_DAY:`${API_BASE_URL}/max-hours-per-day/get`,
  GET_ZERO_HOURS: `${API_BASE_URL}/zero-hours/get`,
  GET_PAST_DATE_CONFIG: `${API_BASE_URL}/time-entries/past-date`,
  GET_TEMPLATE_RESTRICT: `${API_BASE_URL}/template-restrict/list`,
};
