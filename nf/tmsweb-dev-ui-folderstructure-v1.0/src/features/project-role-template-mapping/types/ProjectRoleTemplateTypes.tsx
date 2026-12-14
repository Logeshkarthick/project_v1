import {
    GridPaginationModel,
    GridSortModel,
    GridFilterModel,
    GridRowSelectionModel,
} from "@mui/x-data-grid";
export interface ProjectRoleTemplateState {
    paginationModel: GridPaginationModel;
    sortModel: GridSortModel;
    filterModel: GridFilterModel;
    selectedRowIds: GridRowSelectionModel;
    bulkAddOpen: boolean;
    copyModalOpen: boolean;
    permissionLoading: boolean;
}




export interface PermissionFlags {
    canCreate: boolean;
    canBulkAdd: boolean;
    canViewAuditLogs: boolean;
    canView: boolean;
}
export interface ProjectRoleTemplateProps {
    rows: any[];
    columns: any[];
    total: number;
    loading: boolean;
    permissionLoading: boolean;
    paginationModel: GridPaginationModel;
    sortModel: GridSortModel;
    filterModel: GridFilterModel;
    setPaginationModel: (model: GridPaginationModel) => void;
    setSortModel: (model: GridSortModel) => void;
    setFilterModel: (model: GridFilterModel) => void;
    selectedRowIds: GridRowSelectionModel;
    setSelectedRowIds: (model: GridRowSelectionModel) => void;
    bulkAddOpen: boolean;
    setBulkAddOpen: (open: boolean) => void;
    copyModalOpen: boolean;
    handleCloseCopy: () => void;
    handleCopy: (row: any) => void;
    permissions?: PermissionFlags;
    error: any;
}
