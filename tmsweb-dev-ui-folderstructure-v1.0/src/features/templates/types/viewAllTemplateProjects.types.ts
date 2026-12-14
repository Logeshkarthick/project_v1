// // features/templates/types/viewAllTemplateProjects.types.ts

// import { MultiSelectOption } from "@/shared/MultiSelectInput";

// export interface ViewAllTemplateProjectsProps {
//   templateOptions: MultiSelectOption[];
//   projectOptions: MultiSelectOption[];

//   selectedTemplates: string[];
//   selectedProjects: string[];

//   projectMapping: Record<string, string[]>;
//   projectSearch: Record<string, string>;

//   loading: boolean;
//   preConfirmOpen: boolean;

//   // handlers
//   setSelectedTemplates: (v: string[]) => void;
//   setSelectedProjects: (v: string[]) => void;
//   setProjectSearch: React.Dispatch<
//     React.SetStateAction<Record<string, string>>
//   >;

//   toggleProject: (templateId: string, projectId: string) => void;
//   handleSave: () => void;
//   confirmAndSave: () => void;
//   closeConfirm: () => void;

//   getFilteredProjects: (templateId: string) => MultiSelectOption[];
//   buildSummary: () => {
//     summary: {
//       templateLabel: string;
//       added: string[];
//       removed: string[];
//     }[];
//     hasAdditions: boolean;
//     hasRemovals: boolean;
//   };
// }



// viewAllTemplateProjects.types.ts

import { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";

export interface Template {
  id: string;
  templateName: string;
}

export interface Project {
  id: string;
  projectCode: string;
  projectName: string;
}

export interface PendingUpdate {
  templateId: string;
  addedProjectIds: string[];
  removedProjectIds: string[];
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