// src/constants/ProjectMoudleSettingConstants.ts
import { API_BASE_URL } from "../auth/apiConstants";
export const PROJECT_API_BASE_URL = "http://localhost:8080";
export const MODULE_API_BASE_URL = `${API_BASE_URL}/settings`;

/** Project endpoints */
// export const PROJECT_ENDPOINTS = {
//   projectsByEmployee: (empNo: string) =>
//     `${PROJECT_API_BASE_URL}/projectmapping/queries/projects/employee/${empNo}`,
// };
export const PROJECT_ENDPOINTS = {
  projectsByEmployee: (empNo: string) =>
    `http://localhost:8081/worklogz360/employees/getProjectsByEmployeeNumber/${empNo}`,
};

/** Module endpoints */
export const MODULE_ENDPOINTS = {
  // Catalog of active modules (for Add Tab popover & name mapping)
  getActiveModules: () => `${MODULE_API_BASE_URL}/projectModule/getActive`,

  // Save config (auto-save on toggle)
  saveModuleConfig: () => `${MODULE_API_BASE_URL}/projectModuleConfig`,

  // Admin: saved config for a project (isActive + order-by-array-position)
  getProjectConfigByProjectId: (projectId: string) =>
    `${MODULE_API_BASE_URL}/projectModuleConfig/getProjectModuleConfigByProjectId?projectId=${encodeURIComponent(
      projectId
    )}`,

  // Non-admin: allowed (visible) modules by project+role (array)
  getAllowedModulesByProjectAndRole: (
    projectId: string,
    systemRoleId: string
  ) =>
    `${MODULE_API_BASE_URL}/projectModuleConfig/getAllowedModules?projectId=${encodeURIComponent(
      projectId
    )}&systemRoleId=${encodeURIComponent(systemRoleId)}`,
};
