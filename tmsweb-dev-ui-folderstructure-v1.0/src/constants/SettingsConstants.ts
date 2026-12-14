import { API_BASE_URL } from "@/constants/APIConstants/auth/apiConstants";

export const SLA_API = {
  // CONFIG: `${API_BASE_URL}sla/config`,
  // CONFIG_BY_REGION: `${API_BASE_URL}/sla/config/regions`,

  TIMESHEET: {
    BY_REGIONS: `${API_BASE_URL}/sla/config/regions/timesheet`,
    UPSERT: `${API_BASE_URL}sla/config/timesheet`,
  },
  APPROVAL: {
    BY_REGIONS: `${API_BASE_URL}/sla/config/regions/approval`,
    UPSERT: `${API_BASE_URL}/sla/config/approval`,
  },
  PAYROLL: {
    BY_REGIONS: `${API_BASE_URL}/sla/config/regions/payroll`,
    UPSERT: `${API_BASE_URL}/sla/config/payroll`,
  },

  UPSERT_ALL: `${API_BASE_URL}/sla/config`,
};

export const SLA_MESSAGES = {
  CONFIG_SAVED: 'Configuration saved successfully.',
  CONFIG_DRY_RUN: 'Dry run completed. No changes were persisted.',
};

// === Audit service constants ===
export const AUDIT_BASE_URL =
  process.env.NEXT_PUBLIC_AUDIT_API_BASE?.replace(/\/$/, '') || 'http://192.168.8.90:8072';

export const AUDIT_API = {
  WORKLOGS: `${AUDIT_BASE_URL}/worklogz360/logs`,
};