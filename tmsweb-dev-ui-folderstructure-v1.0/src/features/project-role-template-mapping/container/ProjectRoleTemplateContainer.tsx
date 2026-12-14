// "use client";
// import { useMemo } from "react";
// import { projectroleColumns } from "../utils/ProjectRoleColumn";
// import { useProjectRoleTemplate } from "../hooks/ProjectRoleTemplateHooks";
// import ProjectRoleTemplateComponent from "../components/ProjectRoleTemplateCompo";
// export default function ProjectRoleTemplateContainer() {
//     const hook = useProjectRoleTemplate();
//     const columns = useMemo(
//         () => projectroleColumns(hook.handleCopy, hook.permissionsList),
//         [hook.handleCopy, hook.permissionsList]
//     );
//     return (
//         <ProjectRoleTemplateComponent
//             {...hook}
            
//             columns={columns}
//             loading={hook.isLoading || hook.isFetching}
           
//         />
//     );
// }


// "use client";

// import React, { useMemo } from "react";
// import {
//     GridFilterModel,
//     GridRowSelectionModel,
//     GridSortModel,
// } from "@mui/x-data-grid";
// import { GridPaginationModel } from "@mui/x-data-grid";
// import { useSelector } from "react-redux";
// import type { RootState } from "@/redux/store";
// import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
// import DatagridProjectRole from "../components/DatagridProjectRole";
// import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
// import { SortModel } from "@/shared/services/DataGrid/static/gridTypes";
// import { convertGridSortToCustom } from "@/shared/services/DataGrid/static/map_datagrid_sort";
// import { useProjectRoleTemplate } from "../hooks/CreateProjectRolehooks";

// export default function ProjectRoleTemplateDatagridContainer() {
    
//     const [paginationModel, setPaginationModel] =
//         React.useState<GridPaginationModel>({ page: 0, pageSize: 10 });
//     const [sortModel, setSortModel] = React.useState<GridSortModel>([]);
//     const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
//         items: [],
//     });
//     const [rowSelectionModel, setRowSelectionModel] =
//         React.useState<GridRowSelectionModel>({
//             type: "include",
//             ids: new Set(),
//         });

//     const filterType = useSelector(
//         (state: RootState) => state.datagrid.filterType,
//     );
//     const advanceFilterData = useSelector(
//         (state: RootState) => state.datagrid.map,
//     );

//     const context = {  role:[]};
//     const entity = "projectRoleTemplateMapping";
//     const request = {  };
//     const role = "projectrole-service-R1";

//     const page = paginationModel.page+1;
//     const size = paginationModel.pageSize;
//     const customSort: SortModel[] = useMemo(
//         () => convertGridSortToCustom(sortModel),
//         [sortModel],
//     );
//     const filter = useMemo(
//         () => mapDataGridFilter(filterModel.items),
//         [filterModel.items],
//     );
//     const mode = useMemo(
//         () => (filterType === "advance" ? "advance" : "normal"),
//         [filterType],
//     );

//     const { data, isLoading, isFetching, error } = useGridClient({
//         service: entity,
//         request,
//         role,
//         context,
//         page,
//         size,
//         sort: customSort,
//         mode,
//         filter: mode === "normal" ? filter : undefined,
//         advanceFilter: mode === "advance" ? advanceFilterData : undefined,
//     });

//     const handleCheckboxSelection = (selection: GridRowSelectionModel) => {
//         setRowSelectionModel(selection);
//     };

//     return (
//         <DatagridProjectRole
//             data={data ?? { data: [], totalCount: 0 }}
//             isLoading={isLoading}
//             isFetching={isFetching}
//             error={error}
//             paginationModel={paginationModel}
//             setPaginationModel={setPaginationModel}
//             sortModel={sortModel}
//             setSortModel={setSortModel}
//             filterModel={filterModel}
//             setFilterModel={setFilterModel}
//             rowSelectionModel={rowSelectionModel}
//             handleCheckboxSelection={handleCheckboxSelection}
//             filterType={filterType}
//             context={context}
//         />
//     );
// }






// "use client";

// import React from "react";

// import { useSelector } from "react-redux";

// import type { RootState } from "@/redux/store";

// import DatagridProjectRole from "../components/DatagridProjectRole";

// import { useProjectRoleTemplateDatagrid } from "../hooks/ProjectRoleTemplateHooks"; 

// export default function ProjectRoleTemplateDatagridContainer() {

//     console.log("container")

//     const {

//         rows,

//         total,

//         error,

//         isLoading,

//         isFetching,

//         paginationModel,

//         setPaginationModel,

//         sortModel,

//         setSortModel,

//         filterModel,

//         setFilterModel,

//         selectedRowIds,

//         setSelectedRowIds,

//         permissionsList,

//         handleCopy,

//     } = useProjectRoleTemplateDatagrid();

//     const filterType = useSelector(

//         (state: RootState) => state.datagrid.filterType,

//     );

//     return (
//         <DatagridProjectRole

//             data={{ data: rows, totalCount: total }}

//             isLoading={isLoading}

//             isFetching={isFetching}

//             error={error}

//             paginationModel={paginationModel}

//             setPaginationModel={setPaginationModel}

//             sortModel={sortModel}

//             setSortModel={setSortModel}

//             filterModel={filterModel}

//             setFilterModel={setFilterModel}

//             rowSelectionModel={selectedRowIds}

//             handleCheckboxSelection={setSelectedRowIds}

//             filterType={filterType}

//             permissions={permissionsList}

//             onCopy={handleCopy}

//         />

//     );

// }






"use client";
import React from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import DatagridProjectRole from "../components/DatagridProjectRole";
import { useProjectRoleTemplateDatagrid } from "../hooks/ProjectRoleTemplateHooks";  
export default function ProjectRoleTemplateDatagridContainer() {
    console.log("🔥 Container mounted");
    const {
        rows,
        total,
        error,
        isLoading,
        isFetching,
        paginationModel,
        setPaginationModel,
        sortModel,
        setSortModel,
        filterModel,
        setFilterModel,
        selectedRowIds,
        setSelectedRowIds,
        permissionsList,
        permissionLoading,
        canCreate,
        canBulkAdd,
        canViewAuditLogs,
        canView,
        bulkAddOpen,
        setBulkAddOpen,
        copyModalOpen,
        selectedRow,
        handleCopy,
        handleCloseCopy,
        handleBulkClose,
    } = useProjectRoleTemplateDatagrid();
    const filterType = useSelector(
        (state: RootState) => state.datagrid.filterType,
    );
    return (
        <DatagridProjectRole
            data={{ data: rows, totalCount: total }}
            isLoading={isLoading}
            isFetching={isFetching}
            error={error}
            paginationModel={paginationModel}
            setPaginationModel={setPaginationModel}
            sortModel={sortModel}
            setSortModel={setSortModel}
            filterModel={filterModel}
            setFilterModel={setFilterModel}
            rowSelectionModel={selectedRowIds}
            handleCheckboxSelection={setSelectedRowIds}
            filterType={filterType}
            permissions={permissionsList}
            onCopy={handleCopy}
            permissionLoading={permissionLoading}
            canCreate={canCreate}
            canBulkAdd={canBulkAdd}
            canViewAuditLogs={canViewAuditLogs}
            canView={canView}
            bulkAddOpen={bulkAddOpen}
            setBulkAddOpen={setBulkAddOpen}
            handleBulkClose={handleBulkClose}
            copyModalOpen={copyModalOpen}
            selectedRow={selectedRow}
            handleCloseCopy={handleCloseCopy}
            rows={rows}
        />
    );
}
