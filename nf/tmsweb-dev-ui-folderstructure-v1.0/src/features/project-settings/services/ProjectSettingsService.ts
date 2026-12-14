// ─── API Service for Project Settings (Axios आधारित) ────────────────────────

import api from "@/shared/lib/axios";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProjectRole {
  id: number | string;

  roleName: string;
}

export interface Template {
  id: number | string;

  name: string;
}

export interface ProjectTemplate {
  templateId: string;
}

// ─── 1. Get Role Name by Role ID ─────────────────────────────────────────────

export async function getProjectRoleById(
  projectRoleId: number | string
): Promise<ProjectRole> {
  try {
    const res = await api.get(
      `/worklogz360/employees/project-role/${projectRoleId}`
    );

    const data = res.data;

    return {
      id: data.id ?? projectRoleId,

      roleName:
        data.projectRoleName ??
        data.roleName ??
        data.name ??
        `Unknown (${projectRoleId})`,
    };
  } catch (error: any) {
    throw new Error(
      `Failed to fetch role ${projectRoleId}: ${error?.response?.status}`
    );
  }
}

// ─── 2. Get Project Roles ────────────────────────────────────────────────────

export async function getProjectRoles(
  projectId: number | string
): Promise<ProjectRole[]> {
  try {
    const res = await api.get(`/worklogz360/project/${projectId}/role-ids`);

    const data = res.data;

    const roleIds: (number | string)[] = Array.isArray(data)
      ? data
      : data.roleIds ?? [];

    if (roleIds.length === 0) return [];

    const roleDetails = await Promise.allSettled(
      roleIds.map((id) => getProjectRoleById(id))
    );

    return roleDetails.map((result, i) => {
      if (result.status === "fulfilled") {
        return result.value;
      }

      return {
        id: roleIds[i],

        roleName: `Role (${roleIds[i]})`,
      };
    });
  } catch (error: any) {
    throw new Error(
      `Failed to fetch project roles: ${error?.response?.status}`
    );
  }
}

// ─── 3. Get All Active Templates ─────────────────────────────────────────────

export async function getAllActiveTemplates(): Promise<Template[]> {
  try {
    const res = await api.get(`/worklogz360/templates/getAllActiveTemplates`);

    const data = res.data;

    const list = Array.isArray(data)
      ? data
      : data.templates ?? data.content ?? [];

    return list.map(
      (t: { id: string; templateName?: string; name?: string }) => ({
        id: t.id,

        name: t.templateName ?? t.name ?? t.id,
      })
    );
  } catch (error: any) {
    throw new Error(
      `Failed to fetch active templates: ${error?.response?.status}`
    );
  }
}

// ─── 4. Get Project Templates ────────────────────────────────────────────────

export async function getProjectTemplates(
  projectId: number | string
): Promise<ProjectTemplate[]> {
  try {
    const res = await api.get(`/worklogz360/project/${projectId}/templates`);

    const data = res.data;

    const rawList: unknown[] = Array.isArray(data)
      ? data
      : data.templates ?? data.content ?? [];

    return rawList.map((item) => {
      if (typeof item === "string") {
        try {
          return JSON.parse(item) as ProjectTemplate;
        } catch {
          return { templateId: item };
        }
      }

      return item as ProjectTemplate;
    });
  } catch (error: any) {
    throw new Error(
      `Failed to fetch project templates: ${error?.response?.status}`
    );
  }
}

// ─── 5. Get Available Templates ──────────────────────────────────────────────

export async function getAvailableTemplatesForProject(
  projectId: number | string
): Promise<Template[]> {
  const [allActive, projectTemplates] = await Promise.all([
    getAllActiveTemplates(),

    getProjectTemplates(projectId),
  ]);

  const assignedIds = new Set(
    projectTemplates.map((t) => String(t.templateId))
  );

  return allActive.filter((t) => !assignedIds.has(String(t.id)));
}

// ─── 6. Save Project Settings ────────────────────────────────────────────────

export interface ProjectSettingsPayload {
  timeRestriction: boolean;

  maxHours?: string;

  templateRestriction: boolean;

  templateIds?: (number | string)[];

  periodDuration: "Sprint" | "Release" | "None";

