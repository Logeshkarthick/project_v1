import {
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
} from "@mui/x-data-grid";

export interface ProjectDataGridComponentProps {
  columns: any[];
  rows: any[];
  total: number;
  canViewStatus: boolean;

  loading: boolean;
  error?: unknown;

  paginationModel: GridPaginationModel;
  onPaginationChange: (model: GridPaginationModel) => void;

  sortModel: GridSortModel;
  onSortChange: (model: GridSortModel) => void;

  filterModel: GridFilterModel;
  onFilterChange: (model: GridFilterModel) => void;

  gridHeight: number;
  rowHeight: number;

  filterType: "normal" | "advance";
}