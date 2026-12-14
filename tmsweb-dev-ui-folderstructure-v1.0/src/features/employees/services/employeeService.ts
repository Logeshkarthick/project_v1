import { EMPLOYEE_API, EMPLOYEE_API_URL } from "@/constants/APIConstants/employee/employeeConstants";

import api from "@/shared/lib/axios";
import { fetchWithAuth } from "@/shared/lib/fetchClient";
import { decryptData } from "@/utils/Crypto/crypto";
import axios, { AxiosRequestConfig } from "axios";

export interface Project {
  id: string;
  projectName: string;
  projectCode: string;
  projectLocation: string;
  accountName: string;
  status: string;
  createdAt: string;
  lastModifiedAt: string;
}

export interface OptionDto {
  id: string;
  name: string;
}

export interface ProjectWorkforceResponseDTO {
  employeeId: string;
  employeeName: string;
  employeeEmailId: string;
  employeeSiteLocation: string;
  projectRoleId: string;
  systemRoleId: string;
  status: string;
  assignmentStartDate: string;
  assignmentEndDate: string;
  utilizationPercent: number;
  billabilityType: string;
  sourceSystem: string;
  primaryEmployeeId: string;
  secondaryEmployeeId: string;
  actions: string[];
}

export enum ApproverLevel {
  L1 = "L1",
  L2 = "L2",
  L3 = "L3",
}

export interface EmployeeDTO {
  employeeId: string;
  employeeName: string;
}

export interface EmployeeResponseDTO {
  id: string;
  employeeNumber?: string;
  employeeName: string;
  employeeEmailId?: string;
}

export interface ApproverModalDTO {
  level: ApproverLevel;
  systemRoleId: string;
  primaryEmployeeId: string;
  secondaryEmployeeId: string;
  eligibleEmployees: EmployeeDTO[];
}

export interface EmployeeProjectMappingRequestDTO {
  employeeId: string;
  projectId: string;
  projectRoleId: string;
  systemRoleId?: string; // optional in your comment
  assignmentStartDate: string; // yyyy-MM-dd or ISO date-time string you use in backend
  assignmentEndDate: string; // yyyy-MM-dd or ISO date-time string
  sourceSystem: string;
}

export type LocalDateString = string; // e.g., "2026-02-13"

export interface UpdateEmployeeDTO {
  mappingId: string;
  projectRoleId: string;
  systemRoleId: string;
  assignmentStartDate: LocalDateString; // LocalDate in Java => "YYYY-MM-DD" string in TS
  assignmentEndDate: LocalDateString; // LocalDate in Java => "YYYY-MM-DD" string in TS
}

export interface UpdateApproverDTO {

  approverId?: string | null;
  employeeId: string;

  projectId: string;
  systemRoleId: string;
  primaryEmployeeId: string | null;
  secondaryEmployeeId: string | null;
  reportsToSystemRoleId: string;
  // reason: string;
  level: ApproverLevel;
}
export interface WorkforceActionDTO {
  canAssignWorkforce: boolean;
  canModifyWorkforce: boolean;
}

export type EmployeeProjectAssignment = {
  id: string;
  employeeId: string;
  projectId: string;
  projectRoleId: string;
  systemRoleId: string;
  assignmentStartDate: string;
  assignmentEndDate: string;
  utilizationPercent: number;
  billabilityType: any;
  status: any;
  sourceSystem: string;
  primaryProject: boolean;
  createdAt: string;
  updatedAt: string;
};

