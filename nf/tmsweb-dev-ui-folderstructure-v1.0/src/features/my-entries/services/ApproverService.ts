'use client';

import {
  EMPLOYEE_ROUTES,
 API_PREFIX
} from '@/constants/APIConstants/myentries/MyEntriesConstants';
import { decryptData } from '@/utils/Crypto/crypto';

export type ApproverBarItem = {
  level: number;
  primary?: string;
  secondary?: string;
};

export type ApproverStatusResponse = {
  employeeId: string;
  approverLevel?: string;
  approver: boolean;
};

const JSON_HEADERS = { 'Content-Type': 'application/json' };
const looksLikeMongoId = (v?: string) =>
  /^[a-f0-9]{24}$/i.test(v ?? '');
const looksLikeBase64 = (v?: string) =>
  !!v && /^[A-Za-z0-9+/=]+$/.test(v) && v.length % 4 === 0;
const resolveEmployeeId = async (employeeId: string) => {
  if (!employeeId) return '';
  if (looksLikeMongoId(employeeId)) return employeeId;
  if (looksLikeBase64(employeeId)) return (await decryptData(employeeId)) ?? '';
  return employeeId;
};
async function httpGetOrThrow(url: string): Promise<any> {
  const res = await fetch(url, {
    headers: JSON_HEADERS,
    credentials: 'include', // ✅ important
  });

  const body = await res.text();

  if (!res.ok) {
    throw new Error(`${res.status}: ${body}`);
  }

  return JSON.parse(body);
}

export async function getApproversForEmployee(
  employeeId: string,
  _opts?: { projectId?: string }
): Promise<ApproverBarItem[]> {
  const resolvedId = await resolveEmployeeId(employeeId);
  const url = EMPLOYEE_ROUTES.GET_EMPLOYEE_BY_EMPLOYEE_ID(resolvedId);

  const response = await httpGetOrThrow(url);

  const record = Array.isArray(response) ? response[0] : response;
  const approvers = record?.approvers ?? [];

  return approvers.map((a: any, index: number) => ({
    level: index + 1,
    primary: a.primaryEmployeeName ?? '',
    secondary: a.secondaryEmployeeName ?? '',
  }));
}

export const approverService = {
  getApprovers: getApproversForEmployee,
  getApproverStatus: getApproverStatusByEmployee,
};

export async function getApproverStatusByEmployee(
  employeeId: string
): Promise<ApproverStatusResponse> {
  const resolvedId = await resolveEmployeeId(employeeId);

  if (!resolvedId) {
    throw new Error('Invalid employee id');
  }

  const url =
    EMPLOYEE_ROUTES.GET_APPROVER_STATUS_BY_EMPLOYEE_ID(resolvedId);

  const response = await httpGetOrThrow(url);
  return response;
}