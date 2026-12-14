// ─── Shared Option type ───────────────────────────────────────────────────────
export type Option = { label: string; value: string };

// ─── Re-exported DTOs from service layer ─────────────────────────────────────
export type {
  TemplateResponseDTO,
  StatusExceptionConfigResponse,
  LeaveHolidayRequestDto,
  LeaveTypeDto,
  HolidayDto,
} from "../services/TimeEntriesService ";
