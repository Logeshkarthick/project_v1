import type { Option } from "../types/timeEntries.types";

// ─── Admin / Region context ───────────────────────────────────────────────────
export const ADMIN_ID = "admin-001";
export const REGION_CODE = "IN";

// ─── Static dropdown option constants ────────────────────────────────────────
export const TYPE_OF_ENTRY_OPTS: Option[] = [
  { label: "Rejected", value: "Rejected" },
  { label: "Un-Approved", value: "Un-Approved" },
];

export const PAST_PERIOD_OPTS: Option[] = [
  { label: "Current Pay Cycle", value: "current_paycycle" },
  { label: "Current Month", value: "current_month" },
];

export const FUTURE_PERIOD_OPTS: Option[] = [
  { label: "Current Pay Cycle", value: "current_paycycle" },
  { label: "Current Timesheet SLA", value: "sla" },
];

export const LEAVE_DURATION_OPTS: Option[] = [
  { label: "Full day", value: "full" },
  { label: "Half day", value: "half" },
];

export const LEAVE_TYPE_FALLBACK_OPTS: Option[] = [
  { label: "CL", value: "CL" },
  { label: "PL", value: "PL" },
];

export const USER_TYPE_OPTS: Option[] = [
  { label: "Approver", value: "Approver" },
];

export const USER_ACTION_OPTS: Option[] = [
  { label: "Reject", value: "Reject" },
  { label: "Unapprove", value: "Unapprove" },
];

// ─── Shared card styles ───────────────────────────────────────────────────────
export const cardStyle: React.CSSProperties = {
  background: "#E5E3F2",
  border: "1px solid #E0E2F9",
  borderRadius: "12px",
  padding: "16px 20px",
  marginBottom: "14px",
};

export const cardHeaderStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "16px",
};
