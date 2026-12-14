import { FieldType } from "./fieldTypeDefinition.types";

export type CreateCustomFieldComponentProps = {
  fieldName: string;
  fieldTypes: FieldType[];
  selectedTypeLabel: string;
  selectedFieldType: FieldType | null;
  config: Record<string, any>;
  description: string;
  loading: boolean;
  error: string | null;
  templates: any[];
  selectedTemplates: string[];
  mappingOpen: boolean;
  unsavedConfirmOpen: boolean;
  isCopyMode: boolean;
  pageDisabled: boolean;
  onFieldNameChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onConfigChange: (val: Record<string, any>) => void;
  onBack: () => void;
  onSave: () => void;
  onCancel: () => void;
  onFieldTypeLabelChange: (label: string) => void;
  onOpenMapping: () => void;
  onCloseMapping: () => void;
  onSaveMapping: (templateIds: string[]) => void;
  onConfirmLeave: () => void;
  onCancelLeave: () => void;
  disableSave: boolean;
};

export interface CreateCustomFieldPayload {
    customFieldName: string;
    customFieldType: string;
    config: Record<string, any>;
    templateIds: string[];
    description: string;
    employeeNumber: string | null;
}