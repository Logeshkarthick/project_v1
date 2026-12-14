import {
  USER_SPECIFIC_CONFIG_API,
  EXTENDED_ACCESS_API,
} from "../constants/UserSpecificConfigConstants";
import api from "@/lib/axios";

// ─────────────────────────────────────────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────────────────────────────────────────

/** Matches backend UserSpecificConfigDTO */
export interface UserSpecificConfigDTO {
  /** Number of days a project remains visible after completion. 0 = fully restricted. */
  projectVisibilityDays: number;
}

/**
 * Matches backend ExtendedAccessStatusDTO.
 * Status values: ACTIVE | EXTENDED_ACTIVE | NEARING_EXPIRY | EXPIRED | FULLY_RESTRICTED
 */
export interface ExtendedAccessStatusDTO {
  /** ACTIVE | EXTENDED_ACTIVE | NEARING_EXPIRY | EXPIRED | FULLY_RESTRICTED */
  status: string;
  /** Display message — render directly in the UI per AC */
  message: string;
  /** ISO date string — used in "until DD MMM YYYY" messages */
  expiryDate: string | null;
  canLogTime: boolean;
  canCreateIssue: boolean;
  canEditIssue: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Service
// ─────────────────────────────────────────────────────────────────────────────
export const userSpecificConfigService = {
  // ── User Specific Config ────────────────────────────────────────────────

  /**
   * Fetches the current "project visibility after completion" configuration.
   * GET /worklogz360/projects/settings/user-specific-config
   */
  getConfig: async (): Promise<UserSpecificConfigDTO> => {
    const { data } = await api.get<UserSpecificConfigDTO>(
      USER_SPECIFIC_CONFIG_API.GET
    );
    return data;
  },

  /**
   * Saves the "project visibility after completion" configuration.
   * PUT /worklogz360/projects/settings/user-specific-config
   */
  saveConfig: async (
    payload: UserSpecificConfigDTO
  ): Promise<UserSpecificConfigDTO> => {
    const { data } = await api.put<UserSpecificConfigDTO>(
      USER_SPECIFIC_CONFIG_API.SAVE,
      payload
    );
    return data;
  },

  // ── Extended Access Status ──────────────────────────────────────────────

  /**
   * Retrieves the extended access status for a specific project.
   * GET /worklogz360/projects/extended-access-status/{projectCode}
   *
   * Possible statuses:
   *   ACTIVE            – project is live, no restriction
   *   EXTENDED_ACTIVE   – project deactivated but still within visibility window
   *   NEARING_EXPIRY    – approaching end of visibility window (notify user)
   *   EXPIRED           – visibility window ended, time logging blocked
   *   FULLY_RESTRICTED  – 0-day config or hard block; all actions restricted
   */
  getExtendedAccessStatus: async (
    projectCode: string
  ): Promise<ExtendedAccessStatusDTO> => {
    const { data } = await api.get<ExtendedAccessStatusDTO>(
      EXTENDED_ACCESS_API.STATUS(projectCode)
    );
    return data;
  },
};
