// // features/templates/types/editTemplate.types.ts

// import { ProjectDTO, ProjectRoleDTO } from "@/features/templates/services/templateService";

// export interface Field {
//   id: string;
//   name: string;
//   type: string;
//   config?: Record<string, any>;
//   isPredefined?: boolean;
//   active?: boolean;
// }

// export interface Section {
//   id: string;
//   sectionName: string;
//   customFieldIds: string[];
//   isPredefined?: boolean;
//   isCollapsed?: boolean;
// }

// export interface TemplateSettings {
//   maximumTime: string;
//   spentTime: boolean | null;
//   estimatedHours: boolean | null;
// }

// export interface EditTemplateProps {
//   templateName: string;
//   templateNameError: string;
//   sections: Section[];
//   availableFields: Field[];

//   isLoading: boolean;
//   isFetching: boolean;
//   error: string;

//   isFieldsDrawerOpen: boolean;
//   showCancelConfirm: boolean;
//   showPreviewModal: boolean;
//   showSettingsModal: boolean;

//   // handlers
//   onTemplateNameChange: (value: string) => void;
//   onSave: () => void;
//   onCancel: () => void;

//   setIsFieldsDrawerOpen: (v: boolean) => void;
//   setShowCancelConfirm: (v: boolean) => void;
//   setShowPreviewModal: (v: boolean) => void;
//   setShowSettingsModal: (v: boolean) => void;
// }


// editTemplate.types.ts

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
  active?: boolean;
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

export interface ProjectDTO {
  id: string;
  projectName: string;
  projectCode: string;
}

export interface ProjectRoleDTO {
  id: string;
  projectRoleName: string;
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
  "Planned Period",
  "Estimated Hours",
  "Actual Period",
  "Actual Hours",
  "Attachment",
];