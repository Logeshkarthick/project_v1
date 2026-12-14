// import { API_BASE_URL } from "./apiConstants";
import { API_BASE_URL } from "../auth/apiConstants";
export const TASK_API_BASE_URL = "/tasks";
// export const TASK_API_BASE_URL = "http://localhost:8087";
// export const TASK_PERMISSION_API_BASE_URL = "http://localhost:8086";
export const TASK_PERMISSION_SYSTEM_ROLE_BASE_URL =
  "/system-roles/permissions";
export const TASK_PERMISSION_API_BASE_URL = "/tasks/taskPermissions";
export const TASK_API_LOG_BASE_URL = "http://localhost:8088/worklogz360";

export const TASK_API = {
  GET_ALL: `${TASK_API_BASE_URL}/getAllTasks`,
  GET_TASK_BY_ID: (taskId: string) =>
    `${TASK_API_BASE_URL}/getTaskById?taskId=${encodeURIComponent(taskId)}`,
  GET_TEAM_TASKS_BY_PROJECT_ID: (projectId: string) =>
    `/tasks/getTeamTasksByProjectId/${projectId}`,
  GET_EMPLOYEE_TASKS_SUMMARY: (projectId: string) =>
    `/tasks/getEmployeeTasksSummary`,
  VIEW_TEAM_TAB_PERMISSION: (employeeId: string, projectId: string) =>
    `/tasks/taskPermissions/canViewTeamIssues` +
    `?employeeId=${employeeId}&projectId=${projectId}`,
  GET_CURRENT_SPRINT_TASKS: (projectId: string, currentDate: string) =>
    `/tasks/currentSprint?projectId=${encodeURIComponent(
      projectId
    )}&currentDate=${encodeURIComponent(currentDate)}`,

  GET_COUNT: `${TASK_API_BASE_URL}/getTaskCountByProjectId`,

  ALLOWED_TEMPLATES: `${TASK_PERMISSION_API_BASE_URL}/allowedTemplates`,
  GET_TASK_PERMISSIONS: (systemRoleName: string, category: string) =>
    `${TASK_PERMISSION_SYSTEM_ROLE_BASE_URL}/getPermissionsForTasks?systemRoleName=${encodeURIComponent(
      systemRoleName
    )}&category=${encodeURIComponent(category)}`,

  // multipart create (kept)
  CREATE_TASK: `${TASK_API_BASE_URL}/createTask`,

  // Create Comment
  CREATE_COMMENTS: `${TASK_API_BASE_URL}/createComments`,

  // Update Comment
  UPDATE_COMMENT: (taskId: string) =>
    `${TASK_API_BASE_URL}/comments/${encodeURIComponent(taskId)}`,

  // Delete Comment
  DELETE_COMMENT: (taskId: string) =>
    `${TASK_API_BASE_URL}/comments/${encodeURIComponent(taskId)}`,

  BULK_UPDATE: `/tasks/bulk/update`,
  BULK_DELETE: `/tasks/bulk/delete`,
  BULK_REASSIGN: `/tasks/bulk/reassign`,

  // (Optional helpers you already use)
  GET_TASKS_BY_EMPLOYEE_ID: (employeeId: string, requireDetails = true) =>
    `/tasks/getTasksByEmployeeId?employeeId=${encodeURIComponent(
      employeeId
    )}&requireDetails=${requireDetails}`,

  // counts
  GET_PARENT_TASKS_COUNT: `${TASK_API_BASE_URL}/parentTasksCountByProjectId`,
  GET_SUB_TASKS_COUNT: `${TASK_API_BASE_URL}/subTasksCountByProjectId`,

  // Detail view endpoints
  GET_TASK_ENTITY_BY_SHORT_ID: `${TASK_API_BASE_URL}/getTaskEntityById`, // ?taskId=142268
  GET_CHILDREN_BY_PARENT_SHORT_ID: `${TASK_API_BASE_URL}/getChildTasksByParentId`, // ?parentTaskId=142273
  GET_COMMENTS_BY_TASK_ID: `${TASK_API_BASE_URL}/getCommentsByTaskId`, // ?taskId=142298
  GET_ACTIVITY_BY_TASK_ID: `${TASK_API_BASE_URL}/getActivityLogsByTaskId`, // ?taskId=142304

  //multipart UPDATE endpoint required by you
  UPDATE_TASK: (taskId: string | number) =>
    `${TASK_API_BASE_URL}/updateTask/${encodeURIComponent(String(taskId))}`,

  GET_PARENT_TASKS_BY_PROJECT_ID: (projectId: string) =>
    `${TASK_API_BASE_URL}/getParentTaskByProjectId?projectId=${encodeURIComponent(
      projectId
    )}`,

  REASSIGN_PARENT_TASKS: (
    oldParentTaskId: string,
    newParentTaskId: string,
    employeeId: string
  ) =>
    `${TASK_API_BASE_URL}/reassignParent/${encodeURIComponent(
      oldParentTaskId
    )}?newParentTaskId=${encodeURIComponent(
      newParentTaskId
    )}&employeeId=${encodeURIComponent(employeeId)}`,

  // --- Delete Task ---
  DELETE_TASK: (taskId: string) =>
    `${TASK_API_BASE_URL}/deleteTask/${encodeURIComponent(taskId)}`,

  // --- LogTime
  GET_LOGTIME_SUMMARY_BY_TASK: (taskId: string) =>
    `${TASK_API_BASE_URL}/getSummaryByTaskId?taskId=${encodeURIComponent(
      taskId
    )}`,

  GET_LOGTIME_BY_TASK: (taskId: string) =>
    `${TASK_API_BASE_URL}/getLogTimeByTaskId?taskId=${encodeURIComponent(
      taskId
    )}`,

  GET_LOGTIME_BY_TASK_AND_EMPLOYEE: (taskId: string, employeeId: string) =>
    `${TASK_API_LOG_BASE_URL}/myentries/logtimes/byTaskAndEmployee?taskId=${encodeURIComponent(
      taskId
    )}&employeeId=${encodeURIComponent(employeeId)}`,

  UPDATE_LOG_TIME: (id: string) =>
    `${TASK_API_LOG_BASE_URL}/myentries/logtimes/${encodeURIComponent(id)}`,

  SAVE_LOG_TIME: `${TASK_API_LOG_BASE_URL}/myentries/logtimes/saveMyEntries`,
  // NEW: Assignable Employees API
  GET_ASSIGNABLE_EMPLOYEES: (
    systemRoleName: string,
    employeeId: string,
    projectId: string
  ) =>
    `${TASK_PERMISSION_API_BASE_URL}/assignableEmployees?systemRoleName=${encodeURIComponent(
      systemRoleName
    )}&employeeId=${encodeURIComponent(
      employeeId
    )}&projectId=${encodeURIComponent(projectId)}`,

  // --- Task Actions (Edit/Delete visibility) ---
  GET_TASK_ACTIONS: (
    taskId: string,
    employeeId: string,
    systemRoleName: string
  ) =>
    `${TASK_API_BASE_URL}/taskActions/${encodeURIComponent(
      taskId
    )}?employeeId=${encodeURIComponent(
      employeeId
    )}&systemRoleName=${encodeURIComponent(systemRoleName)}`,

  GET_COMMENT_ACTIONS: (
    taskId: string,
    employeeId: string,
    systemRoleName: string
  ) =>
    `${TASK_API_BASE_URL}/commentActions/${encodeURIComponent(
      taskId
    )}?employeeId=${encodeURIComponent(
      employeeId
    )}&systemRoleName=${encodeURIComponent(systemRoleName)}`,

  GET_VIEW_AUDIT_LOGS: (systemRoleName: string) =>
    `${TASK_PERMISSION_API_BASE_URL}/viewAuditLog?systemRoleName=${encodeURIComponent(
      systemRoleName
    )}`,
  GET_TASK_TOTAL_HOURS: (taskId: string) =>
    `${TASK_API_BASE_URL}/getTotalHoursByTaskId?taskId=${encodeURIComponent(
      taskId
    )}`,

  GET_TASK_EFFORT: (taskId: string) =>
    `${TASK_API_BASE_URL}/getTaskEffort?taskId=${encodeURIComponent(taskId)}`,

  GET_ATTACHMENT: (taskId: string, fileId: string) =>
    `http://localhost:8080/worklogz360/${TASK_API_BASE_URL}/getAttachment?taskId=${encodeURIComponent(
      taskId
    )}&fileId=${encodeURIComponent(fileId)}`,
};

// Template on :8085
export const TEMPLATE_API = {
  SECTIONS_WITH_CUSTOM_FIELDS: (templateId: string) =>
    `/templates/sectionsWithCustomFields?templateId=${encodeURIComponent(
      templateId
    )}`,
  TRIGGER_CHILD_NODES: (templateId: string) =>
    `/templates/triggerChildNodes/${encodeURIComponent(templateId)}`,
};
