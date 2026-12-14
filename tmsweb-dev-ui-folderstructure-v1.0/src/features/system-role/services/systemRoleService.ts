import {
  PERMISSION_API,
  ROLE_PERMISSION_API,
  SYSTEM_ROLE_API,
} from "@/constants/APIConstants/systemRole/SystemRoleConstants";
import { REPORTS_TO_API } from "@/constants/APIConstants/systemRole/SystemRoleConstants";
import { fetchWithAuth } from "@/shared/lib/fetchClient";
/** ---------- Types ---------- */
export interface ReportHierarchyItem {
  level: string;
  reportsToSystemRoleId: string;
}
export interface ReportLevelDto {
  level: string;
  reportsToSystemRoleId: string;
}

export interface ReportsToCommandRequest {
  systemRoleId: string;
  levels: ReportLevelDto[];
}

export interface SystemRoleApiItem {
  id?: string;
  _id?: string;
  systemRoleName: string;
  active: boolean;
  reportHierarchy?: ReportHierarchyItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SystemRoleOption {
  id: string;
  systemRoleName: string;
  active?: boolean;
}

export interface CreateSystemRoleRequest {
  systemRoleName: string;
  active: boolean;
}

export interface PermissionCategoryApiItem {
  id?: string;
  _id?: string;
  permissionCategoryName: string;
  active: boolean;
}

export interface PermissionSubCategoryApiItem {
  id?: string;
  _id?: string;
  permissionCategoryId: string;
  permissionSubCategoryName: string;
  active: boolean;
}

export interface SaveRolePermissionsPayload {
  roleId: string;
  permissionIds: string[];
  replaceExisting: boolean;
}
export interface SystemRoleActionDTO {
  canCreateSystemRole: boolean;
  canEditSystemRole: boolean;
  canToggleSystemRole: boolean;
}

export interface SystemRolePageAccessDTO {
  canViewSystemRole: boolean;
  canViewAuditLogs: boolean;
}

export interface PermissionApiItem {
  id?: string;
  _id?: string;
  permissionName: string;
  active: boolean;

  permissionCategoryId?: string;

