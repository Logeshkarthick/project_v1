// templates/types/templatesDatagrid.types.ts

import {
    GridFilterModel,
    GridPaginationModel,
    GridSortModel,
  } from "@mui/x-data-grid";
  
  export interface TemplatesDatagridProps {
    data: {
      rows: any[];
      total: number;
    };
    isLoading: boolean;
    isFetching: boolean;
    error: any;
  
    paginationModel: GridPaginationModel;
    setPaginationModel: (model: GridPaginationModel) => void;
  
    sortModel: GridSortModel;
    setSortModel: (model: GridSortModel) => void;
  
    filterModel: GridFilterModel;
    setFilterModel: (model: GridFilterModel) => void;
  
    filterType: "normal" | "advance";
  
    columns: any[];
  
    onContextMenu: (event: React.MouseEvent) => void;
    processRowUpdate: (newRow: any, oldRow: any) => Promise<any>;
  
    confirmDialog: React.ReactNode;
    renameDialog: React.ReactNode;
  }
  