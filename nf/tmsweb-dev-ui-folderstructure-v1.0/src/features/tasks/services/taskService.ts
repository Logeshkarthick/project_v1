// src/services/taskService.ts
import {
  TASK_API,
  TEMPLATE_API,
} from "@/constants/APIConstants/task/TaskConstants";
import { ApiError } from "./ApiError";

import api from "@/shared/lib/axios";
import { fetchWithAuth } from "@/shared/lib/fetchClient";
import {
  ActivityLog,
  AllowedTemplatesResponse,
  AuditLogPermissionResponseDto,
  ChildTemplatesResponse,
  CommentActionsResponseDto,
  CreateTaskPayload,
  Task,
  TaskActionsResponseDto,
  TaskEffortResponse,
  TaskListResponse,
  TaskPermission,
  TemplateSection,
  TotalHoursResponseDto,
} from "../types/taskType";
import { decryptData } from "@/utils/Crypto/crypto";
import { store } from "@/redux/store";

export const getEmployeeId = (): string => {
  return store.getState().auth.user?.employeeId ?? "unknown";
};

export interface TaskResponseDto {
  id: string;
  taskId: string;
  projectId?: string | null;
  parentTaskId?: string | null;
  taskTypeId?: string | null;
  taskName?: string | null;
  taskStatus?: string | null;
  priority?: string | null;
  assigneeId?: string | null;
  plannedStartDate?: string | null;
  plannedEndDate?: string | null;
  actualStartDate?: string | null;
  actualEndDate?: string | null;
}

//  Add this helper to fetch tasks by employeeId with requireDetails=true
export const taskQueryService = {
  async getTasksByEmployeeIdWithDetails(
    employeeId: string
  ): Promise<TaskResponseDto[]> {
    const url = `http://localhost:8087/tasks/getTasksByEmployeeId`;
    const { data } = await api.get<TaskResponseDto[]>(url, {
      params: { employeeId, requireDetails: true },
    });
    return Array.isArray(data) ? data : [];
  },
};

/* ---------------------------------------------------
 * Service
 * --------------------------------------------------- */

