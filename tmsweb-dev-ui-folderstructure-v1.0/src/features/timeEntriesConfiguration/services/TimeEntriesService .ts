// src/features/timeEntries/services/timeEntriesService.ts

import { fetchWithAuth } from "@/shared/lib/fetchClient";
import {
  MAX_HOURS_API,
  ZERO_HOURS_API,
  PAST_DATE_API,
  FUTURE_DATE_API,
  TEMPLATE_API,
  STATUS_EXCEPTION_API,
  UNLOCK_API,
  LEAVE_HOLIDAY_API,
  FULL_CONFIG_API,
} from "@/features/timeEntriesConfiguration/constants/timeEntries.api";
import api from "@/lib/axios";

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Max Hours Per Day
// ─────────────────────────────────────────────────────────────────────────────
export interface MaxHoursRequestDto {
  maxHoursDisplay: string; // "08:00"
}
export interface MaxHoursResponseDto {
  configId?: string;
  maxHoursDisplay: string;
  message?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Zero Hours
// ─────────────────────────────────────────────────────────────────────────────
export interface ZeroHoursRequestDto {
  enabled: boolean;
}
export interface ZeroHoursResponseDto {
  configId?: string;
  enabled: boolean;
  message?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Past Date Entry (single-tenant)
// ─────────────────────────────────────────────────────────────────────────────
export interface PastDateConfigRequest {
  regionCodes: string[]; // REQUIRED (first element is used as primary region)
  enabled?: boolean;
  allowedEntryTypes?: string[]; // ["APPROVED","REJECTED","UNAPPROVED"] — backend normalizes
  periodType?: string; // "CURRENT_PAYCYCLE" | "CURRENT_MONTH" (backend canonicalizes labels)
  updatedBy?: string;
}
export interface PastDateConfigResponse {
  id: string;
  regionCodes: string[];
  enabled: boolean;
  allowedEntryTypes: string[];
  periodType: string;
  allowedUpToDate?: string;
  slaRestrictedDays?: number | null;
  allowedFromDate?: string;
  payCycleEndDate?: string | null;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}
export interface PastDateValidationRequest {
  // orgId REMOVED
  entryDate: string; // "YYYY-MM-DD"
  entryType: string; // "APPROVED" | "REJECTED" | "UNAPPROVED" (backend normalizes)
  regionCode?: string; // if your validate endpoint uses region now
}
export interface DateValidationResponse {
  allowed: boolean;
  errorMessage?: string;
  allowedFromDate?: string;
  payCycleEndDate?: string;
  allowedUpToDate?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Future Date Entry (single-tenant)
// ─────────────────────────────────────────────────────────────────────────────
export interface FutureDateConfigRequest {
  enabled?: boolean;

  regionCodes: string[]; // REQUIRED
  periodType?: string; // "CURRENT_PAYCYCLE" | "CURRENT_TIMESHEET_SLA"
  updatedBy?: string;
}
export interface FutureDateConfigResponse {
  id: string;
  enabled?: boolean;
  futureDateEnabled?: boolean;
  regionCodes: string[];
  periodType: string;
  timesheetSlaFrequency?: string;
  applicableForFrequency?: boolean;
  allowedUpToDate?: string;
  payCycleEndDate?: string | null;
  slaWindowEndDate?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Leave/Holiday Config
// ─────────────────────────────────────────────────────────────────────────────
export interface LeaveHolidayRequestDto {
  // whether restriction is active
  enabled: boolean;

  leaveTypes?: string[];
  leaveDurations?: string[];
  holidayIds?: string[];

  updatedBy?: string;
}

export interface LeaveHolidayResponseDto {
  configId: string;
  enabled: boolean;

  // resolved/enriched data from backend
  leaveTypes?: string[];
  holidayIds?: string[];
  leaveDurations?: string[];
  holidayNames?: string[];
  availableLeaveTypes?: LeaveTypeDto[];
  availableHolidays?: HolidayDto[];

  message?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Validation
// ─────────────────────────────────────────────────────────────────────────────
export interface LeaveHolidayValidateRequestDto {
  employeeId: string; // per your log: request.getEmployeeId()
  entryDate: string; // "YYYY-MM-DD" per your log: request.getEntryDate()

  // Optional context: template/status if backend considers
  templateId?: string;
  statusId?: string;
  regionCode?: string;
}

export interface LeaveHolidayValidateResponseDto {
  allowed: boolean;
  message?: string;

