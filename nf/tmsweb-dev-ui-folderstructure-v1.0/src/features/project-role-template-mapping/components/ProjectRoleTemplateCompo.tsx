// "use client";
// import { Box, Button, Typography, LinearProgress, Fade } from "@mui/material";
// import ServerDataGrid from "../../../shared/components/DataGrid/datagrid/ServerDataGrid";
// import { ProjectRoleTemplateProps } from "../types/ProjectRoleTemplateTypes";
// export default function ProjectRoleTemplateComponent({
//     rows,
//     columns,
//     total,
//     loading,
//     permissionLoading,
//     paginationModel,
//     setPaginationModel,
//     sortModel,
//     setSortModel,
//     filterModel,
//     setFilterModel,
//     selectedRowIds,
//     setSelectedRowIds,
//     permissions,
//     error,
// }: ProjectRoleTemplateProps) {

//     console.log("Permission:",permissions)
//     return (
//         <div>
//             <Fade in={permissionLoading || loading} unmountOnExit>
//                 <LinearProgress />
//             </Fade>
//             <Box sx={{ mb: 2 }}>
//                 <Typography variant="h6">
//                     Project Role Template Mapping Configuration
//                 </Typography>
//             </Box>
//             {error && <p>Error loading data</p>}
//             {/* {!permissionLoading && !permissions?.canView ? (
//                 <Typography>No access to view this data</Typography>
//             ) : (
//                 <ServerDataGrid
//                 pageSizeOptions={[5,10,20]}
//                     columns={columns}
//                     rows={rows}
//                     rowCount={total}
//                     loading={loading || permissionLoading}
//                     paginationModel={paginationModel}
//                     onPaginationChange={setPaginationModel}
//                     sortModel={sortModel}
//                     onSortChange={setSortModel}
//                     filterModel={filterModel}
//                     onFilterChange={setFilterModel}
//                     checkBoxSelection
//                     rowSelectionModel={selectedRowIds?? []}
//                     onCheckboxSelection={setSelectedRowIds}
//                 />
//             )} */}
//             {permissionLoading ? null : !permissions?.canView ? (
//                 <Typography>No access to view this data</Typography>
//             ) : (
//                 <ServerDataGrid
//                     pageSizeOptions={[5, 10, 20]}
//                     columns={columns}
//                     rows={rows}
//                     rowCount={total}
//                     loading={loading}
//                     paginationModel={paginationModel}
//                     onPaginationChange={setPaginationModel}
//                     sortModel={sortModel}
//                     onSortChange={setSortModel}
//                     filterModel={filterModel}
//                     onFilterChange={setFilterModel}
//                     checkBoxSelection
//                     rowSelectionModel={selectedRowIds ?? []}
//                     onCheckboxSelection={setSelectedRowIds}
//                 />
//             )}
//         </div>
//     );
// }


"use client";

import { Box, Button, Typography, LinearProgress, Fade } from "@mui/material";

import { GridRowSelectionModel } from "@mui/x-data-grid";  // ✅ ADD THIS

import ServerDataGrid from "../../../shared/components/DataGrid/datagrid/ServerDataGrid";

import { ProjectRoleTemplateProps } from "../types/ProjectRoleTemplateTypes";

export default function ProjectRoleTemplateComponent({

    rows,

    columns,

    total,

    loading,

    permissionLoading,

    paginationModel,

    setPaginationModel,

    sortModel,

    setSortModel,

    filterModel,

    setFilterModel,

    selectedRowIds,

    setSelectedRowIds,

    permissions,

    error,

}: ProjectRoleTemplateProps) {

    // ✅ ADD THIS - convert to Set for MUI DataGrid v7

    // ✅ Correct format for MUI DataGrid v8

    const safeSelectionModel: GridRowSelectionModel = {

        type: "include",

        ids: new Set(Array.isArray(selectedRowIds)

            ? selectedRowIds

            : selectedRowIds?.ids ?? []

        ),

    };


    return (
        <div>
            <Fade in={permissionLoading || loading} unmountOnExit>
                <LinearProgress />
            </Fade>
            <Box sx={{ mb: 2 }}>
                <Typography variant="h6">

                    Project Role Template Mapping Configuration
                </Typography>
            </Box>

            {error && <p>Error loading data</p>}

            {/* ✅ UPDATED CONDITION */}

            {permissionLoading ? null : !permissions?.canView ? (
                <Typography>No access to view this data</Typography>

            ) : (
                <ServerDataGrid

                    pageSizeOptions={[5, 10, 20]}

                    columns={columns}

                    rows={rows}

                    rowCount={total}

                    loading={loading}

                    paginationModel={paginationModel}

                    onPaginationChange={setPaginationModel}

                    sortModel={sortModel}

                    onSortChange={setSortModel}

                    filterModel={filterModel}

                    onFilterChange={setFilterModel}

                    checkBoxSelection

                    rowSelectionModel={safeSelectionModel}  // ✅ USE THIS

                    onCheckboxSelection={setSelectedRowIds}

                />

            )}
        </div>

    );

}
