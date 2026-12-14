import { API_BASE_URL } from "@/constants/APIConstants/auth/apiConstants";
export const EMPLOYEE_API_BASE_URL = "http://localhost:8080/worklogz360";
export const EMPLOYEE_API_URL = "http://localhost:8080";

export const EMPLOYEE_API = {
  GET_ALL: `${API_BASE_URL}/employees`,
  GET_EMPLOYEES_BY_PROJECT: `${API_BASE_URL}/employees/getEmployeesByProject`,
  LIST_OF_PROJECTS: (id: string) => `/employees/getProjectsByEmployeeId/${id}`,
  GET_PROJECT_BY_PROJECT_ID: (id: string) =>
    `${EMPLOYEE_API_BASE_URL}/projects/getByProjectId/${id}`,
  GET_EMPLOYEES_BY_PROJECT_ID_DETAILY: (id: string) =>
    `${API_BASE_URL}/employees/getEmployeesByProjectIdDetaily/${id}`,
  GET_PROJECT_BY_EMPLOYEE_ID: (id: string) =>
    `${API_BASE_URL}/employees/getEmployeesByProjectIdDetaily/${id}`,
  GET_ALL_PROJECT_DETAILS: `${API_BASE_URL}/employees/getEmployeeByEmployeeId`,
  GET_EMPLOYEES_BY_SYSTEM_ROLE: (id: string) =>
    `${API_BASE_URL}/employees/getEmployeesBasedOnTheirSystemRole?projectId=${id}`,
  GET_EMPLOYEE_ID_BY_EMAIL_ID: (emailId: string) =>
    `/employees/employee/id?employeeEmailId=${emailId}`,
  GET_ACTIVE_PROJECT_ROLES: `${EMPLOYEE_API_BASE_URL}/employees/active-project-roles`,
  GET_ACTIVE_SYSTEM_ROLES: `${EMPLOYEE_API_BASE_URL}/employees/active-system-roles`,
  GET_ACTIVE_EMPLOYEES: `${EMPLOYEE_API_BASE_URL}/employees/active-employees`,
  GET_PROJECT_WORKFORCE: (projectId: string) =>
    `${EMPLOYEE_API_BASE_URL}/employees/${projectId}/workforce`,
  GET_APPROVERS_FOR_PROJECT_AND_ROLE: (
    projectId: string,
    systemRoleId: string,
  ) =>
    `${EMPLOYEE_API_BASE_URL}/employees/project/${projectId}/system-roles/${systemRoleId}/approvers`,

  ASSIGN_WORKFORCE: `${API_BASE_URL}/employees/assign`,
  DELETE_WORKFORCE_MAPPING: (id: string) => `${API_BASE_URL}/employees/${id}`,
  RELEASE_WORKFORCE: (id: string) => `${API_BASE_URL}/employees/${id}/release`,
  SAVE_OR_UPDATE_APPROVER: `${API_BASE_URL}/employees/approvers/mark`,
  UPDATE_MANUAL_WORKFORCE: `${API_BASE_URL}/employees/update-manual-workforce`,
  UPDATE_APPROVER: `${API_BASE_URL}/employees/approver/updateApprover`,

  GET_EMPLOYEE_DETAILS_BY_ID: `${API_BASE_URL}/employees/getEmployeeDetailsById`,
  GET_TEMPORARY_SESSION: (projectId: string, employeeId: string) =>
    `${API_BASE_URL}/employees/getTemporarySession?projectId=${projectId}&employeeId=${employeeId}`,
  GET_EMPLOYEE_PERMISSIONS: (employeeId: string) =>
    `${API_BASE_URL}/employees/permissions?employeeId=${employeeId}`,
  GET_EMPLOYEE_ROLES_AND_PERMISSIONS: `/employees/getSystemRolesAndPermissionsForEmployee`,
  EMPLOYEE_PROJECTS_BY_ENCRYPTED_EMPLOYEE_ID: (encryptedId: string) =>
    `/employees/employeeId/${encryptedId}`,

  APPROVER_VISIBILITY: `${API_BASE_URL}/employees/approver-visibility`,
};