export const taskService = {
  async getAll(params?: Record<string, any>): Promise<TaskListResponse> {
    try {
      const query = params ? "?" + new URLSearchParams(params).toString() : "";
      const response = await fetchWithAuth(TASK_API.GET_ALL + query);
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      return response.json();
    } catch (e) {
      throw e;
    }
  },

  async getTaskById(taskId: string): Promise<Task> {
    try {
      const response = await fetchWithAuth(TASK_API.GET_TASK_BY_ID(taskId));
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      return response.json();
    } catch (e) {
      throw e;
    }
  },

  async getTotalCount(params?: Record<string, any>): Promise<number> {
    try {
      const query = params ? "?" + new URLSearchParams(params).toString() : "";
      const response = await fetchWithAuth(TASK_API.GET_COUNT + query);
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data = await response.json();
      if (typeof data === "number") return data;
      if (typeof data?.total === "number") return data.total;
      if (typeof data?.totalCount === "number") return data.totalCount;
      return 0;
    } catch (e) {
      throw e;
    }
  },

  async getParentTasksCount(projectId: string): Promise<number> {
    try {
      const response = await fetchWithAuth(
        `${TASK_API.GET_PARENT_TASKS_COUNT}?projectId=${encodeURIComponent(
          projectId
        )}`
      );
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data = await response.json();
      return typeof data === "number" ? data : 0;
    } catch (e) {
      throw e;
    }
  },

  async getSubTasksCount(projectId: string): Promise<number> {
    try {
      const response = await fetchWithAuth(
        `${TASK_API.GET_SUB_TASKS_COUNT}?projectId=${encodeURIComponent(
          projectId
        )}`
      );
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data = await response.json();
      return typeof data === "number" ? data : 0;
    } catch (e) {
      throw e;
    }
  },

  async getAllowedTemplates(params: {
    systemRoleName: string;
    projectId: string;
    projectRoleId?: string;
    page?: number;
    size?: number;
    q?: string;
  }): Promise<AllowedTemplatesResponse> {
    try {
      // Remove undefined values
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null)
      );

      const query = "?" + new URLSearchParams(cleanParams as any).toString();
      const response = await fetchWithAuth(TASK_API.ALLOWED_TEMPLATES + query);

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      return response.json();
    } catch (e) {
      throw e;
    }
  },

  async getTaskPermissions(
    systemRoleName: string,
    category = "Tasks"
  ): Promise<TaskPermission[]> {
    try {
      const response = await fetchWithAuth(
        TASK_API.GET_TASK_PERMISSIONS(systemRoleName, category)
      );
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data = await response.json();
      return Array.isArray(data?.permissions) ? data.permissions : [];
    } catch (e) {
      throw e;
    }
  },
  async createTaskMultipart(
    task: any,
    attachments?: File | File[]
  ): Promise<any> {
    try {
      const form = new FormData();

      form.append(
        "task",
        new Blob([JSON.stringify(task)], { type: "application/json" })
      );

      if (attachments) {
        const arr = Array.isArray(attachments) ? attachments : [attachments];
        for (const f of arr) {
          form.append("attachments", f);
        }
      }

      const response = await fetchWithAuth(TASK_API.CREATE_TASK, {
        method: "POST",
        body: form,
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },
  async updateTaskMultipart(
    taskId: string | number,
    taskBody?: any,
    attachment?: File | File[],
    employeeId?: string,
    systemRoleName?: string
  ): Promise<any> {
    try {
      const form = new FormData();

      const bodyTask =
        taskBody && typeof taskBody === "object" ? taskBody : { taskId };

      form.append(
        "task",
        new Blob([JSON.stringify(bodyTask)], { type: "application/json" }),
        "task.json"
      );

      const files = Array.isArray(attachment)
        ? attachment
        : attachment
        ? [attachment]
        : [];

      for (const f of files) {
        form.append("attachments", f, f.name);
      }

      let empId = "unknown";
      if (employeeId?.trim()) {
        empId = employeeId.trim();
      } else if (typeof window !== "undefined") {
        const enc = sessionStorage.getItem("employeeId") || "";
        empId = enc ? await decryptData(enc) : "unknown";
      }

      const roleName =
        (typeof systemRoleName === "string" && systemRoleName.trim()) ||
        (() => {
          try {
            const v =
              typeof window !== "undefined"
                ? sessionStorage.getItem("systemRole")
                : null;
            return v && v.trim() ? v : "User";
          } catch {
            return "User";
          }
        })();

      const response = await fetchWithAuth(
        `${TASK_API.UPDATE_TASK(taskId)}?employeeId=${encodeURIComponent(
          empId
        )}&systemRoleName=${encodeURIComponent(roleName)}`,
        {
          method: "PUT",
          body: form,
          headers: {
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },
  getAttachmentUrl(taskId: string, fileId: string): string {
    return TASK_API.GET_ATTACHMENT(taskId, fileId);
  },
  async updateTaskPartial(
    partial: {
      taskId: string | number;
      taskName?: string;
      taskStatus?: string;
      sections?: Record<string, any>;
      metricsData?: any;
      parentTaskId?: string | null;
      projectId?: string;
      taskTypeId?: string;
      attachmentFileIds?: string[];
    },
    employeeId?: string,
    systemRoleName?: string
  ): Promise<any> {
    try {
      if (!partial?.taskId) {
        throw new Error("updateTaskPartial: taskId is required");
      }

      const current = await taskService.getTaskEntityByShortId(
        String(partial.taskId)
      );

      const hasAttachmentUpdate = Array.isArray(partial.attachmentFileIds);

      const merged: any = {
        ...current,
        ...partial,
        sections: {
          ...(current?.sections || {}),
          ...(partial?.sections || {}),
        },
        metricsData: {
          ...(current?.metricsData || {}),
          ...(partial?.metricsData || {}),
        },
        attachmentFileIds: hasAttachmentUpdate
          ? partial.attachmentFileIds
          : current?.attachmentFileIds,
      };

      return taskService.updateTaskMultipart(
        partial.taskId,
        merged,
        undefined,
        employeeId,
        systemRoleName
      );
    } catch (e) {
      throw e;
    }
  },

  async getChildTemplates(templateId: string): Promise<ChildTemplatesResponse> {
    try {
      const response = await fetchWithAuth(
        TEMPLATE_API.TRIGGER_CHILD_NODES(templateId)
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e as ApiError;
    }
  },

  async getSectionsWithCustomFields(
    templateId: string
  ): Promise<TemplateSection[]> {
    try {
      const response = await fetchWithAuth(
        TEMPLATE_API.SECTIONS_WITH_CUSTOM_FIELDS(templateId)
      );
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e;
    }
  },

  async getTaskEntityByShortId(taskId: string): Promise<any> {
    try {
      const response = await fetchWithAuth(
        `${TASK_API.GET_TASK_ENTITY_BY_SHORT_ID}?taskId=${encodeURIComponent(
          taskId
        )}`
      );
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      return response.json();
    } catch (e) {
      throw e;
    }
  },

  async getChildrenByParentShortId(parentTaskId: string): Promise<any[]> {
    try {
      const response = await fetchWithAuth(
        `${
          TASK_API.GET_CHILDREN_BY_PARENT_SHORT_ID
        }?parentTaskId=${encodeURIComponent(parentTaskId)}`
      );
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e;
    }
  },
  async createComment(payload: {
    taskId: string;
    message: string;
    employeeId?: string;
  }): Promise<any> {
    try {
      let empId = "unknown";
      let roleName = "User";

      try {
        if (typeof window !== "undefined") {
          const sEmp = sessionStorage.getItem("employeeId");
          const sRole = sessionStorage.getItem("systemRole");

          if (payload.employeeId?.trim()) {
            empId = payload.employeeId;
          } else if (sEmp && sEmp.trim()) {
            empId = await decryptData(sEmp);
          }

          roleName = sRole && sRole.trim() ? sRole : "User";
        } else {
          empId = payload.employeeId?.trim() || "unknown";
          roleName = "User";
        }
      } catch {}

      const response = await fetchWithAuth(
        `${TASK_API.CREATE_COMMENTS}?employeeId=${encodeURIComponent(
          empId
        )}&systemRoleName=${encodeURIComponent(roleName)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskId: payload.taskId,
            message: payload.message,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },
  async updateComment(
    taskId: string,
    commentId: string,
    message: string,
    options?: { employeeId?: string; systemRoleName?: string }
  ): Promise<any> {
    try {
      let empId = "unknown";
      let roleName = "User";

      try {
        if (typeof window !== "undefined") {
          const sEmp = sessionStorage.getItem("employeeId");
          const sRole = sessionStorage.getItem("systemRole");

          if (options?.employeeId?.trim()) {
            empId = options.employeeId;
          } else if (sEmp && sEmp.trim()) {
            empId = await decryptData(sEmp);
          }

          roleName =
            options?.systemRoleName?.trim() ||
            (sRole && sRole.trim() ? sRole : "User");
        } else {
          empId = options?.employeeId?.trim() || "unknown";
          roleName = options?.systemRoleName?.trim() || "User";
        }
      } catch {}

      const response = await fetchWithAuth(
        `${TASK_API.UPDATE_COMMENT(taskId)}?commentId=${encodeURIComponent(
          commentId
        )}&message=${encodeURIComponent(
          message
        )}&employeeId=${encodeURIComponent(
          empId
        )}&systemRoleName=${encodeURIComponent(roleName)}`,
        { method: "PUT" }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },
  async deleteComment(
    taskId: string,
    commentId: string,
    options?: { employeeId?: string; systemRoleName?: string }
  ): Promise<number> {
    try {
      let empId = "unknown";
      let roleName = "User";

      try {
        if (typeof window !== "undefined") {
          const sEmp = sessionStorage.getItem("employeeId");
          const sRole = sessionStorage.getItem("systemRole");

          if (options?.employeeId?.trim()) {
            empId = options.employeeId;
          } else if (sEmp && sEmp.trim()) {
            empId = await decryptData(sEmp);
          }

          roleName =
            options?.systemRoleName?.trim() ||
            (sRole && sRole.trim() ? sRole : "User");
        }
      } catch {}

      const response = await fetchWithAuth(
        `${TASK_API.DELETE_COMMENT(taskId)}?commentId=${encodeURIComponent(
          commentId
        )}&employeeId=${encodeURIComponent(
          empId
        )}&systemRoleName=${encodeURIComponent(roleName)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      if (response.status === 204) {
        return 1;
      }

      const text = await response.text();
      if (!text) {
        return 1;
      }

      const data = JSON.parse(text);
      return typeof data === "number" ? data : Number(data ?? 0);
    } catch (e) {
      throw e;
    }
  },
  async getParentTasksByProjectId(projectId: string): Promise<Task[]> {
    try {
      const response = await fetchWithAuth(
        `${TASK_API.GET_PARENT_TASKS_BY_PROJECT_ID(projectId)}`
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e;
    }
  },
  async reassignParentTasks(
    oldParentTaskId: string,
    newParentTaskId: string,
    employeeId: string
  ): Promise<Task[]> {
    try {
      const response = await fetchWithAuth(
        TASK_API.REASSIGN_PARENT_TASKS(
          oldParentTaskId,
          newParentTaskId,
          employeeId
        ),
        { method: "PUT" }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e;
    }
  },

  async deleteTask(
    taskId: string,
    opts?: { employeeId?: string; systemRoleName?: string }
  ): Promise<void> {
    try {
      let empId = "unknown";
      let roleName = "User";

      try {
        if (typeof window !== "undefined") {
          const sEmp = sessionStorage.getItem("employeeId");
          const sRole = sessionStorage.getItem("systemRole");

          if (opts?.employeeId?.trim()) {
            empId = opts.employeeId;
          } else if (sEmp && sEmp.trim()) {
            empId = await decryptData(sEmp);
          }

          roleName =
            opts?.systemRoleName?.trim() ||
            (sRole && sRole.trim() ? sRole : "User");
        } else {
          empId = opts?.employeeId?.trim() || "unknown";
          roleName = opts?.systemRoleName?.trim() || "User";
        }
      } catch {}

      const response = await fetchWithAuth(
        `${TASK_API.DELETE_TASK(taskId)}?employeeId=${encodeURIComponent(
          empId
        )}&systemRoleName=${encodeURIComponent(roleName)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
    } catch (e) {
      throw e;
    }
  },

  async getCommentsByTaskId(taskId: string): Promise<any[]> {
    try {
      const response = await fetchWithAuth(
        `${TASK_API.GET_COMMENTS_BY_TASK_ID}?taskId=${encodeURIComponent(
          taskId
        )}`
      );
      if (response.status === 404) return [];
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      return response.json();
    } catch (e) {
      throw e;
    }
  },

  async getActivityLogsByTaskId(taskId: string): Promise<ActivityLog[]> {
    try {
      const response = await fetchWithAuth(
        `${TASK_API.GET_ACTIVITY_BY_TASK_ID}?taskId=${encodeURIComponent(
          taskId
        )}`
      );
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e;
    }
  },

  /**
   * GET /tasks/getLogTimeByTaskId?taskId=...
   * Returns an array of LogTime docs.
   */
  async getLogTimeByTask(taskId: string): Promise<any[]> {
    try {
      const { data } = await api.get(TASK_API.GET_LOGTIME_BY_TASK(taskId));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e as ApiError;
    }
  },

  async getLogTimeByTaskAndEmployeeId(
    taskId: string,
    employeeId: string
  ): Promise<any[]> {
    try {
      const { data } = await api.get(
        TASK_API.GET_LOGTIME_BY_TASK_AND_EMPLOYEE(taskId, employeeId)
      );
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e as ApiError;
    }
  },

  /**
   * POST /tasks/saveLogTime
   * Body: LogTime model fields from UI; backend defaults approvedCount to 0 when omitted.
   */
  async saveLogTime(entry: any): Promise<any> {
    try {
      const { data } = await api.post(TASK_API.SAVE_LOG_TIME, [entry]);
      return data;
    } catch (e) {
      throw e as ApiError;
    }
  },

  async updateLogTime(id: string, entry: any): Promise<any> {
    try {
      const { data } = await api.put(TASK_API.UPDATE_LOG_TIME(id), entry);
      return data;
    } catch (e) {
      throw e as ApiError;
    }
  },

  /** Get assignable employees */

  async getAssignableEmployees(
    systemRoleName: string,
    employeeId: string,
    projectId: string
  ): Promise<any[]> {
    try {
      const response = await fetchWithAuth(
        TASK_API.GET_ASSIGNABLE_EMPLOYEES(systemRoleName, employeeId, projectId)
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e;
    }
  },

  async getTaskActions(
    taskId: string,
    employeeId: string,
    systemRoleName: string
  ): Promise<TaskActionsResponseDto> {
    try {
      const response = await fetchWithAuth(
        `/tasks/taskActions/${encodeURIComponent(
          taskId
        )}?employeeId=${encodeURIComponent(
          employeeId
        )}&systemRoleName=${encodeURIComponent(systemRoleName)}`
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      return {
        canEdit: !!data?.canEdit,
        canDelete: !!data?.canDelete,
      };
    } catch (e) {
      throw e;
    }
  },

  async getCommentsActions(
    taskId: string,
    employeeId: string,
    systemRoleName: string
  ): Promise<CommentActionsResponseDto> {
    try {
      const response = await fetchWithAuth(
        TASK_API.GET_COMMENT_ACTIONS(taskId, employeeId, systemRoleName)
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      return {
        canPostComment: !!data?.canPostComment,
        canEditComment: !!data?.canEditComment,
        canDeleteComment: !!data?.canDeleteComment,
      };
    } catch (e) {
      throw e;
    }
  },

  async getTaskEffort(taskId: string): Promise<TaskEffortResponse> {
    try {
      const response = await fetchWithAuth(TASK_API.GET_TASK_EFFORT(taskId));

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },

  async getAuditLogAction(
    systemRoleName: string
  ): Promise<AuditLogPermissionResponseDto> {
    try {
      const response = await fetchWithAuth(
        TASK_API.GET_VIEW_AUDIT_LOGS(systemRoleName)
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      return {
        canViewAuditLog: !!data?.canViewAuditLog,
      };
    } catch (e) {
      throw e;
    }
  },

  async getTotalHours(taskId: string): Promise<TotalHoursResponseDto> {
    try {
      const response = await fetchWithAuth(
        TASK_API.GET_TASK_TOTAL_HOURS(taskId)
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },

  getTeamTasksByProjectId: async (projectId: string) => {
    const response = await fetchWithAuth(
      TASK_API.GET_TEAM_TASKS_BY_PROJECT_ID(projectId)
    );
    return response.json();
  },

  getCurrentSprintTasks: async (projectId: string, currentDate: string) => {
    const response = await fetchWithAuth(
      TASK_API.GET_CURRENT_SPRINT_TASKS(projectId, currentDate)
    );
    return response.json();
  },

  getEmployeeTasksSummary: async (projectId: string, employeeId: string) => {
    const url =
      `${TASK_API.GET_EMPLOYEE_TASKS_SUMMARY(projectId)}` +
      `?projectId=${encodeURIComponent(projectId)}` +
      `&employeeId=${encodeURIComponent(employeeId)}`;
    const response = await fetchWithAuth(url);
    return response.json();
  },

  getViewTeamTabsPermission: async (
    employeeId: string,
    projectId: string
  ): Promise<boolean> => {
    const response = await fetchWithAuth(
      TASK_API.VIEW_TEAM_TAB_PERMISSION(employeeId, projectId)
    );
    return response.json();
  },
};

export const employeeProjectService = {
  async getProjectsByEmployeeNumber(
    employeeNumber: string
  ): Promise<{ id: string; projectName: string }[]> {
    try {
      const url =
        `/employees/getProjectsByEmployeeNumber/` +
        encodeURIComponent(employeeNumber);

      const response = await fetchWithAuth(url);

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : [];

      return list
        .map((p: any) => ({
          id: String(p?.id ?? p?._id ?? p?.projectId ?? ""),
          projectName: String(p?.projectName ?? p?.name ?? ""),
        }))
        .filter((p) => p.id && p.projectName);
    } catch (e) {
      throw e;
    }
  },
};

export const customFieldService = {
  async getAll(): Promise<any[]> {
    try {
      const response = await fetchWithAuth("/customField/getAllCustomFields");

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (e) {
      throw e;
    }
  },
};

export const bulkTaskService = {
  async update(payload: {
    taskIds: string[];
    status?: string;
    priority?: string;
    parentTaskId?: string | null;
    assigneeId?: string | null;
    projectId?: string | null;
    dryRun?: boolean;
  }): Promise<{
    action: string;
    dryRun: boolean;
    total: number;
    successCount: number;
    failureCount: number;
    skippedCount: number;
    items: {
      taskId: string;
      status: "SUCCESS" | "FAILED" | "SKIPPED";
      message?: string;
    }[];
    summaryMessage: string;
  }> {
    try {
      let employeeId = "unknown";
      let systemRoleName = "User";

      try {
        if (typeof window !== "undefined") {
          const sEmp = sessionStorage.getItem("employeeId") || "";
          employeeId =
            sEmp && sEmp.trim() ? await decryptData(sEmp) : "unknown";

          systemRoleName =
            (
              sessionStorage.getItem("systemRole") ||
              sessionStorage.getItem("systemRoleName") ||
              "User"
            ).trim() || "User";
        }
      } catch {}

      const response = await fetchWithAuth(
        `/tasks/bulk/update?employeeId=${encodeURIComponent(
          employeeId
        )}&systemRoleName=${encodeURIComponent(systemRoleName)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            taskIds: payload.taskIds,
            status: payload.status,
            priority: payload.priority,
            parentTaskId: payload.parentTaskId ?? null,
            assigneeId: payload.assigneeId ?? null,
            projectId: payload.projectId ?? null,
            dryRun: !!payload.dryRun,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },
  async delete(payload: { taskIds: string[]; dryRun?: boolean }) {
    try {
      let employeeId = "unknown";
      let systemRoleName = "User";

      try {
        if (typeof window !== "undefined") {
          const sEmp = sessionStorage.getItem("employeeId") || "";
          employeeId =
            sEmp && sEmp.trim() ? await decryptData(sEmp) : "unknown";

          systemRoleName =
            (
              sessionStorage.getItem("systemRole") ||
              sessionStorage.getItem("systemRoleName") ||
              "User"
            ).trim() || "User";
        }
      } catch {}

      const response = await fetchWithAuth(
        `tasks/bulk/delete?employeeId=${encodeURIComponent(
          employeeId
        )}&systemRoleName=${encodeURIComponent(systemRoleName)}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            taskIds: payload.taskIds,
            dryRun: !!payload.dryRun,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }

      return response.json();
    } catch (e) {
      throw e;
    }
  },
};
