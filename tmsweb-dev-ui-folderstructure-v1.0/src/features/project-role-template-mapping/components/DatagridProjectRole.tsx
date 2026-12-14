// "use client";

// import React from "react";
// import {
//     GridFilterModel,
//     GridPaginationModel,
//     GridRowSelectionModel,
//     GridSortModel,
// } from "@mui/x-data-grid";
// import { UseQueryResult } from "@tanstack/react-query";
// import Filter from "@/shared/components/DataGrid/advance_filter/Filter";
// import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
// import { ProjectRoleRow, projectroleColumns } from "../utils/ProjectRoleColumn"; 
// import { GridFetchResponse } from "@/shared/services/DataGrid/static/gridTypes";
// import { showToast } from "@/utils/Toast/toast";
// import { permission } from "process";

// interface ProjectRolePageProps {
//     data: GridFetchResponse;
//     isLoading: boolean;
//     isFetching: boolean;
//     error: UseQueryResult["error"];
//     paginationModel: GridPaginationModel;
//     setPaginationModel: (model: GridPaginationModel) => void;
//     sortModel: GridSortModel;
//     setSortModel: (model: GridSortModel) => void;
//     filterModel: GridFilterModel;
//     setFilterModel: (model: GridFilterModel) => void;
//     rowSelectionModel: GridRowSelectionModel;
//     handleCheckboxSelection: (selection: GridRowSelectionModel) => void;
//     filterType: string;
//     onCopy: (row: ProjectRoleRow) => void;
//     permissions: string[];
    
// }




// export default function DatagridProjectRole({
    
//     data,
//     isLoading,
//     isFetching,
//     error,
//     paginationModel,
//     setPaginationModel,
//     sortModel,
//     setSortModel,
//     filterModel,
//     setFilterModel,
//     rowSelectionModel,
//     handleCheckboxSelection,
//     filterType,
//     permissions,    // ✅ make sure this is destructured
//     onCopy,
// }: ProjectRolePageProps) {
//     const pageSizeOption: number[] = [10, 20];

//     return (
//         <div>
//             <div style={{ marginBottom: 10 }}>
//                 {/* <Filter
//                     filterCategories={projectroleColumns.filter(
//                         (c) =>
//                             !["ID", "Status", "Actions", "Age"].includes(
//                                 c.headerName as string,
//                             ),
//                     )}
//                     initialSelectedCategory="userName"
//                     entity="user-service"
//                     context={context}
//                 /> */}
//             </div>

//             {error && <p style={{ color: "red" }}>Error loading users</p>}

//             <ServerDataGrid
//                 pageSizeOptions={pageSizeOption}
//                 columns={projectroleColumns(onCopy, permissions)}
//                 rows={data?.data ?? []}
//                 rowCount={data?.totalCount ?? 0}
//                 loading={isLoading || isFetching}
//                 paginationModel={paginationModel}
//                 onPaginationChange={setPaginationModel}
//                 sortModel={sortModel}
//                 onSortChange={setSortModel}
//                 filterModel={filterModel}
//                 onFilterChange={setFilterModel}
//                 height={550}
//                 width="100%"
//                 mode={filterType as "normal" | "advance"}
//                 checkBoxSelection={true}
//                 rowSelectionModel={rowSelectionModel}
//                 onCheckboxSelection={handleCheckboxSelection}
//             />
//         </div>
//     );
// }





