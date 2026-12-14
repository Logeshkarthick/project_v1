import {
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
} from "@mui/x-data-grid";

export interface CustomFieldDatagridProps {
  rows: any[];
  columns: any[];
  rowCount: number;
  loading: boolean;

  paginationModel: GridPaginationModel;
  sortModel: GridSortModel;
  filterModel: GridFilterModel;

  onPaginationChange: (m: GridPaginationModel) => void;
  onSortChange: (m: GridSortModel) => void;
  onFilterChange: (m: GridFilterModel) => void;

  onProcessRowUpdate: (newRow: any, oldRow: any) => Promise<any>;
  onContextMenu: (e: React.MouseEvent) => void;

  confirmOpen: boolean;
  confirmTitle: string;
  confirmMessage: string;
  confirmLabel: string;
  confirmVariant: "primary" | "danger";
  onConfirmToggle: () => void;
  onCancelToggle: () => void;

  renameDialogOpen: boolean;
  renameInitialValue?: string;
  onRenameCancel: () => void;
  onRenameSave: (name: string) => void;

  filterType: string;
  context: { role: string[] };
}