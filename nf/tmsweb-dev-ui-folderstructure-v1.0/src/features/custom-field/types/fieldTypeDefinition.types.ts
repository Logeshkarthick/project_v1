import { GridFetchResponse } from "@/shared/services/DataGrid/static/gridTypes";
import {
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
} from "@mui/x-data-grid";

export interface FieldTypeDefinitionProps {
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

  filterType: string;
  data: GridFetchResponse;

}

export interface configField {
    key: string;
    label: string;
    uiType: string;
    required: boolean;
    options?: string[];
    dependsOn?: string;
}

export interface FieldType {
    id: string;
    label: string;
    configSchema: configField[];
}
