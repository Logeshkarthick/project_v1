"use client";

import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { ProjectDataGridComponentProps } from "../types/projectDataGrid.types";

export default function ProjectDataGridComponent({
  columns,
  rows,
  total,
  loading,
  error,
  paginationModel,
  onPaginationChange,
  sortModel,
  onSortChange,
  filterModel,
  onFilterChange,
  gridHeight,
  rowHeight,
  filterType,
}: ProjectDataGridComponentProps) {
  return (
    <div>

      <ServerDataGrid
        columns={columns}
        rows={rows}
        rowCount={total}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationChange={onPaginationChange}
        sortModel={sortModel}
        onSortChange={onSortChange}
        filterModel={filterModel}
        onFilterChange={onFilterChange}
        height={gridHeight}
        width="100%"
        mode={filterType}
        pageSizeOptions={[100, 200, 500]}
        rowHeight={rowHeight}
        columnHeaderHeight={45}
      />
    </div>
  );
}