import { API_BASE_URL } from "@/constants/APIConstants/auth/apiConstants";

export const TEMPLATE_BASE = `${API_BASE_URL}/templates`;

export const TEMPLATE_API = {
  CREATE: `${TEMPLATE_BASE}/createTemplate`,
  UPDATE_BY_ID: (id: string) => `${TEMPLATE_BASE}/updateTemplateById/${id}`,
  RENAME: (id: string) => `${TEMPLATE_BASE}/renameTemplate/${id}`,
  TOGGLE_STATUS: (id: string) => `${TEMPLATE_BASE}/toggleTemplateStatus/${id}`,
  GET_BY_ID: (id: string) => `${TEMPLATE_BASE}/getTemplateById/${id}`,
  GET_ALL: `/templates/getAllTemplates`,
  GET_ALL_ACTIVE_TEMPLATES: `/worklogz360/templates/getAllActiveTemplates`,
  UPDATE_PROJECT_MAPPINGS: `${TEMPLATE_BASE}/projects/mappings`,
  UPDATE_PROJECT_ROLE_MAPPINGS: `${TEMPLATE_BASE}/projectroles/mappings`,
  GET_ALL_PROJECT_ROLES: `${API_BASE_URL}/employees/getAllProjectRoles`,
  GET_ALL_ACTIVE_PROJECTS: `worklogz360/projects/getAllActiveProjects`,
  GET_ALL_PROJECTS: `${API_BASE_URL}/projects/getAllProjectnames`,
  TEMPLATE_COUNTS: `${TEMPLATE_BASE}/getTemplateCounts`,
  TEMPLATE_CREATE_PERMISSION: (employeeId: string) => `${TEMPLATE_BASE}/createPermission/${employeeId}`,
  TEMPLATE_EDIT_PERMISSION: (employeeId: string) => `${TEMPLATE_BASE}/editPermission/${employeeId}`,
  TEMPLATE_TOGGLE_PERMISSION: (employeeId: string) => `${TEMPLATE_BASE}/togglePermission/${employeeId}`

};

