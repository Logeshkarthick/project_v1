import { GridColDef } from "@mui/x-data-grid";

export type GridConfig = {
  columns: GridColDef[];
  context: Record<string, any>;
};

export interface ViewAllCustomFieldsProps {
  loading: boolean;
  count: number;
  canCreate: boolean;
  canEdit: boolean;
  canToggle: boolean;
  canViewAudit: boolean;
  
  gridConfig: GridConfig | null;
  filterCategories: GridColDef[];

  onBack: () => void;
  onConfigReady: (cfg: GridConfig) => void;

}
