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

// interface ProjectRoleTemplatePageProps {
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
//     context: { role: string[] };
// }

// export default function ProjectRoleDatagrid({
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
//     context,
// }: ProjectRoleTemplatePageProps) {
//     const pageSizeOption: number[] = [10, 20];

//     return (
//         <div>
//             <div style={{ marginBottom: 10 }}>
//                 <Filter
//                     filterCategories={userColumns.filter(
//                         (c) =>
//                             !["ID", "Status", "Actions", "Age"].includes(
//                                 c.headerName as string,
//                             ),
//                     )}
//                     initialSelectedCategory="userName"
//                     entity="user-service"
//                     context={context}
//                 />
//             </div>

//             {error && <p style={{ color: "red" }}>Error loading users</p>}

//             <ServerDataGrid
//                 pageSizeOptions={pageSizeOption}
//                 columns={userColumns}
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
