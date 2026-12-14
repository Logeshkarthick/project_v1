
"use client";

import React, { useMemo, useState } from "react";
import {
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridSortModel,
} from "@mui/x-data-grid";
import { useSelector } from "react-redux";

import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { RootState } from "@/redux/store";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { ViewWorkforceSystemColumn } from "../components/ViewWorkforceSystemColumns";

interface Props {
  systemRoleId: string | null;
  onCountChange?: (count: number) => void;
}

const ViewWorkforceSystemDataGrid = ({
  systemRoleId,
}: {systemRoleId:string}) => {

  /** ---------------- GRID STATE ---------------- */
  const [paginationModel, setPaginationModel] =
    useState<GridPaginationModel>({ page: 0, pageSize: 10 });

  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({
    items: [],
  });

  const [rowSelectionModel, setRowSelectionModel] =
    useState<GridRowSelectionModel>({
      type: "include",
      ids: new Set(),
    });

  const pageSizeOption = [10, 20];

  /** ---------------- REDUX ---------------- */
  const filterType = useSelector(
    (state: RootState) => state.datagrid.filterType
  );
  const advanceFilterData = useSelector(
    (state: RootState) => state.datagrid.map
  );

  /** ---------------- DERIVED ---------------- */
  const context = { role: [systemRoleId] };

  const filter = useMemo(
    () => mapDataGridFilter(filterModel.items),
    [filterModel.items]
  );

  const mode = useMemo(
    () => (filterType === "advance" ? "advance" : "normal"),
    [filterType]
  );

  /** ---------------- API ---------------- */
  const { data, isLoading, isFetching, error } = useGridClient({
    service: "employee-project-service",
    request: { systemRoleId },
    role: systemRoleId ?? "",
    context,
    page: paginationModel.page,
    size: paginationModel.pageSize,
    sort: sortModel,
    mode,
    filter: mode === "normal" ? filter : undefined,
    advanceFilter:
      mode === "advance" ? advanceFilterData : undefined,
  });

  return (
    <div>
      {error && <p style={{ color: "red" }}>Error loading users</p>}

      <ServerDataGrid
        pageSizeOptions={pageSizeOption}
        columns={ViewWorkforceSystemColumn}
        rows={data?.data ?? []}
        rowCount={data?.totalCount ?? 0}
        loading={isLoading || isFetching}
        paginationModel={paginationModel}
        onPaginationChange={setPaginationModel}
        sortModel={sortModel}
        onSortChange={setSortModel}
        filterModel={filterModel}
        onFilterChange={setFilterModel}
        height={550}
        width="100%"
        mode={filterType}
        disableRowSelectionOnClick
        
      />
    </div>
  );
};

export default ViewWorkforceSystemDataGrid;