import { MultiSelectOption } from "@/shared/components/Inputs/MultiSelectInput";
import { FieldType } from "./fieldTypeDefinition.types";

export interface EditCustomFieldComponentProps {
  fieldName: string;
  description: string;
  selectedTypeId: string;
  selectedFieldType: FieldType | null;
  fieldTypes: FieldType[];
  config: Record<string, any>;
  loading: boolean;
  mappingOpen: boolean;
  templateOptions: MultiSelectOption[];
  mappedTemplateIds: string[];

  onBack: () => void;
  onSave: () => void;
  onCancel: () => void;
  onFieldNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onConfigChange: (config: Record<string, any>) => void;
  onOpenMapping: () => void;
  onCloseMapping: () => void;
  onSaveMapping: (ids: string[]) => void;
}

export interface EditCustomFieldPayload {
    customFieldName: string;
    customFieldType: string;
    config: Record<string, any>;
    description: string;
    templateIds: string[];
    employeeNumber: string | null;
}
