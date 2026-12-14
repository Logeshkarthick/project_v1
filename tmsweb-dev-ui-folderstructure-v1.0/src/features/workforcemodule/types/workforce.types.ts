// src/features/workforce/types/workforce.types.ts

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
  systemRoleId?: string;
  assignmentStartDate: string;
  assignmentEndDate: string;
  sourceSystem: string;
}

export type LocalDateString = string;

export interface UpdateEmployeeDTO {
  mappingId: string;
  projectRoleId: string;
  systemRoleId: string;
  assignmentStartDate: LocalDateString;
  assignmentEndDate: LocalDateString;
}

export interface UpdateApproverDTO {
  approverId?: string | null;
  employeeId: string;
  projectId: string;
  systemRoleId: string;
  primaryEmployeeId: string | null;
  secondaryEmployeeId: string | null;
  reportsToSystemRoleId: string;
  level: ApproverLevel;
}

export interface WorkforceActionDTO {
  canAssignWorkforce: boolean;
  canModifyWorkforce: boolean;
}

export interface ApproverVisibilityResponse {
  isApprover: boolean;
}

// ─── Used in ModifyAssignWorkforcePage ───────────────────────────────────────
export interface ApproverData {
  approverId?: string;
  level: ApproverLevel;
  systemRoleId: string;
  systemRoleName?: string;
  primaryEmployeeId: string;
  primaryEmployeeName?: string;
  secondaryEmployeeId: string;
  secondaryEmployeeName?: string;
  eligibleEmployees: { id: string; name: string; systemRoleName?: string }[];
}

export interface BackendApprover {
  approverId: string | null;
  level: string | ApproverLevel | null;
  primaryEmployeeId: string | null;
  primaryEmployeeName: string | null;
  secondaryEmployeeId: string | null;
  secondaryEmployeeName: string | null;
}

// ─── Assign form state ────────────────────────────────────────────────────────
export interface AssignWorkforceForm {
  employeeIds: string[];
  projectRoleId: string;
  systemRoleId: string;
  assignmentStartDate: string;
  assignmentEndDate: string;
}