  permissionSubCategoryId?: string | null;
}

/** ---------- Helpers ---------- */
function unwrapData<T>(res: any): T {
  return (res?.data?.data ?? res?.data) as T;
}

function normalizeId(v: any): string {
  return String(v ?? "").trim();
}

/** ---------- Service ---------- */
export const systemRoleService = {
  getSystemRoles: async (): Promise<SystemRoleApiItem[]> => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.SYSTEM_ROLES, {
      method: "GET",
    });
    if (!response.ok) {
      throw new Error("Failed to fetch system roles");
    }
    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    return Array.isArray(data) ? data : [];
  },

  getSystemRoleById: async (id: string): Promise<SystemRoleApiItem | null> => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.GET_ONE(id), {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch system role by id");
    }

    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    return data ?? null;
  },

  getSystemRoleOptions: async (): Promise<SystemRoleOption[]> => {
    const roles = await systemRoleService.getSystemRoles();

    return roles
      .filter((r) => r.active === true)
      .map((r) => ({
        id: normalizeId(r.id ?? r._id),
        systemRoleName: r.systemRoleName,
        active: r.active,
      }))
      .filter((r) => !!r.id)
      .sort((a, b) => a.systemRoleName.localeCompare(b.systemRoleName));
  },

  createSystemRole: async (payload: {
    systemRoleName: string;
    active: boolean;
    employeeNumber: string;
    reportsTo: {
      level: string;
      reportsToSystemRoleId: string;
    }[];
    permissions: {
      permissionId: string;
      permissionCategoryId?: string;
      permissionSubCategoryId?: string;
    }[];
  }): Promise<SystemRoleApiItem> => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.SYSTEM_ROLES, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Failed to create system role");
    }

    const json = await response.json();
    return unwrapData<SystemRoleApiItem>({ data: json });
  },

  /**POST /api/v1/system-roles/{roleId}/approvers (single approver) */
  createSystemRoleApprover: async (
    payload: CreateSystemRoleApproverRequest,
  ): Promise<SystemRoleApproverResponseItem> => {
    const { roleId, ...body } = payload;

    const response = await fetchWithAuth(SYSTEM_ROLE_API.APPROVERS(roleId), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error("Failed to create system role approver");
    }

    const json = await response.json();
    return unwrapData<SystemRoleApproverResponseItem>({ data: json });
  },

  getApproversByRoleId: async (
    roleId: string,
  ): Promise<SystemRoleApproverResponseItem[]> => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.APPROVERS(roleId), {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch approvers by role id");
    }

    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    return Array.isArray(data) ? data : [];
  },

  /**  POST add approver */
  addApprover: async (
    roleId: string,
    body: { level: string; approverRoleId: string; active?: boolean },
  ) => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.APPROVERS(roleId), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error("Failed to add approver");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  deleteAllApproversIfSupported: async (roleId: string) => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.APPROVERS(roleId), {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete approvers");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  updateApproverIfSupported: async (
    roleId: string,
    body: { level: string; approverRoleId: string; active?: boolean },
  ) => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.APPROVERS(roleId), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error("Failed to update approver");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  replaceApprovers: async (
    roleId: string,
    nextApprovers: ApproverPayloadItem[],
  ) => {
    // Normalize inputs and keep only valid rows
    const normalizedNext = (nextApprovers ?? [])
      .map((a) => ({
        level: normalizeId(a.level),
        approverRoleId: normalizeId(a.approverRoleId),
        active: a.active ?? true,
      }))
      .filter((a) => a.level && a.approverRoleId);

    // Try DELETE ALL first (if backend supports). Your backend currently gives 500.
    let deleteWorked = false;
    try {
      await systemRoleService.deleteAllApproversIfSupported(roleId);
      deleteWorked = true;
    } catch (err: any) {
      // Do not throw; fallback to safe upsert mode
      console.warn(
        "deleteAllApproversIfSupported failed:",
        err?.response?.status,
        err?.response?.data,
      );
    }

    // If delete worked, just POST all
    if (deleteWorked) {
      for (const a of normalizedNext) {
        await systemRoleService.addApprover(roleId, a);
      }
      return true;
    }

    // Fallback: fetch existing approvers (prefer GET, else fallback to role.get-by-id in caller)
    let existing: SystemRoleApproverResponseItem[] = [];
    try {
      existing = await systemRoleService.getApproversByRoleId(roleId);
    } catch (err: any) {
      // If GET isn't supported, throw with clear hint (caller can fallback)
      console.warn(
        "getApproversByRoleId failed:",
        err?.response?.status,
        err?.response?.data,
      );
      existing = [];
    }

    const existingByLevel = new Map<string, SystemRoleApproverResponseItem>();
    for (const a of existing ?? []) {
      const lvl = normalizeId(a.level);
      if (!lvl) continue;
      // keep active first if duplicates
      if (!existingByLevel.has(lvl) || a.active) existingByLevel.set(lvl, a);
    }

    // Upsert each level
    for (const next of normalizedNext) {
      const ex = existingByLevel.get(next.level);

      // If level exists already
      if (ex) {
        const exRoleId = normalizeId(ex.approverRoleId);

        // Same mapping -> nothing to do
        if (
          exRoleId === next.approverRoleId &&
          (ex.active ?? true) === (next.active ?? true)
        ) {
          continue;
        }

        // Try update if backend supports PATCH
        try {
          await systemRoleService.updateApproverIfSupported(roleId, next);
          continue;
        } catch (err: any) {
          // If update not supported -> skip to avoid duplicate POST
          console.warn(
            `updateApproverIfSupported not supported for level ${next.level}:`,
            err?.response?.status,
            err?.response?.data,
          );
          // Throw a descriptive error so UI can show proper toast
          const msg =
            err?.response?.data?.message ||
            `Backend does not support updating approver for level ${next.level}.`;
          const e = new Error(msg);
          (e as any).code = "APPROVER_UPDATE_NOT_SUPPORTED";
          (e as any).level = next.level;
          throw e;
        }
      }

      // If level does not exist -> POST
      await systemRoleService.addApprover(roleId, next);
    }

    return true;
  },

  toggleRoleStatus: async (
    id: string,
    active: boolean,
    employeeNumber: string,
  ): Promise<SystemRoleApiItem> => {
    const response = await fetchWithAuth(
      SYSTEM_ROLE_API.STATUS(id, employeeNumber),
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to toggle role status");
    }

    const json = await response.json();
    return unwrapData<SystemRoleApiItem>({ data: json });
  },

  copyRole: async (
    id: string,
    employeeNumber: string,
  ): Promise<SystemRoleApiItem> => {
    const response = await fetchWithAuth(
      SYSTEM_ROLE_API.COPY(id, employeeNumber),
      {
        method: "POST",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to copy system role");
    }

    const json = await response.json();
    return unwrapData<SystemRoleApiItem>({ data: json });
  },

  renameRole: async (
    id: string,
    systemRoleName: string,
    employeeNumber: string,
  ): Promise<SystemRoleApiItem> => {
    const response = await fetchWithAuth(SYSTEM_ROLE_API.RENAME(id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemRoleName, employeeNumber }),
    });

    if (!response.ok) {
      throw new Error("Failed to rename system role");
    }

    const json = await response.json();
    return unwrapData<SystemRoleApiItem>({ data: json });
  },

  getCategories: async (): Promise<PermissionCategoryApiItem[]> => {
    const response = await fetchWithAuth(PERMISSION_API.CATEGORIES, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch permission categories");
    }

    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    return Array.isArray(data) ? data : [];
  },

  getSubCategories: async (): Promise<PermissionSubCategoryApiItem[]> => {
    const response = await fetchWithAuth(PERMISSION_API.SUB_CATEGORIES, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch permission sub-categories");
    }

    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    return Array.isArray(data) ? data : [];
  },

  saveRolePermissions: async (payload: SaveRolePermissionsPayload) => {
    const response = await fetchWithAuth(ROLE_PERMISSION_API.BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Failed to save role permissions");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  getGrantedPermissionIdsFixed: async (roleId: string): Promise<string[]> => {
    const response = await fetchWithAuth(
      ROLE_PERMISSION_API.GRANTED_IDS(roleId),
      {
        method: "GET",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch granted permission IDs");
    }

    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    return Array.isArray(data) ? data : [];
  },

  updateRolePermissionsForRole: async (
    roleId: string,
    permissionIds: string[],
  ) => {
    const response = await fetchWithAuth(ROLE_PERMISSION_API.UPDATE(roleId), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleId, permissionIds }),
    });

    if (!response.ok) {
      throw new Error("Failed to update role permissions");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  getPermissions: async (): Promise<PermissionApiItem[]> => {
    const response = await fetchWithAuth(PERMISSION_API.PERMISSIONS, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch permissions");
    }

    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    return Array.isArray(data) ? data : [];
  },

  updateSystemRoleStatus: async (id: string, active: boolean) =>
    systemRoleService.toggleRoleStatus(id, active),

  copySystemRole: async (id: string) => systemRoleService.copyRole(id),

  renameSystemRole: async (id: string, name: string, employeeNumber: string) =>
    systemRoleService.renameRole(id, name, employeeNumber),

  updateRolePermissions: async (roleId: string, permissionIds: string[]) => {
    const payload: SaveRolePermissionsPayload = {
      roleId,
      permissionIds,
      replaceExisting: true,
    };

    const response = await fetchWithAuth(ROLE_PERMISSION_API.BASE, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error("Failed to update role permissions");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  getAllEmployeesBySystemRoleId: async (
    systemRoleId: string,
  ): Promise<any[]> => {
    const params = new URLSearchParams({ systemRoleId });
    const url = `${SYSTEM_ROLE_API.GET_EMPLOYEES_BY_SYSTEM_ROLE}?${params.toString()}`;

    const response = await fetchWithAuth(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch employees by system role");
    }

    const json = await response.json();
    const data = unwrapData<any>({ data: json });
    console.log(data);

    return Array.isArray(data) ? data : [];
  },

  getReportsToBySystemRoleId: async (systemRoleId: string) => {
    const response = await fetchWithAuth(
      REPORTS_TO_API.QUERY_BY_ROLE(systemRoleId),
      {
        method: "GET",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch reports-to data by system role");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  updateSystemRole: async (
    systemRoleId: string,
    payload: {
      systemRoleName: string;
      active: boolean;
      employeeNumber: string;
      reportsTo: {
        level: string;
        reportsToSystemRoleId: string;
      }[];
      permissions: {
        permissionId: string;
        permissionCategoryId?: string;
        permissionSubCategoryId?: string;
      }[];
    },
  ) => {
    const response = await fetchWithAuth(
      `${SYSTEM_ROLE_API.SYSTEM_ROLES}/${systemRoleId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to update system role");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },
  getSystemRoleActions: async (
    employeeId: string,
  ): Promise<SystemRoleActionDTO> => {
    const response = await fetchWithAuth(
      `${SYSTEM_ROLE_API.SYSTEM_ROLES}/actions/${employeeId}`,
      { method: "GET" },
    );
    if (!response.ok) throw new Error("Failed to fetch action permissions");
    const json = await response.json();
    return unwrapData<SystemRoleActionDTO>({ data: json });
  },

  getSystemRolePageAccess: async (
    employeeId: string,
  ): Promise<SystemRolePageAccessDTO> => {
    const response = await fetchWithAuth(
      `${SYSTEM_ROLE_API.SYSTEM_ROLES}/pages/${employeeId}`,
      { method: "GET" },
    );
    if (!response.ok) throw new Error("Failed to fetch page permissions");
    const json = await response.json();
    return unwrapData<SystemRolePageAccessDTO>({ data: json });
  },

  getSystemRoleFullById: async (id: string) => {
    const response = await fetchWithAuth(
      `${SYSTEM_ROLE_API.SYSTEM_ROLES}/full/${id}`,
      {
        method: "GET",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch full system role details");
    }

    const json = await response.json();
    return unwrapData<any>({ data: json });
  },

  getGrantedPermissionIds: async (): Promise<string[]> => {
    return [];
  },
};
