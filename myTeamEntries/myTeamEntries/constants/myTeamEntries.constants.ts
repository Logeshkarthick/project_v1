export const BACKEND_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_BASE_URL ?? "http://localhost:8065";

export const TEAM_ENTRIES_BASE_URL =
  process.env.NEXT_PUBLIC_TEAM_ENTRIES_BASE_URL ?? "http://localhost:8081";

export const API_ENDPOINTS = {
  APPROVALS: "/api/v1/approvals",
  L2_APPROVAL_COMPLETE: "/api/v1/approval/l2/complete",
  EMPLOYEE_INFO: "/api/v1/employee/info",
  EMPLOYEE_BULK_INFO: "/api/v1/employees/bulk",
  TASKS_BY_EMPLOYEE:
    "http://localhost:8087/worklogz360/tasks/getTasksByEmployeeId",
  JBPM_LATEST_PIDS: `${BACKEND_BASE_URL}/tms/api/v1/approval/latest-pids/by-employees-logdates`,
  JBPM_COMPLETE: `${BACKEND_BASE_URL}/tms/api/v1/approval/complete`,
  GET_APPROVALS_BY_APPROVER: `${BACKEND_BASE_URL}/tms/api/v1/approval/getApprovalsByApprover`,
  TEAM_ENTRIES_APPROVALS: `${TEAM_ENTRIES_BASE_URL}/worklogz360/employees/v1/approvals/team-entries`,
};

// Biometric API - Correct endpoints
export const BIOMETRIC_API_BASE_URL =
  process.env.NEXT_PUBLIC_BIOMETRIC_API_BASE_URL ?? "http://192.168.8.90:8086";
export const BIOMETRIC_PREFIX = `${BIOMETRIC_API_BASE_URL}/Biometric_Api/time-entry`;

export const BIOMETRIC_ROUTES = {
  POST_TIME_ENTRY_BULK: `${BIOMETRIC_PREFIX}/v1/bulk`,
  GET_TIME_ENTRY_BY_EMPLOYEE_ID: `${BIOMETRIC_PREFIX}/v1/{employeeId}`,
};

export const STATUS = {
  L2_PENDING_WITHAPPROVED: "L2_PENDING_WITHAPPROVED",
  L2_PENDING_WITHOUTAPPROVED: "L2_PENDING_WITHOUTAPPROVED",
  L3_PENDING_WITHAPPROVED: "L3_PENDING_WITHAPPROVED",
  L3_PENDING_WITHOUTAPPROVED: "L3_PENDING_WITHOUTAPPROVED",
  L4_PENDING_WITHAPPROVED: "L4_PENDING_WITHAPPROVED",
  L4_PENDING_WITHOUTAPPROVED: "L4_PENDING_WITHOUTAPPROVED",
  L5_PENDING_WITHAPPROVED: "L5_PENDING_WITHAPPROVED",
  L5_PENDING_WITHOUTAPPROVED: "L5_PENDING_WITHOUTAPPROVED",
  L1_REJECTED: "L1_REJECTED",
  L2_REJECTED: "L2_REJECTED",
  L3_REJECTED: "L3_REJECTED",
  L4_REJECTED: "L4_REJECTED",
  L5_REJECTED: "L5_REJECTED",
  FULLY_APPROVED: "FULLY_APPROVED",
  PAYROLL_ENDED: "PAYROLL_ENDED",
  EXPIRED: "EXPIRED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PENDING: "PENDING",
  L2_PENDING: "L2_PENDING",
  AWAITING: "AWAITING",
  LESS_TIME: "LESS_TIME",
  ESTIMATED: "ESTIMATED",
};

export const MESSAGES = {
  LOADING: "Loading approvals…",
  NO_DATA: "No timesheet entries for this period",
  NO_FILTER_RESULTS: "No results match the filter criteria",
  ADJUST_FILTERS: "Try adjusting your filters to see more results",
  CLEAR_FILTERS: "Clear All Filters",
  APPROVE_SUCCESS: "Timesheets approved successfully",
  REJECT_SUCCESS: "Timesheets rejected successfully",
  APPROVE_ERROR: "Failed to approve timesheets",
  REJECT_ERROR: "Failed to reject timesheets",
  FETCH_ERROR: "Failed to load approvals",
  RETRY: "Retry",
};

export const FALLBACK_ISSUE_TYPES = ["Bug", "Feature", "Task", "Epic", "Story"];
export const FALLBACK_ISSUE_IDS = [
  "ISS-001",
  "ISS-002",
  "ISS-003",
  "ISS-004",
  "ISS-005",
];
export const FALLBACK_ISSUE_NAMES = [
  "Login Issue",
  "Dashboard UI",
  "API Integration",
  "Database Optimization",
  "Documentation",
];

export const ISSUE_TYPES = FALLBACK_ISSUE_TYPES;
export const ISSUE_IDS = FALLBACK_ISSUE_IDS;
export const ISSUE_NAMES = FALLBACK_ISSUE_NAMES;
