import { FieldType } from "./fieldTypeDefinition.types";

export interface ViewCustomFieldComponentProps {
  fieldName: string;
  description: string;
  selectedTypeId: string;
  selectedFieldType: FieldType | null;
  config: Record<string, any>;
  mappedTemplateIds: string[];
  createdAtFormatted: string;
  modifiedAtFormatted: string;
  isNew: boolean;
  sidebarOpen: boolean;
  mappedTemplateNames: string[];
  isLoading: boolean;
  loadingText: string;

  onBack: () => void;
  onOpenSidebar: () => void;
  onCloseSidebar: () => void;
}