  // Optional helpful hints for UI
  reasonCode?: string; // e.g., "ON_LEAVE", "HOLIDAY"
  leaveTypeName?: string;
  holidayName?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Master Data DTOs — align with your backend when available
// ─────────────────────────────────────────────────────────────────────────────
export interface LeaveTypeDto {
  leaveType: string;
  leaveCategory?: string;
}

export interface HolidayDto {
  id: string;
  holidayId: number;
  holidayName: string;
  holidayDate: string; // "YYYY-MM-DD"
  holidayReason?: string;
}
// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Template Restriction (single-tenant, id-based)
// ─────────────────────────────────────────────────────────────────────────────
export interface TemplateResponseDTO {
  id: string;
  templateName: string;
  active: boolean;
}
export interface TemplateRestrictRequest {
  // orgId REMOVED
  allTemplatesByDefault?: boolean; // true => restrict ALL templates
  restrictedTemplateIds?: string[]; // used only when allTemplatesByDefault=false
  updatedBy?: string;
}
export interface TemplateRestrictResponse {
  id: string; // NEW (returned from POST/GET/PUT)
  allTemplatesByDefault: boolean;
  restrictedTemplateIds: string[];
  restrictedTemplateNames?: string[]; // enriched for UI
  updatedBy?: string;
  updatedAt?: string;
}
export interface TemplateValidateRequest {
  // orgId REMOVED
  templateId: string;
  templateName?: string;
}
export interface TemplateValidateResponse {
  allowed: boolean;
  errorMessage: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Status Exception (7 & 8) — remove orgId
// ─────────────────────────────────────────────────────────────────────────────
export interface ApproverExceptionGroupRequest {
  approverId?: string;
  userTypes?: string[]; // ["Approver"]
  userActions?: string[]; // ["Reject","Unapprove"]
  exemptedStatuses?: string[];
}
export interface StatusExceptionConfigRequest {
  // orgId REMOVED
  regionCodes?: string[];
  restrictedStatuses?: string[]; // NOT EMPTY
  groups?: ApproverExceptionGroupRequest[];
}
export interface ApproverExceptionGroupResponse {
  groupKey: string;
  userTypes: string[];
  userActions: string[];
  exemptedStatuses: string[];
}
export interface StatusExceptionConfigResponse {
  id: string;
  regionCodes?: string[];
  restrictedStatuses?: string[]; // NOT EMPTY

