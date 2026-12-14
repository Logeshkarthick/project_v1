// ─────────────────────────────────────────────────────────────────────────────
// API Base
// ─────────────────────────────────────────────────────────────────────────────
import { API_BASE_URL } from "@/constants/APIConstants/auth/apiConstants";

// ─────────────────────────────────────────────────────────────────────────────
// User Specific Configuration (Project Visibility)
// Base: /worklogz360/projects/settings/user-specific-config
// ─────────────────────────────────────────────────────────────────────────────
const USER_SPECIFIC_CONFIG_BASE = `${API_BASE_URL}/projects/settings/user-specific-config`;

export const USER_SPECIFIC_CONFIG_API = {
  /** GET  /worklogz360/projects/settings/user-specific-config */
  GET: USER_SPECIFIC_CONFIG_BASE,
  /** PUT  /worklogz360/projects/settings/user-specific-config */
  SAVE: USER_SPECIFIC_CONFIG_BASE,
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Extended Access Status
// Base: /worklogz360/projects/extended-access-status/{projectCode}
// ─────────────────────────────────────────────────────────────────────────────
const EXTENDED_ACCESS_BASE = `${API_BASE_URL}/projects/extended-access-status`;

export const EXTENDED_ACCESS_API = {
  /**
   * GET /worklogz360/projects/extended-access-status/{projectCode}
   * Usage: EXTENDED_ACCESS_API.STATUS("PRJ-001")
   */
  STATUS: (projectCode: string) => `${EXTENDED_ACCESS_BASE}/${projectCode}`,
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Extended Access Status Values  (matches backend enum-like strings)
// ─────────────────────────────────────────────────────────────────────────────
export const EXTENDED_ACCESS_STATUS = {
  ACTIVE: "ACTIVE",
  EXTENDED_ACTIVE: "EXTENDED_ACTIVE",
  NEARING_EXPIRY: "NEARING_EXPIRY",
  EXPIRED: "EXPIRED",
  FULLY_RESTRICTED: "FULLY_RESTRICTED",
} as const;

export type ExtendedAccessStatusValue =
  (typeof EXTENDED_ACCESS_STATUS)[keyof typeof EXTENDED_ACCESS_STATUS];
