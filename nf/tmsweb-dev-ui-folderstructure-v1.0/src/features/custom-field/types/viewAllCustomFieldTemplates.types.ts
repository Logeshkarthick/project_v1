import { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";

export interface TemplateMapping {
  [customFieldId: string]: string[];
}

export interface PendingUpdate {
  customFieldId: string;
  addedTemplateIds: string[];
  removedTemplateIds: string[];
  employeeNumber: string | null;
}

export interface SummaryItem {
  cfLabel: string;
  added: string[];
  removed: string[];
}

export interface ViewAllCustomFieldTemplatesProps {
  customFieldOptions: MultiSelectOption[];
  templateOptions: MultiSelectOption[];
  selectedCustomFields: string[];
  selectedTemplates: string[];
  templateMapping: TemplateMapping;
  canViewAudit: boolean;
  loading: boolean;
  serviceName: string;
  auditRefreshKey: number;

  onBack: () => void;
  onSave: () => void;
  onToggleTemplate: (customFieldId: string, templateId: string) => void;
  onToggleAllTemplates: (customFieldId: string, checked: boolean) => void;
  onCustomFieldChange: (ids: string[]) => void;
  onTemplateChange: (ids: string[]) => void;
}

export interface ProjectMappingUpdate {
    customFieldId: string;
    addedProjectIds: string[];
    removedProjectIds: string[];
}

export interface UpdateProjectMappingsPayload {
    updates: ProjectMappingUpdate[];
}

export interface TemplateMappingUpdate {
    customFieldId: string;
    addedTemplateIds: string[];
    removedTemplateIds: string[];
    employeeNumber: string | null;
}

export interface UpdateTemplateMappingsPayload {
    updates: TemplateMappingUpdate[];
}