  groups?: ApproverExceptionGroupResponse[];
  defaultsInitialized?: boolean;
  createdAt?: string;
  updatedAt?: string;
}
export interface ValidateTimeEntryRequest {
  // orgId REMOVED
  templateId: string;
  statusId: string;
  userType: string;
  approverId?: string;
}
export interface ValidateTimeEntryResponse {
  allowed: boolean;
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// DTOs — Unlock Config (single-tenant, no orgId)
// ─────────────────────────────────────────────────────────────────────────────
export interface UnlockConfigRequest {
  validityDays: number;
  validityHours: number;
  notifyBeforeMinutes?: number;
  updatedBy?: string;
}
export interface UnlockConfigResponse {
  id: string;
  validityDays: number;
  validityHours: number;
  notifyBeforeMinutes: number;
  updatedBy?: string;
  updatedAt?: string;
}
export interface UnlockActionRequest {
  userId: string;
  initiatedBy: string;
}
export interface UnlockWindowResponse {
  id: string;
  userId: string;
  type: "TIMESHEET" | "APPROVAL";
  startedAt: string;
  expiresAt: string;
  remainingSeconds: number;
  status: string;
}
export interface UnlockWindowStatusResponse {
  timesheetUnlocked: boolean;
  timesheetRemainingSeconds: number | null;
  approvalUnlocked: boolean;
  approvalRemainingSeconds: number | null;
  message: string;
}

export interface TimeEntryFullConfigRequest {
  // Story 1
  maxHoursDisplay?: string;
  maxHoursActive?: boolean;
  // Story 2
  zeroHoursEnabled?: boolean;
  // Story 3
  pastDateEnabled?: boolean;
  allowedEntryTypes?: string[];
  pastPeriodType?: string;
  regionCodes?: string[];
  // Story 4
  futureDateEnabled?: boolean;
  futurePeriodType?: string;
  // Story 5
  leaveHolidayEnabled?: boolean;
  leaveTypes?: string[];
  leaveDurations?: string[];
  holidayIds?: string[];
  // Story 6
  allTemplatesByDefault?: boolean;
  restrictedTemplateIds?: string[];
  // Story 7
  restrictedStatuses?: string[];
  // Story 8
  groups?: ApproverExceptionGroupRequest[];
  // Story 9
  unlockValidityDays?: number;
  unlockValidityHours?: number;
}

export interface TimeEntryFullConfigResponse {
  id?: string;
  // Story 1
  maxHoursDisplay?: string;
  maxHoursActive?: boolean;
  // Story 2
  zeroHoursEnabled?: boolean;
  // Story 3
  pastDateEnabled?: boolean;
  allowedEntryTypes?: string[];
  pastPeriodType?: string;
  regionCodes?: string[];
  // Story 4
  futureDateEnabled?: boolean;
  futurePeriodType?: string;
  // Story 5
  leaveHolidayEnabled?: boolean;
  leaveTypes?: string[];
  leaveDurations?: string[];
  holidayIds?: string[];
  holidayNames?: string[];
  // Story 6
  allTemplatesByDefault?: boolean;
  restrictedTemplateIds?: string[];
  // Story 7
  restrictedStatuses?: string[];
  // Story 8
  groups?: ApproverExceptionGroupResponse[];
  // Story 9
  unlockValidityDays?: number;
  unlockValidityHours?: number;
  createdAt?: string;
  updatedAt?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Service
// ─────────────────────────────────────────────────────────────────────────────
export const timeEntriesService = {
  // ── Max Hours ──────────────────────────────────────────────────────────────
  getMaxHoursConfig: async (): Promise<MaxHoursResponseDto> => {
    const { data } = await api.get<MaxHoursResponseDto>(MAX_HOURS_API.GET, {
      withCredentials: true,
    });
    return data;
  },
  saveMaxHoursConfig: async (
    payload: MaxHoursRequestDto,
    adminId: string,
  ): Promise<MaxHoursResponseDto> => {
    const { data } = await api.post<MaxHoursResponseDto>(
      MAX_HOURS_API.SAVE,
      payload,
    );
    return data;
  },

  // ── Zero Hours ─────────────────────────────────────────────────────────────
  getZeroHoursConfig: async (): Promise<ZeroHoursResponseDto> => {
    const { data } = await api.get<ZeroHoursResponseDto>(ZERO_HOURS_API.GET);
    return data;
  },
  saveZeroHoursConfig: async (
    payload: ZeroHoursRequestDto,
    adminId: string,
  ): Promise<ZeroHoursResponseDto> => {
    const { data } = await api.post<ZeroHoursResponseDto>(
      ZERO_HOURS_API.SAVE,
      payload,
    );
    return data;
  },
  validateZeroHours: async (): Promise<ZeroHoursResponseDto> => {
    const { data } = await api.get<ZeroHoursResponseDto>(
      ZERO_HOURS_API.VALIDATE,
    );
    return data;
  },

  // ── Past Date (single-tenant) ──────────────────────────────────────────────
  getPastDateConfig: async (
    regionCodes: string,
  ): Promise<PastDateConfigResponse> => {
    const { data } = await api.get<PastDateConfigResponse>(PAST_DATE_API.GET, {
      params: { regionCodes }, //  singular
    });
    return data;
  },
  createPastDateConfig: async (
    payload: PastDateConfigRequest,
  ): Promise<PastDateConfigResponse> => {
    const { data } = await api.post<PastDateConfigResponse>(
      PAST_DATE_API.CREATE,
      payload,
    );
    return data;
  },
  updatePastDateConfig: async (
    id: string,
    payload: PastDateConfigRequest,
  ): Promise<PastDateConfigResponse> => {
    const { data } = await api.put<PastDateConfigResponse>(
      PAST_DATE_API.UPDATE(id),
      payload,
    );
    return data;
  },
  togglePastDateConfig: async (
    id: string,
    enabled: boolean,
    updatedBy: string,
  ): Promise<PastDateConfigResponse> => {
    const { data } = await api.patch<PastDateConfigResponse>(
      PAST_DATE_API.TOGGLE(id),
      null,
      { params: { enabled, updatedBy } },
    );
    return data;
  },
  validatePastDate: async (
    payload: PastDateValidationRequest,
  ): Promise<DateValidationResponse> => {
    const { data } = await api.post<DateValidationResponse>(
      PAST_DATE_API.VALIDATE,
      payload, // ensure backend ValidationRequest removed orgId & accepts regionCode if required
    );
    return data;
  },

  // ── Future Date (single-tenant) ────────────────────────────────────────────
  getFutureDateConfig: async (
    regionCodes: string, // backend expects string (e.g. "IN")
  ): Promise<FutureDateConfigResponse> => {
    const { data } = await api.get<FutureDateConfigResponse>(
      FUTURE_DATE_API.GET,
      {
        params: { regionCodes }, //  plural name, single value string
      },
    );

    const enabled =
      typeof data.futureDateEnabled === "boolean"
        ? data.futureDateEnabled
        : Boolean(data.enabled);

    return { ...data, enabled };
  },
  createFutureDateConfig: async (
    payload: FutureDateConfigRequest,
  ): Promise<FutureDateConfigResponse> => {
    const { data } = await api.post<FutureDateConfigResponse>(
      FUTURE_DATE_API.CREATE,
      payload,
    );

    const enabled =
      typeof data.futureDateEnabled === "boolean"
        ? data.futureDateEnabled
        : Boolean(data.enabled);

    return { ...data, enabled };
  },
  updateFutureDateConfig: async (
    id: string,
    payload: FutureDateConfigRequest,
  ): Promise<FutureDateConfigResponse> => {
    const { data } = await api.put<FutureDateConfigResponse>(
      FUTURE_DATE_API.UPDATE(id),
      payload,
    );
    return data;
  },
  validateFutureDate: async (
    payload: PastDateValidationRequest, // reuse DTO; ensure backend ValidationRequest isn’t expecting orgId
  ): Promise<DateValidationResponse> => {
    const { data } = await api.post<DateValidationResponse>(
      FUTURE_DATE_API.VALIDATE,
      payload,
    );
    return data;
  },

  toggleFutureDateById: async (
    id: string,
    enabled: boolean,
    updatedBy: string,
  ): Promise<FutureDateConfigResponse> => {
    let url = FUTURE_DATE_API.TOGGLE_BY_ID(id, enabled, updatedBy);

    const { data } = await api.patch<FutureDateConfigResponse>(url);
    return data;
  },

  // ── Leave & Holiday Restriction ────────────────────────────────────────────
  saveLeaveHolidayConfig: async (
    payload: LeaveHolidayRequestDto,
    adminId: string,
  ): Promise<LeaveHolidayResponseDto> => {
    const { data } = await api.post<LeaveHolidayResponseDto>(
      LEAVE_HOLIDAY_API.SAVE,
      payload,
    );
    return data;
  },

  toggleLeaveHoliday: async (
    enabled: boolean,
    adminId: string,
  ): Promise<LeaveHolidayResponseDto> => {
    const { data } = await api.patch<LeaveHolidayResponseDto>(
      LEAVE_HOLIDAY_API.TOGGLE,
      null,
      {
        params: { enabled },
      },
    );
    return data;
  },

  getLeaveHolidayConfig: async (): Promise<LeaveHolidayResponseDto> => {
    const { data } = await api.get<LeaveHolidayResponseDto>(
      LEAVE_HOLIDAY_API.GET,
      { withCredentials: true },
    );

    return data;
  },
  validateLeaveHolidayEntry: async (
    payload: LeaveHolidayValidateRequestDto,
  ): Promise<LeaveHolidayValidateResponseDto> => {
    const { data } = await api.post<LeaveHolidayValidateResponseDto>(
      LEAVE_HOLIDAY_API.VALIDATE,
      payload,
    );
    return data;
  },

  getAvailableLeaveTypes: async (): Promise<LeaveTypeDto[]> => {
    const { data } = await api.get<LeaveTypeDto[]>(
      LEAVE_HOLIDAY_API.LEAVE_TYPES,
    );
    return data;
  },

  getAvailableHolidays: async (): Promise<HolidayDto[]> => {
    const { data } = await api.get<HolidayDto[]>(LEAVE_HOLIDAY_API.HOLIDAYS);
    return data;
  },

  // ── Template Restriction (id-based) ────────────────────────────────────────
  getAllTemplates: async (): Promise<TemplateResponseDTO[]> => {
    const { data } = await api.get<TemplateResponseDTO[]>(TEMPLATE_API.GET_ALL);
    return data;
  },
  createTemplateRestrictConfig: async (
    payload: TemplateRestrictRequest,
  ): Promise<TemplateRestrictResponse> => {
    const { data } = await api.post<TemplateRestrictResponse>(
      TEMPLATE_API.CREATE_CONFIG,
      payload,
    );
    return data;
  },
  updateTemplateRestrictConfig: async (
    id: string,
    payload: TemplateRestrictRequest,
  ): Promise<TemplateRestrictResponse> => {
    const { data } = await api.put<TemplateRestrictResponse>(
      TEMPLATE_API.UPDATE_CONFIG(id),
      payload,
    );
    return data;
  },
  getTemplateRestrictConfigById: async (
    id: string,
  ): Promise<TemplateRestrictResponse> => {
    const { data } = await api.get<TemplateRestrictResponse>(
      TEMPLATE_API.GET_CONFIG_BY_ID(id),
    );
    return data;
  },
  listTemplateRestrictConfigs: async (): Promise<
    TemplateRestrictResponse[]
  > => {
    const { data } = await api.get<TemplateRestrictResponse[]>(
      TEMPLATE_API.LIST_CONFIGS,
    );
    return data;
  },
  validateTemplate: async (
    configId: string,
    payload: TemplateValidateRequest,
  ): Promise<TemplateValidateResponse> => {
    const { data } = await api.post<TemplateValidateResponse>(
      `${TEMPLATE_API.VALIDATE}?id=${encodeURIComponent(configId)}`,
      payload,
    );
    return data;
  },

  // ── Status Exception (no orgId) ────────────────────────────────────────────
  getStatusMaster: async (): Promise<string[]> => {
    const { data } = await api.get<string[]>(
      STATUS_EXCEPTION_API.STATUS_MASTER,
    );
    return data;
  },
  getStatusExceptionConfig:
    async (): Promise<StatusExceptionConfigResponse> => {
      const { data } = await api.get<StatusExceptionConfigResponse>(
        STATUS_EXCEPTION_API.GET_CONFIG,
      );
      return data;
    },
  saveStatusExceptionConfig: async (
    payload: StatusExceptionConfigRequest,
  ): Promise<StatusExceptionConfigResponse> => {
    const { data } = await api.post<StatusExceptionConfigResponse>(
      STATUS_EXCEPTION_API.SAVE_OR_UPDATE,
      payload,
    );
    return data;
  },

  getEffectiveStatuses: async (
    userType: string,
    approverId?: string,
  ): Promise<Set<string>> => {
    const { data } = await api.get<Set<string>>(
      STATUS_EXCEPTION_API.GET_EFFECTIVE,
      {
        params: { userType, approverId },
      },
    );
    return data;
  },

  validateTimeEntry: async (
    payload: ValidateTimeEntryRequest,
  ): Promise<ValidateTimeEntryResponse> => {
    const { data } = await api.post<ValidateTimeEntryResponse>(
      STATUS_EXCEPTION_API.VALIDATE,
      payload,
    );
    return data;
  },

  // ── Unlock Config (single-tenant) ──────────────────────────────────────────
  getUnlockConfig: async (): Promise<UnlockConfigResponse> => {
    const { data } = await api.get<UnlockConfigResponse>(UNLOCK_API.CONFIG); // no params
    return data;
  },
  saveUnlockConfig: async (
    payload: UnlockConfigRequest,
  ): Promise<UnlockConfigResponse> => {
    const { data } = await api.put<UnlockConfigResponse>(
      UNLOCK_API.CONFIG,
      payload,
    );
    return data;
  },
  unlockTimesheet: async (
    payload: UnlockActionRequest,
  ): Promise<UnlockWindowResponse> => {
    const { data } = await api.post<UnlockWindowResponse>(
      UNLOCK_API.UNLOCK_TIMESHEET,
      payload,
    );
    return data;
  },
  unlockApproval: async (
    payload: UnlockActionRequest,
  ): Promise<UnlockWindowResponse> => {
    const { data } = await api.post<UnlockWindowResponse>(
      UNLOCK_API.UNLOCK_APPROVAL,
      payload,
    );
    return data;
  },
  getActiveWindows: async (userId: string): Promise<UnlockWindowResponse[]> => {
    const { data } = await api.get<UnlockWindowResponse[]>(UNLOCK_API.WINDOWS, {
      params: { userId },
    });
    return data;
  },
  getActiveWindowStatus: async (
    userId: string,
  ): Promise<UnlockWindowStatusResponse> => {
    const { data } = await api.get<UnlockWindowStatusResponse>(
      UNLOCK_API.WINDOWS_ACTIVE,
      { params: { userId } },
    );
    return data;
  },

  getFullConfig: async (): Promise<TimeEntryFullConfigResponse> => {
    const { data } = await api.get<TimeEntryFullConfigResponse>(
      FULL_CONFIG_API.GET_ALL,
    );
    return data;
  },

  saveFullConfig: async (
    payload: TimeEntryFullConfigRequest,
  ): Promise<TimeEntryFullConfigResponse> => {
    const { data } = await api.post<TimeEntryFullConfigResponse>(
      FULL_CONFIG_API.SAVE_ALL,
      payload,
    );
    return data;
  },
};
// import axios from "axios";
// import {
//   MAX_HOURS_API,
//   ZERO_HOURS_API,
//   PAST_DATE_API,
//   FUTURE_DATE_API,
//   TEMPLATE_API,
//   STATUS_EXCEPTION_API,
//   UNLOCK_API,
// } from "@/constants/TimeEntriesSettings";

// // ─────────────────────────────────────────────────────────────────────────────
// // DTOs — Max Hours Per Day
// // ─────────────────────────────────────────────────────────────────────────────
// export interface MaxHoursRequestDto {
//   maxHoursDisplay: string; // "08:00"
// }
// export interface MaxHoursResponseDto {
//   configId: string;
//   maxHoursDisplay: string;
//   message: string;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // DTOs — Zero Hours
// // ─────────────────────────────────────────────────────────────────────────────
// export interface ZeroHoursRequestDto {
//   enabled: boolean;
// }
// export interface ZeroHoursResponseDto {
//   configId: string;
//   enabled: boolean;
//   message: string;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // DTOs — Past Date Entry
// // ─────────────────────────────────────────────────────────────────────────────
// export interface PastDateConfigRequest {
//   orgId: string;
//   regionCodes?: string[];
//   enabled?: boolean;
//   allowedEntryTypes?: string[]; // ["Approved","Rejected","Un-Approved"]
//   periodType?: string;          // "current_paycycle" | "current_month"
//   updatedBy?: string;
// }
// export interface PastDateConfigResponse {
//   id: string;
//   orgId: string;
//   regionCodes: string[];
//   enabled: boolean;
//   allowedEntryTypes: string[];
//   periodType: string;
//   allowedUpToDate: string;
//   slaRestrictedDays: number;
//   allowedFromDate: string;
//   payCycleEndDate: string;
//   updatedBy: string;
//   createdAt: string;
//   updatedAt: string;
// }
// export interface PastDateValidationRequest {
//   orgId: string;
//   entryDate: string; // "YYYY-MM-DD"
//   entryType: string;
//   regionCode?: string;
// }
// export interface DateValidationResponse {
//   allowed: boolean;
//   errorMessage: string;
//   allowedFromDate: string;
//   payCycleEndDate: string;
//   allowedUpToDate: string;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // DTOs — Future Date Entry
// // ─────────────────────────────────────────────────────────────────────────────
// export interface FutureDateConfigRequest {
//   orgId: string;
//   regionCodes?: string[];
//   periodType?: string; // "current_paycycle" | "sla"
//   updatedBy?: string;
// }
// export interface FutureDateConfigResponse {
//   id: string;
//   orgId: string;
//   regionCodes: string[];
//   enabled: boolean;
//   periodType: string;
//   updatedBy: string;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // DTOs — Template Restriction
// // ─────────────────────────────────────────────────────────────────────────────
// export interface TemplateResponseDTO {
//   id: string;
//   templateName: string;
//   active: boolean;
// }
// export interface TemplateRestrictRequest {
//   orgId: string;
//   allTemplatesByDefault?: boolean;
//   restrictedTemplateIds?: string[];
//   updatedBy?: string;
// }
// export interface TemplateRestrictResponse {
//   orgId: string;
//   allTemplatesByDefault: boolean;
//   restrictedTemplateIds: string[];
//   restrictedTemplateNames: string[];
//   updatedBy: string;
//   updatedAt: string;
// }
// export interface TemplateValidateRequest {
//   orgId: string;
//   templateId: string;
//   templateName?: string;
// }
// export interface TemplateValidateResponse {
//   allowed: boolean;
//   errorMessage: string | null;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // DTOs — Status Exception
// // ─────────────────────────────────────────────────────────────────────────────
// export interface ApproverExceptionGroupRequest {
//   approverId?: string;
//   userTypes?: string[];   // ["Approver"]
//   userActions?: string[]; // ["Reject","Unapprove"]
//   exemptedStatuses?: string[];
// }
// export interface StatusExceptionConfigRequest {
//   orgId: string;
//   regionCodes?: string[];
//   templateIds?: string[];
//   groups?: ApproverExceptionGroupRequest[];
// }
// export interface ApproverExceptionGroupResponse {
//   groupKey: string;
//   userTypes: string[];
//   userActions: string[];
//   exemptedStatuses: string[];
// }
// export interface StatusExceptionConfigResponse {
//   id: string;
//   orgId: string;
//   regionCodes: string[];
//   templateIds: string[];
//   groups: ApproverExceptionGroupResponse[];
//   defaultsInitialized: boolean;
//   createdAt: string;
//   updatedAt: string;
// }
// export interface ValidateTimeEntryRequest {
//   orgId: string;
//   templateId: string;
//   statusId: string;
//   userType: string;
//   approverId?: string;
// }
// export interface ValidateTimeEntryResponse {
//   allowed: boolean;
//   message: string;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // DTOs — Unlock Config
// // ─────────────────────────────────────────────────────────────────────────────
// export interface UnlockConfigRequest {
//   orgId: string;
//   validityDays: number;
//   validityHours: number;
//   notifyBeforeMinutes?: number;
//   slaRecipient?: string;
//   updatedBy?: string;
// }
// export interface UnlockConfigResponse {
//   id: string;
//   orgId: string;
//   validityDays: number;
//   validityHours: number;
//   notifyBeforeMinutes: number;
//   slaRecipient: string;
//   updatedBy: string;
//   updatedAt: string;
// }
// export interface UnlockActionRequest {
//   orgId: string;
//   userId: string;
//   initiatedBy: string;
// }
// export interface UnlockWindowResponse {
//   id: string;
//   orgId: string;
//   userId: string;
//   type: "TIMESHEET" | "APPROVAL";
//   startedAt: string;
//   expiresAt: string;
//   remainingSeconds: number;
//   status: string;
// }
// export interface UnlockWindowStatusResponse {
//   timesheetUnlocked: boolean;
//   timesheetRemainingSeconds: number | null;
//   approvalUnlocked: boolean;
//   approvalRemainingSeconds: number | null;
//   message: string;
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Service
// // ─────────────────────────────────────────────────────────────────────────────
// export const timeEntriesService = {

//   // ── Max Hours ──────────────────────────────────────────────────────────────
//   getMaxHoursConfig: async (): Promise<MaxHoursResponseDto> => {
//     const { data } = await axios.get<MaxHoursResponseDto>(MAX_HOURS_API.GET);
//     return data;
//   },
//   saveMaxHoursConfig: async (
//     payload: MaxHoursRequestDto,
//     adminId: string
//   ): Promise<MaxHoursResponseDto> => {
//     const { data } = await axios.post<MaxHoursResponseDto>(
//       MAX_HOURS_API.SAVE,
//       payload,
//       { headers: { "X-Admin-Id": adminId } }
//     );
//     return data;
//   },

//   // ── Zero Hours ─────────────────────────────────────────────────────────────
//   getZeroHoursConfig: async (): Promise<ZeroHoursResponseDto> => {
//     const { data } = await axios.get<ZeroHoursResponseDto>(ZERO_HOURS_API.GET);
//     return data;
//   },
//   saveZeroHoursConfig: async (
//     payload: ZeroHoursRequestDto,
//     adminId: string
//   ): Promise<ZeroHoursResponseDto> => {
//     const { data } = await axios.post<ZeroHoursResponseDto>(
//       ZERO_HOURS_API.SAVE,
//       payload,
//       { headers: { "X-Admin-Id": adminId } }
//     );
//     return data;
//   },
//   validateZeroHours: async (): Promise<ZeroHoursResponseDto> => {
//     const { data } = await axios.get<ZeroHoursResponseDto>(ZERO_HOURS_API.VALIDATE);
//     return data;
//   },

//   // ── Past Date ──────────────────────────────────────────────────────────────
//   getPastDateConfig: async (
//     orgId: string,
//     regionCodes: string
//   ): Promise<PastDateConfigResponse> => {
//     const { data } = await axios.get<PastDateConfigResponse>(PAST_DATE_API.GET, {
//       params: { orgId, regionCodes },
//     });
//     return data;
//   },
//   createPastDateConfig: async (
//     payload: PastDateConfigRequest
//   ): Promise<PastDateConfigResponse> => {
//     const { data } = await axios.post<PastDateConfigResponse>(
//       PAST_DATE_API.CREATE,
//       payload
//     );
//     return data;
//   },
//   updatePastDateConfig: async (
//     id: string,
//     payload: PastDateConfigRequest
//   ): Promise<PastDateConfigResponse> => {
//     const { data } = await axios.put<PastDateConfigResponse>(
//       PAST_DATE_API.UPDATE(id),
//       payload
//     );
//     return data;
//   },
//   togglePastDateConfig: async (
//     id: string,
//     enabled: boolean,
//     updatedBy: string
//   ): Promise<PastDateConfigResponse> => {
//     const { data } = await axios.patch<PastDateConfigResponse>(
//       PAST_DATE_API.TOGGLE(id),
//       null,
//       { params: { enabled, updatedBy } }
//     );
//     return data;
//   },
//   validatePastDate: async (
//     payload: PastDateValidationRequest
//   ): Promise<DateValidationResponse> => {
//     const { data } = await axios.post<DateValidationResponse>(
//       PAST_DATE_API.VALIDATE,
//       payload
//     );
//     return data;
//   },

//   // ── Future Date ────────────────────────────────────────────────────────────
//   getFutureDateConfig: async (
//     orgId: string,
//     regionCodes: string
//   ): Promise<FutureDateConfigResponse> => {
//     const { data } = await axios.get<FutureDateConfigResponse>(FUTURE_DATE_API.GET, {
//       params: { orgId, regionCodes },
//     });
//     return data;
//   },
//   createFutureDateConfig: async (
//     payload: FutureDateConfigRequest
//   ): Promise<FutureDateConfigResponse> => {
//     const { data } = await axios.post<FutureDateConfigResponse>(
//       FUTURE_DATE_API.CREATE,
//       payload
//     );
//     return data;
//   },
//   updateFutureDateConfig: async (
//     id: string,
//     payload: FutureDateConfigRequest
//   ): Promise<FutureDateConfigResponse> => {
//     const { data } = await axios.put<FutureDateConfigResponse>(
//       FUTURE_DATE_API.UPDATE(id),
//       payload
//     );
//     return data;
//   },
//   validateFutureDate: async (
//     payload: PastDateValidationRequest
//   ): Promise<DateValidationResponse> => {
//     const { data } = await axios.post<DateValidationResponse>(
//       FUTURE_DATE_API.VALIDATE,
//       payload
//     );
//     return data;
//   },

//   // ── Template Restriction ───────────────────────────────────────────────────
//   getAllTemplates: async (): Promise<TemplateResponseDTO[]> => {
//     const { data } = await axios.get<TemplateResponseDTO[]>(TEMPLATE_API.GET_ALL);
//     return data;
//   },
//   getTemplateRestrictConfig: async (
//     orgId: string
//   ): Promise<TemplateRestrictResponse> => {
//     const { data } = await axios.get<TemplateRestrictResponse>(
//       TEMPLATE_API.GET_CONFIG,
//       { params: { orgId } }
//     );
//     return data;
//   },
//   saveTemplateRestrictConfig: async (
//     payload: TemplateRestrictRequest
//   ): Promise<TemplateRestrictResponse> => {
//     const { data } = await axios.put<TemplateRestrictResponse>(
//       TEMPLATE_API.SAVE_CONFIG,
//       payload
//     );
//     return data;
//   },
//   validateTemplate: async (
//     payload: TemplateValidateRequest
//   ): Promise<TemplateValidateResponse> => {
//     const { data } = await axios.post<TemplateValidateResponse>(
//       TEMPLATE_API.VALIDATE,
//       payload
//     );
//     return data;
//   },

//   // ── Status Exception ───────────────────────────────────────────────────────
//   getStatusMaster: async (): Promise<string[]> => {
//     const { data } = await axios.get<string[]>(STATUS_EXCEPTION_API.STATUS_MASTER);
//     return data;
//   },

// getStatusExceptionConfig: async (
//     orgId: string,
//     templateId: string
//   ): Promise<StatusExceptionConfigResponse> => {
//     let tplId = templateId;

//     // If UI passed "ALL", pick the first active template (fallback to first if none marked active)
//     if (!tplId || tplId === "ALL") {
//       const all = await timeEntriesService.getAllTemplates();
//       const firstActive = (all as TemplateResponseDTO[]).find(t => t.active);
//       const first = firstActive ?? (all as TemplateResponseDTO[])[0];
//       if (!first) {
//         // No templates available → return a minimal empty shape or throw
//         // Choose one: throw, or return a default
//         throw new Error("No templates available to resolve status exception config.");
//       }
//       tplId = first.id;
//     }

//     const { data } = await axios.get<StatusExceptionConfigResponse>(
//       STATUS_EXCEPTION_API.GET_CONFIG,
//       { params: { orgId, templateId: tplId } }
//     );
//     return data;
//   },

//   saveStatusExceptionConfig: async (
//     payload: StatusExceptionConfigRequest
//   ): Promise<StatusExceptionConfigResponse> => {
//     const { data } = await axios.post<StatusExceptionConfigResponse>(
//       STATUS_EXCEPTION_API.SAVE_OR_UPDATE,
//       payload
//     );
//     return data;
//   },
//   validateTimeEntry: async (
//     payload: ValidateTimeEntryRequest
//   ): Promise<ValidateTimeEntryResponse> => {
//     const { data } = await axios.post<ValidateTimeEntryResponse>(
//       STATUS_EXCEPTION_API.VALIDATE,
//       payload
//     );
//     return data;
//   },

//   // ── Unlock Config ──────────────────────────────────────────────────────────
//   getUnlockConfig: async (orgId: string): Promise<UnlockConfigResponse> => {
//     const { data } = await axios.get<UnlockConfigResponse>(UNLOCK_API.CONFIG, {
//       params: { orgId },
//     });
//     return data;
//   },
//   saveUnlockConfig: async (
//     payload: UnlockConfigRequest
//   ): Promise<UnlockConfigResponse> => {
//     const { data } = await axios.put<UnlockConfigResponse>(
//       UNLOCK_API.CONFIG,
//       payload
//     );
//     return data;
//   },
//   unlockTimesheet: async (
//     payload: UnlockActionRequest
//   ): Promise<UnlockWindowResponse> => {
//     const { data } = await axios.post<UnlockWindowResponse>(
//       UNLOCK_API.UNLOCK_TIMESHEET,
//       payload
//     );
//     return data;
//   },
//   unlockApproval: async (
//     payload: UnlockActionRequest
//   ): Promise<UnlockWindowResponse> => {
//     const { data } = await axios.post<UnlockWindowResponse>(
//       UNLOCK_API.UNLOCK_APPROVAL,
//       payload
//     );
//     return data;
//   },
//   getActiveWindows: async (
//     orgId: string,
//     userId: string
//   ): Promise<UnlockWindowResponse[]> => {
//     const { data } = await axios.get<UnlockWindowResponse[]>(UNLOCK_API.WINDOWS, {
//       params: { orgId, userId },
//     });
//     return data;
//   },
//   getActiveWindowStatus: async (
//     orgId: string,
//     userId: string
//   ): Promise<UnlockWindowStatusResponse> => {
//     const { data } = await axios.get<UnlockWindowStatusResponse>(
//       UNLOCK_API.WINDOWS_ACTIVE,
//       { params: { orgId, userId } }
//     );
//     return data;
//   },
// };