  issueCreation: boolean;

  roleIds?: (number | string)[];
}

export async function saveProjectSettings(
  projectId: number | string,

  payload: ProjectSettingsPayload
): Promise<void> {
  const body = {
    projectId,

    projectTimeRestrictionEnabled: payload.timeRestriction,

    ...(payload.timeRestriction && { maximumHours: payload.maxHours }),

    templateLevelRestrictionEnabled: payload.templateRestriction,

    ...(payload.templateRestriction && {
      templateIds: payload.templateIds,
    }),

    periodDuration: payload.periodDuration,

    allowIssueWithoutMandatoryFields: payload.issueCreation,

    ...(payload.issueCreation && { roleIds: payload.roleIds }),
  };

  try {
    await api.post(
      `/worklogz360/settings/createProjectSettings`,

      body
    );
  } catch (error: any) {
    throw new Error(
      `Failed to save project settings: ${error?.response?.status}`
    );
  }
}

// ─── 7. Save Template Mapping ────────────────────────────────────────────────

export async function saveTemplateProjectMapping(payload: {
  updates: {
    templateId: string;

    addedProjectIds: string[];

    removedProjectIds: string[];
  }[];
}) {
  try {
    const res = await api.post(
      `/worklogz360/templates/projects/mappings`,

      payload
    );

    return res.data ?? null;
  } catch (error: any) {
    throw new Error(`Failed to save mapping: ${error?.response?.status}`);
  }
}

// ─── 8. Get Project Settings ─────────────────────────────────────────────────

// export async function getProjectSettingsById(projectId: string) {

//   try {

//     const res = await api.get(

//       `/worklogz360/settings/getProjectSettingsById/${projectId}`

//     );

//     return res.data ?? null;

//   } catch (error: any) {

//     if (error?.response?.status === 404) return null;

//     throw new Error(

//       `Failed to fetch settings: ${error?.response?.status}`

//     );

//   }

// }

export async function getProjectSettingsById(projectId: string) {
  try {
    const res = await api.get(
      `/worklogz360/settings/getProjectSettingsById/${projectId}`
    );

    // Handle empty or missing data
    if (!res.data || Object.keys(res.data).length === 0) {
      return null;
    }

    return res.data;
  } catch (error: any) {
    if (error?.response?.status === 404) return null;

    throw new Error(
      `Failed to fetch settings: ${error?.response?.status ?? "Unknown"}`
    );
  }
}

// ─── 9. Update Project Settings ──────────────────────────────────────────────

export async function updateProjectSettings(
  Id: string,

  payload: {
    timeRestriction: boolean;

    maxHours?: string | null;

    templateRestriction: boolean;

    templateIds?: (string | number)[];

    periodDuration: string;

    issueCreation: boolean;

    roleIds?: (string | number)[];
  }
) {
  try {
    const res = await api.put(
      `/worklogz360/settings/updateProjectSettings/${Id}`,

      {
        projectTimeRestrictionEnabled: payload.timeRestriction,

        maximumHours: payload.maxHours,

        templateLevelRestrictionEnabled: payload.templateRestriction,

        templateIds: payload.templateIds,

        periodDuration: payload.periodDuration,

        allowIssueWithoutMandatoryFields: payload.issueCreation,

        roleIds: payload.roleIds,
      }
    );

    return res.data ?? null;
  } catch (error: any) {
    throw new Error(`Failed to update settings: ${error?.response?.status}`);
  }
}

// ─── 10. Release Sprint APIs ─────────────────────────────────────────────────

export interface Sprint {
  id: string;

  name: string;

  startDate: string;

  endDate: string;

  duration: number;
}

export interface ReleaseSprint {
  id: string;

  projectId: string;

  releaseName: string;

  startDate: string;

  endDate: string;

  status: string;

  sprints: Sprint[];
}

export const getProjectReleaseSprints = async (
  projectId: string
): Promise<ReleaseSprint[]> => {
  try {
    const res = await api.get(
      `/worklogz360/projects/getAllProjectReleaseSprint/${projectId}`
    );

    return res.data;
  } catch (error: any) {
    console.error("Release sprint fetch error:", error);

    throw error;
  }
};
