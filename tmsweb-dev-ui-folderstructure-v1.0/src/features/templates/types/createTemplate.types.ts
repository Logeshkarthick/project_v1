// export interface TemplateSectionDTO {
//   sectionName: string;
//   customFieldIds: string[];
// }
 
// export interface CreateTemplateRequestDTO {
//   templateName: string;
//   sections: TemplateSectionDTO[];
//   projectIds: string[];
//   projectRoleIds: string[];
//   templateSettings: {
//     maximumTime: string;
//     spentTime: boolean;
//     estimatedHours: boolean;
//   };
// }
 
// export interface CustomFieldFromAPI {
//   id: string;
//   customFieldName: string;
//   customFieldType: string;
//   config: Record<string, any>;
//   active?: boolean;
// }
 
// export interface Field {
//   id: string;
//   name: string;
//   type: string;
//   config?: Record<string, any>;
//   isPredefined?: boolean;
// }
 
// export interface Section {
//   id: string;
//   sectionName: string;
//   customFieldIds: string[];
//   isPredefined?: boolean;
//   isCollapsed?: boolean;
// }
 
// export interface ProjectRole {
//   id: string;
//   name: string;
//   description?: string;
// }
 
// export interface Project {
//   id: string;
//   projectName: string;
//   projectCode: string;
// }
 
// export type MappingTab = "projects" | "projectRoles";
 
// export interface TemplateSettings {
//   maximumTime: string;
//   spentTime: boolean | null;
//   estimatedHours: boolean | null;
// }
 


// types.ts

export interface TemplateSectionDTO {
  sectionName: string;
  customFieldIds: string[];
}

export interface CreateTemplateRequestDTO {
  templateName: string;
  sections: TemplateSectionDTO[];
  projectIds: string[];
  projectRoleIds: string[];
  templateSettings: {
    maximumTime: string;
    spentTime: boolean;
    estimatedHours: boolean;
  };
}

export interface CustomFieldFromAPI {
  id: string;
  customFieldName: string;
  customFieldType: string;
  config: Record<string, any>;
  active?: boolean;
}

export interface Field {
  id: string;
  name: string;
  type: string;
  config?: Record<string, any>;
  isPredefined?: boolean;
}

export interface Section {
  id: string;
  sectionName: string;
  customFieldIds: string[];
  isPredefined?: boolean;
  isCollapsed?: boolean;
}

export interface TemplateSettings {
  maximumTime: string;
  spentTime: boolean | null;
  estimatedHours: boolean | null;
}

export interface Project {
  id: string;
  projectName: string;
  projectCode: string;
}

export interface ProjectRole {
  id: string;
  name: string;
  description?: string;
}

export interface DraggedFieldFromSection {
  sectionId: string;
  fieldId: string;
  index: number;
}

// Constants
export const TEMPLATE_NAME_REGEX = /^[A-Za-z_]+$/;

export const PREDEFINED_FIELD_NAMES = [
  "Issue Type",
  "Issue Name",
  "Priority",
  "Status",
  "Parent Issue",
  "Assigned To",
  "Planned Start Date",
  "Planned End Date",
  "Planned Period",
  "Estimated Hours",
  "Actual Period",
  "Actual Hours",
  "Attachment",
];