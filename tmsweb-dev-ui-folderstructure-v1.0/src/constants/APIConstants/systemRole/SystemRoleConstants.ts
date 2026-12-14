

import { fetchWithAuth } from "@/shared/lib/fetchClient";

export const SYSTEM_ROLE_BASE_URL = "/system-roles";
export const EMPLOYEE_BASE_URL ="/employees";
export const SYSTEM_ROLE_API = {
  SYSTEM_ROLES: `${SYSTEM_ROLE_BASE_URL}`,
  STATUS: (id: string, employeeNumber: string) => `${SYSTEM_ROLE_BASE_URL}/${id}/${employeeNumber}/status`,
  COPY: (id: string, employeeNumber: string) => `${SYSTEM_ROLE_BASE_URL}/${id}/${employeeNumber}/copy`,
  RENAME: (id: string) => `${SYSTEM_ROLE_BASE_URL}/${id}`,

  // ✅ Fetch one role
  GET_ONE: (id: string) => `${SYSTEM_ROLE_BASE_URL}/${id}`,
  FULL_BY_ID:(id: string)=> `${SYSTEM_ROLE_BASE_URL}/full/${id}`,

  // ✅ Approvers endpoints (PUT not supported in your backend)
  APPROVERS: (roleId: string) => `${SYSTEM_ROLE_BASE_URL}/${roleId}/approvers`,
 GET_EMPLOYEES_BY_SYSTEM_ROLE:
    `${EMPLOYEE_BASE_URL}/getEmployeeProjectBySystemRoleId`,
};

export const PERMISSION_API = {
  PERMISSIONS: `${SYSTEM_ROLE_BASE_URL}/permissions`,
  CATEGORIES: `${SYSTEM_ROLE_BASE_URL}/permission-categories`,
  SUB_CATEGORIES: `${SYSTEM_ROLE_BASE_URL}/permission-sub-categories`,
};
export const REPORTS_TO_API = {
  QUERY_BY_ROLE: (systemRoleId: string) =>
    `${SYSTEM_ROLE_BASE_URL}/reports-to/query/${systemRoleId}`,
 
  SAVE_OR_UPDATE: `${SYSTEM_ROLE_BASE_URL}/reports-to/command`,
};

export const ROLE_PERMISSION_API = {
  BASE: `${SYSTEM_ROLE_BASE_URL}/role-permissions`,

  // ✅ Fetch granted permission IDs
  GRANTED_IDS: (roleId: string) =>
    `${SYSTEM_ROLE_BASE_URL}/role-permissions/${roleId}/granted-ids`,
  REPLACE:(roleId: string)=>`${SYSTEM_ROLE_BASE_URL}/role-permissions/${roleId}/replace`,

  // ✅ Update permissions (your backend: PUT /role-permissions/{roleId})
  UPDATE: (roleId: string) => `${SYSTEM_ROLE_BASE_URL}/role-permissions/${roleId}`,

  // (kept if your app still uses it elsewhere)
  VIEW: (roleId: string) => `${SYSTEM_ROLE_BASE_URL}/role-permissions/${roleId}/view`,
};