export const employeeService = {
  getAll: async () => {
    const response = await api.get(EMPLOYEE_API.GET_ALL);
    return response.data;
  },

  getEmployeesByProject: async (projectId: string) => {
    const response = await api.get(EMPLOYEE_API.GET_EMPLOYEES_BY_PROJECT, {
      params: { projectId },
    });
    return response.data;
  },

  // getProjectsByEmployee: async (
  //   employeeId: string
  // ): Promise<Project[]> => {
  //   const id =
  //     employeeId.length > 20 ? await decryptData(employeeId) : employeeId;

  //   const response = await fetchWithAuth(
  //     EMPLOYEE_API.LIST_OF_PROJECTS(id)
  //   );

  //   if (!response.ok) {
  //     throw new Error(`API Error: ${response.status}`);
  //   }

  //   // ✅ Handle empty response safely
  //   const text = await response.text();

  //   if (!text) {
  //     return []; // or return null if you prefer
  //   }

  //   return JSON.parse(text);
  // },

  getProjectsByEmployee: async (employeeId: string): Promise<Project[]> => {
    const response = await fetchWithAuth(
      EMPLOYEE_API.LIST_OF_PROJECTS(employeeId)
    );
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    const text = await response.text();
    if (!text) {
      return [];
    }
    return JSON.parse(text);
  },

  getProjectByProjectId: async (projectId: string): Promise<Project> => {
    const response = await api.get(
      EMPLOYEE_API.GET_PROJECT_BY_PROJECT_ID(projectId)
    );
    return response.data;
  },

  getEmployeesByProjectIdDetaily: async (projectId: string) => {
    const response = await api.get(
      EMPLOYEE_API.GET_EMPLOYEES_BY_PROJECT_ID_DETAILY(projectId)
    );
    return response.data;
  },

  getAllProjectsByEmployeeId: async (employeeId: string) => {
    const id = employeeId.length > 100 ? await decryptData(employeeId) : employeeId;
    const response = await api.get(EMPLOYEE_API.GET_ALL_PROJECT_DETAILS, {
      params: { employeeId: id },
    });
    return response.data;
  },


  getEmployeesBySystemRole: async (projectId: string) => {
    const response = await api.get(
      EMPLOYEE_API.GET_EMPLOYEES_BY_SYSTEM_ROLE(projectId)
    );
    return response.data;
  },

  // Active project roles
  getActiveProjectRoles: async (): Promise<OptionDto[]> => {
    const response = await api.get(EMPLOYEE_API.GET_ACTIVE_PROJECT_ROLES);
    return response.data;
  },

  //  Active system roles
  getActiveSystemRoles: async (): Promise<OptionDto[]> => {
    const response = await api.get(EMPLOYEE_API.GET_ACTIVE_SYSTEM_ROLES);
    return response.data;
  },

  //  Active employees
  getActiveEmployees: async (): Promise<OptionDto[]> => {
    const response = await api.get(EMPLOYEE_API.GET_ACTIVE_EMPLOYEES);
    return response.data;
  },

  /**
   * Project workforce (requires headers X-User-Id and X-System-Role)
   * GET /employees/{projectId}/workforce
   */
  getProjectWorkforce: async (
    projectId: string,
    userId: string,
    systemRole: string
  ): Promise<ProjectWorkforceResponseDTO[]> => {
    const response = await api.get(
      EMPLOYEE_API.GET_PROJECT_WORKFORCE(projectId),
      {
        headers: {
          "X-User-Id": userId,
          "X-System-Role": systemRole,
        },
      }
    );
    return response.data;
  },

  /**
   * Approvers by project and system role
   * GET /employees/project/{projectId}/system-roles/{systemRoleId}/approvers
   */
  getApproversForProjectAndRole: async (
    projectId: string,
    systemRoleId: string
  ): Promise<ApproverModalDTO[]> => {
    const response = await api.get(
      EMPLOYEE_API.GET_APPROVERS_FOR_PROJECT_AND_ROLE(projectId, systemRoleId)
    );
    return response.data;
  },

  assign: async (dto: EmployeeProjectMappingRequestDTO): Promise<string> => {
    const response = await api.post(EMPLOYEE_API.ASSIGN_WORKFORCE, dto);
    return response.data;
  },

  delete: async (id: string): Promise<string> => {
    const response = await api.delete(
      EMPLOYEE_API.DELETE_WORKFORCE_MAPPING(id)
    );
    return response.data;
  },

  release: async (id: string): Promise<string> => {
    const response = await api.post(EMPLOYEE_API.RELEASE_WORKFORCE(id));
    return response.data;
  },

  // saveOrUpdateApprover: async (dto: UpdateApproverDTO): Promise<string> => {
  //   const response = await api.post(
  //     EMPLOYEE_API.SAVE_OR_UPDATE_APPROVER,
  //     dto
  //   );
  //   return response.data;
  // },


  updateApprover: async (payload: any) => {
    const response = await api.put(EMPLOYEE_API.UPDATE_APPROVER, payload);
    return response.data;
  },

  updateAssignedWorkforce: async (dto: UpdateEmployeeDTO): Promise<void> => {
    await api.put(EMPLOYEE_API.UPDATE_MANUAL_WORKFORCE, dto);
  },

  getEmployeeById: async (id: string): Promise<EmployeeResponseDTO | null> => {
    const empId = (id || "").trim();
    if (!empId) return null;

    const { data } = await api.get<EmployeeResponseDTO>(
      EMPLOYEE_API.GET_EMPLOYEE_DETAILS_BY_ID,
      {
        params: { employeeId: empId },
      }
    );
    return data ?? null;
  },

  // getTemporarySession: async (projectId: string, employeeId: string) => {
  //   const id = employeeId.length > 20 ? await decryptData(employeeId) : employeeId;
  //   const response = await axios.get(EMPLOYEE_API.GET_TEMPORARY_SESSION(projectId, id));
  //   return response.data;
  // },
  getTemporarySession: async (projectId: string, employeeId: string) => {
    const response = await axios.get(
      EMPLOYEE_API.GET_TEMPORARY_SESSION(projectId, employeeId)
    );
    return response.data;
  },
  getWorkforceActions: async (employeeId: string): Promise<WorkforceActionDTO> => {
    console.log("[getWorkforceActions] raw input:", employeeId);
    console.log("[getWorkforceActions] looks encrypted:",
      employeeId.includes("+") || employeeId.includes("/") || employeeId.includes("="));

    let id = employeeId;
    try {
      if (employeeId.includes("+") || employeeId.includes("/") || employeeId.includes("=")) {
        id = await decryptData(employeeId);
        console.log("[getWorkforceActions] decrypted id:", id);
      }
    } catch (e) {
      console.error("[getWorkforceActions] decryptData threw:", e);
    }

    console.log("[getWorkforceActions] calling URL with id:", id);
    const response = await api.get<WorkforceActionDTO>(
      EMPLOYEE_API.GET_EMPLOYEE_PERMISSIONS(id)
    );
    return response.data;
  },

  getAssignmentsByEncryptedEmployeeId: async (encryptedEmployeeId: string) => {
    const response = await fetchWithAuth(
      EMPLOYEE_API.EMPLOYEE_PROJECTS_BY_ENCRYPTED_EMPLOYEE_ID(encryptedEmployeeId)
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return (await response.json()) as EmployeeProjectAssignment[];
  },

};
