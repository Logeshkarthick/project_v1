import api from "@/shared/lib/axios";
import { SLA_API } from "@/constants/SettingsConstants";
import {
  TimesheetSlaConfigDTO,
  TimesheetSlaUpsertRequest,
  ApprovalSlaConfigDTO,
  ApprovalSlaUpsertRequest,
  PayrollSlaConfigDTO,
  PayrollSlaUpsertRequest,
  SlaUpsertAllRequest,
  SlaUpsertAllResponse,
} from "@/features/settings/sla_management/types/sla";

/**
 * Defensive unwrap:
 * - backend may return { data: ... }
 * - or directly return object/array
 */
function unwrapData<T>(res: any): T {
  return (res?.data?.data ?? res?.data) as T;
}

export const slaService = {
  /* ================= GET ================= */

  async getTimesheetByRegions(
  regions: string[]
): Promise<TimesheetSlaConfigDTO[]> {
  const params = new URLSearchParams();
  regions?.forEach((r) => params.append("regions", r));

  const res = await api.get(
    `${SLA_API.TIMESHEET.BY_REGIONS}?${params.toString()}`
  );

  return unwrapData<TimesheetSlaConfigDTO[]>(res);
},

  async getApprovalByRegions(
    regions: string[]
  ): Promise<ApprovalSlaConfigDTO[]> {
    const params = new URLSearchParams();
    regions?.forEach((r) => params.append("regions", r));

    const res = await api.get(
      `${SLA_API.APPROVAL.BY_REGIONS}?${params.toString()}`
    );

    return unwrapData<ApprovalSlaConfigDTO[]>(res);
  },

  async getPayrollByRegions(
    regions: string[]
  ): Promise<PayrollSlaConfigDTO[]> {
    const params = new URLSearchParams();
    regions?.forEach((r) => params.append("regions", r));

    const res = await api.get(
      `${SLA_API.PAYROLL.BY_REGIONS}?${params.toString()}`
    );

    return unwrapData<PayrollSlaConfigDTO[]>(res);
  },

  /* ================= POST ================= */

  async upsertTimesheet(
    payload: TimesheetSlaUpsertRequest
  ): Promise<TimesheetSlaConfigDTO> {
    const res = await api.post(
      SLA_API.TIMESHEET.UPSERT,
      payload
    );

    return unwrapData<TimesheetSlaConfigDTO>(res);
  },

  async upsertApproval(
    payload: ApprovalSlaUpsertRequest
  ): Promise<ApprovalSlaConfigDTO> {
    const res = await api.post(
      SLA_API.APPROVAL.UPSERT,
      payload
    );

    return unwrapData<ApprovalSlaConfigDTO>(res);
  },

  async upsertPayroll(
    payload: PayrollSlaUpsertRequest
  ): Promise<PayrollSlaConfigDTO> {
    const res = await api.post(
      SLA_API.PAYROLL.UPSERT,
      payload
    );

    return unwrapData<PayrollSlaConfigDTO>(res);
  },

  async upsertAll(
    payload: SlaUpsertAllRequest
  ): Promise<SlaUpsertAllResponse> {
    const res = await api.post(
      SLA_API.UPSERT_ALL,
      payload
    );

    return unwrapData<SlaUpsertAllResponse>(res);
  },
};