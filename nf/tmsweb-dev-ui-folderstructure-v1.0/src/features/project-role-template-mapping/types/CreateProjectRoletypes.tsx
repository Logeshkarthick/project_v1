// ---------------- TYPES ----------------

export type TemplateNode = {

    id: string;

    templateId?: string;

    name: string;

    children: TemplateNode[];

    triggerChildIssue?: boolean;

};

export type TemplateItem = {

    id: string;

    templateName: string;

    projectRoleIds?: string[];

};

export type ProjectRole = {

    roleId: string;

    roleName: string;

    hierarchyId?: string;

};

export type Project = {

    projectId: string;

    projectName: string;

    employees: any[];

};

export type EmployeeProjectMapping = {

    id: string;

    employeeId: string;

    projectId: string;

    projectRoleId: string;

    systemRoleId: string;

    assignmentStartDate: string;

    assignmentEndDate: string;

    utilizationPercent: number;

    billabilityType: string | null;

    status: string | null;

    sourceSystem: string;

    createdAt: string;

    updatedAt: string;

};

export type Employee = {

    id: string;

    employeeNumber: string;

    employeeName: string;

    employeeEmailId: string;

    employeeOrganization: string;

    employmentType: string;

    employeeSiteLocation: string;

    employeeStatus: string;

    profileImageFileId: string | null;

    createdAt: string;

    updatedAt: string;

};
