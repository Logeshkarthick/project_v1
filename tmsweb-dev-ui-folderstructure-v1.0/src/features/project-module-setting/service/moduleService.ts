import axios, { AxiosError } from "axios";
import {
  MODULE_API_BASE_URL,
  MODULE_ENDPOINTS,
} from "@/constants/APIConstants/projectModuleSetting/ProjectMoudleSettingConstants";
import api from "@/shared/lib/axios";

type ToErrorOptions = {
  mapStatusToMessage?: Record<number, string>;
  includeAxiosDetails?: boolean;
  includeResponseData?: boolean;
};

function toError(
  err: unknown,
  fallback: string,
  opts: ToErrorOptions = {}
): Error {
  const {
    mapStatusToMessage = {},
    includeAxiosDetails = true,
    includeResponseData = false,
  } = opts;
  const ax = err as AxiosError | undefined;
  const status = ax?.response?.status;
  const statusText = ax?.response?.statusText;
  const code = (ax as any)?.code as string | undefined;
  const data = ax?.response?.data as any;
  const serverMsg =
    typeof data === "string" ? data : data?.message || data?.error || "";
  const mappedMsg = (status && mapStatusToMessage[status]) || "";
  const humanMsg =
    mappedMsg ||
    serverMsg ||
    ax?.message ||
    (err instanceof Error ? err.message : "");
  const parts: string[] = [];
  parts.push(fallback);
  if (status) parts.push(`(${status}${statusText ? ` ${statusText}` : ""})`);
  if (humanMsg) parts.push(`- ${humanMsg}`);
  if (includeAxiosDetails && ax?.config) {
    const method = ax.config?.method?.toUpperCase?.();
    const url = ax.config?.url;
    const detailBits: string[] = [];
    if (method) detailBits.push(method);
    if (url) detailBits.push(url);
    if (code) detailBits.push(`code=${code}`);
    if (detailBits.length) parts.push(`[${detailBits.join(" ")}]`);
  }
  if (includeResponseData && data && typeof data !== "string" && !serverMsg) {
    try {
      parts.push(`data=${JSON.stringify(data)}`);
    } catch {}
  }
  return new Error(parts.join(" ").trim());
}

function getStatus(err: unknown): number | undefined {
  const ax = err as AxiosError | undefined;
  return ax?.response?.status;
}

function isStatus(err: unknown, ...codes: number[]): boolean {
  const s = getStatus(err);
  return !!s && codes.includes(s);
}

export type ProjectModule = {
  id: string;
  moduleName: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
export type ActiveModulesResponse = ProjectModule[];

export type ModuleConfigItem = {
  projectModuleId: string;
  isActive: boolean;
  sortOrder?: number;
};
export type ModuleConfigPayload = {
  projectId: string;
  modules: ModuleConfigItem[];
};

export type AdminConfigModule = {
  isActive: boolean;
  projectModuleId: string;
  sortOrder?: number;
};
export type ProjectModuleConfigResponse = {
  projectId: string;
  modules: AdminConfigModule[];
};

export type AllowedModuleItem = {
  isActive: boolean;
  moduleName: string;
  projectModuleId: string;
  sortOrder?: number;
};

// const client = axios.create({
//   baseURL: MODULE_API_BASE_URL,
//   timeout: 15000,
//   headers: { Accept: "application/json", "Content-Type": "application/json" },
// });

export async function getActiveModules(): Promise<ActiveModulesResponse> {
  try {
    const res = await api.get<ActiveModulesResponse>(
      MODULE_ENDPOINTS.getActiveModules()
    );
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    if (isStatus(err, 404)) return [];
    throw toError(err, "Failed to load active modules", {
      mapStatusToMessage: {
        401: "Please sign in again.",
        403: "Access denied.",
      },
    });
  }
}

export async function saveProjectModuleConfig(
  payload: ModuleConfigPayload
): Promise<void> {
  try {
    await api.post(MODULE_ENDPOINTS.saveModuleConfig(), payload);
  } catch (err) {
    throw toError(err, "Failed to save configuration", {
      mapStatusToMessage: { 400: "Invalid configuration payload." },
    });
  }
}

export async function saveEnabledOrder(
  projectId: string,
  enabledIds: string[]
): Promise<void> {
  const payload: ModuleConfigPayload = {
    projectId,
    modules: enabledIds.map((id, index) => ({
      projectModuleId: id,
      isActive: true,
      sortOrder: index,
    })),
  };
  return saveProjectModuleConfig(payload);
}

export async function getProjectModuleConfigByProjectId(
  projectId: string
): Promise<ProjectModuleConfigResponse> {
  try {
    const res = await api.get<ProjectModuleConfigResponse>(
      MODULE_ENDPOINTS.getProjectConfigByProjectId(projectId)
    );
    if (!res.data || !Array.isArray(res.data.modules)) {
      return { projectId, modules: [] };
    }
    return res.data;
  } catch (err) {
    if (isStatus(err, 404)) return { projectId, modules: [] };
    throw toError(err, "Failed to load project module config", {
      mapStatusToMessage: {
        401: "Please sign in again.",
        403: "Access denied.",
      },
    });
  }
}

export async function getAllowedModulesForRole(
  projectId: string,
  systemRoleId: string
): Promise<AllowedModuleItem[]> {
  try {
    const res = await api.get<AllowedModuleItem[]>(
      MODULE_ENDPOINTS.getAllowedModulesByProjectAndRole(
        projectId,
        systemRoleId
      )
    );
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    if (isStatus(err, 404)) return [];
    throw toError(err, "Failed to load allowed modules", {
      mapStatusToMessage: {
        401: "Please sign in again.",
        403: "Access denied.",
      },
    });
  }
}