import React, { useMemo } from "react";
import {
    GridFilterModel,
    GridPaginationModel,
    GridRowSelectionModel,
    GridSortModel,
} from "@mui/x-data-grid";
import { UseQueryResult } from "@tanstack/react-query";
import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { ProjectRoleRow, projectroleColumns } from "../utils/ProjectRoleColumn";
import { GridFetchResponse } from "@/shared/services/DataGrid/static/gridTypes";
import { Box, Button, Typography, LinearProgress, Fade } from "@mui/material";
import CopyTemplateProjectRole from "../container/CopyProjectRoleContainer"; 
import { BulkAddModal } from "../container/BulkAddContainer"; 
import AuditLog from "../container/AuditContainer";
import { useRouter } from "next/navigation";
interface ProjectRolePageProps {
    data: GridFetchResponse;
    isLoading: boolean;
    isFetching: boolean;
    error: UseQueryResult["error"];
    paginationModel: GridPaginationModel;
    setPaginationModel: (model: GridPaginationModel) => void;
    sortModel: GridSortModel;
    setSortModel: (model: GridSortModel) => void;
    filterModel: GridFilterModel;
    setFilterModel: (model: GridFilterModel) => void;
    rowSelectionModel: GridRowSelectionModel;
    handleCheckboxSelection: (selection: GridRowSelectionModel) => void;
    filterType: string;
    onCopy: (row: ProjectRoleRow) => void;
    permissions: string[];
    permissionLoading: boolean;
    canCreate: boolean;
    canBulkAdd: boolean;
    canViewAuditLogs: boolean;
    canView: boolean;
    bulkAddOpen: boolean;
    setBulkAddOpen: (open: boolean) => void;
    handleBulkClose: () => void;
    copyModalOpen: boolean;
    selectedRow: ProjectRoleRow | null;
    handleCloseCopy: () => void;
    rows: ProjectRoleRow[];
}
export default function DatagridProjectRole({
    data,
    isLoading,
    isFetching,
    error,
    paginationModel,
    setPaginationModel,
    sortModel,
    setSortModel,
    filterModel,
    setFilterModel,
    rowSelectionModel,
    handleCheckboxSelection,
    filterType,
    permissions,
    onCopy,
    permissionLoading,
    canCreate,
    canBulkAdd,
    canViewAuditLogs,
    canView,
    bulkAddOpen,
    setBulkAddOpen,
    handleBulkClose,
    copyModalOpen,
    selectedRow,
    handleCloseCopy,
    rows,
}: ProjectRolePageProps) {
    const router = useRouter();
    const pageSizeOption: number[] = [10, 20];
    const columns = useMemo(
        () => projectroleColumns(onCopy, permissions),
        [onCopy, permissions]
    );
    return (
        <div>
            {/* ── Progress bar ── */}
            <Fade in={permissionLoading || isFetching} unmountOnExit>
                <LinearProgress
                    sx={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 9999,
                        height: 3,
                        "& .MuiLinearProgress-bar": {
                            background: "linear-gradient(to right, #2d71a2, #9193de)",
                        },
                        backgroundColor: "transparent",
                    }}
                />
            </Fade>
            {/* ── Header ── */}
            <Box sx={{ mb: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ color: "black" }}>
                        Project Role Template Mapping Configuration
                    </Typography>
                    <Typography variant="caption" sx={{ color: "black" }}>
                        Manage role-wise template mappings for the project
                    </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 2 }}>
                    {canCreate && (
                        <Button
                            variant="contained"
                            sx={{
                                background: "linear-gradient(to right, #2d71a2, #9193de)",
                                color: "#fff",
                                borderRadius: "999px",
                                padding: "10px 28px",
                                fontWeight: 600,
                                textTransform: "none",
                            }}
                            onClick={() => router.push("/projectRoleTemplateMapping")}
                        >
                            CREATE
                        </Button>
                    )}
                    {canBulkAdd && (
                        <Button
                            variant="contained"
                            sx={{
                                background: "linear-gradient(to right, #2d71a2, #9193de)",
                                color: "#fff",
                                borderRadius: "999px",
                                padding: "10px 28px",
                                fontWeight: 600,
                                textTransform: "none",
                            }}
                            onClick={() => setBulkAddOpen(true)}
                        >
                            BULK ADD
                        </Button>
                    )}
                </Box>
            </Box>
            {/* ── Modals ── */}
            <BulkAddModal
                open={bulkAddOpen}
                onClose={handleBulkClose}
                existingTemplates={rows}
                selectedProjectRoleIds={rowSelectionModel}
                onSave={handleBulkClose}
            />
            {copyModalOpen && selectedRow && (
                <CopyTemplateProjectRole
                    open={copyModalOpen}
                    onClose={handleCloseCopy}
                    sourceRow={selectedRow}
                    existingRows={rows}
                    onSuccess={() => { }}
                />
            )}
            {error && <p style={{ color: "red" }}>Error loading data</p>}
            {/* ── Grid ── */}
            <Box
                sx={{
                    height: 424,
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid #e0e0e0",
                    borderRadius: 2,
                    backgroundColor: "#fff",
                    overflow: "hidden",
                    position: "relative",
                }}
            >
                {!permissionLoading && !canView ? (
                    <Typography variant="h6" color="text.secondary">
                        No access to view this data
                    </Typography>
                ) : (
                    
                    <ServerDataGrid
                        pageSizeOptions={pageSizeOption}
                        columns={columns}
                        rows={data?.data ?? []}
                        rowCount={data?.totalCount ?? 0}
                        loading={isLoading || isFetching || permissionLoading}
                        paginationModel={paginationModel}
                        onPaginationChange={setPaginationModel}
                        sortModel={sortModel}
                        onSortChange={setSortModel}
                        filterModel={filterModel}
                        onFilterChange={setFilterModel}
                        height={424}
                        width="100%"
                        mode={filterType as "normal" | "advance"}
                        checkBoxSelection={true}
                        rowSelectionModel={rowSelectionModel}
                        onCheckboxSelection={handleCheckboxSelection}
                    />
                )}
            </Box>
            {canViewAuditLogs && <AuditLog />}
        </div>
    );
}