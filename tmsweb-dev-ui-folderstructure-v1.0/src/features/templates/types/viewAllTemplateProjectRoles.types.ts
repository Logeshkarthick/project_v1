// // features/templates/types/viewAllTemplateProjectRoles.types.ts

// import { MultiSelectOption } from "@/shared/MultiSelectInput";
// import React from "react";

// export interface ViewAllTemplateProjectRolesProps {
//   templateOptions: MultiSelectOption[];
//   roleOptions: MultiSelectOption[];

//   selectedTemplates: string[];
//   selectedRoles: string[];

//   templateRoleMapping: Record<string, string[]>;
//   roleSearch: Record<string, string>;

//   loading: boolean;
//   preConfirmOpen: boolean;

//   setSelectedTemplates: (v: string[]) => void;
//   setSelectedRoles: (v: string[]) => void;
//   setRoleSearch: React.Dispatch<
//     React.SetStateAction<Record<string, string>>
//   >;

//   toggleRole: (templateId: string, roleId: string) => void;
//   handleSave: () => void;
//   confirmAndSave: () => void;
//   closeConfirm: () => void;

//   getFilteredRoles: (templateId: string) => MultiSelectOption[];
//   buildSummary: () => {
//     summary: {
//       templateLabel: string;
//       added: string[];
//       removed: string[];
//     }[];
//     hasAdditions: boolean;
//     hasRemovals: boolean;
//   };

//   getRoleLabels: (ids: string[]) => string[];
// }

export interface Template {
  id: string;
  templateName: string;
  projectRoleIds?: string[];
  projectRoles?: { id: string }[];
}

export interface ProjectRole {
  id: string;
  projectRoleName: string;
}

export interface PendingUpdate {
  templateId: string;
  addedProjectRoleIds: string[];
  removedProjectRoleIds: string[];
}

export interface SummaryItem {
  templateLabel: string;
  added: string[];
  removed: string[];
}

export interface BuildSummaryResult {
  summary: SummaryItem[];
  hasAdditions: boolean;
  hasRemovals: boolean;
}