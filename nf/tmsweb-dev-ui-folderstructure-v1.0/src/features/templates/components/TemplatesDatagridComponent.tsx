"use client";

import React from "react";
import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { TemplatesDatagridProps } from "../types/templatesDatagrid.types";

export default function TemplatesDatagridContainer({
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

  filterType,
  columns,

  onContextMenu,
  processRowUpdate,

  confirmDialog,
  renameDialog,
}: TemplatesDatagridProps) {
  const pageSizeOption = [10, 20];

  return (
    <div>
      {error && <p style={{ color: "red" }}>Error loading Templates</p>}

      <ServerDataGrid
        columns={columns}
        pageSizeOptions={pageSizeOption}
        rows={data?.rows ?? []}
        rowCount={data?.total ?? 0}
        loading={isLoading || isFetching}
        paginationModel={paginationModel}
        onPaginationChange={setPaginationModel}
        sortModel={sortModel}
        onSortChange={setSortModel}
        filterModel={filterModel}
        onFilterChange={setFilterModel}
        height={424}
        width="100%"
        mode={filterType}
        processRowUpdate={processRowUpdate}
        experimentalFeatures={{ newEditingApi: true }}
        slotProps={{
          cell: {
            onContextMenu,
          },
        }}
      />

      {/* dialogs injected from container */}
      {confirmDialog}
      {renameDialog}
    </div>
  );
}
