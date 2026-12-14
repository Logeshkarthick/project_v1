"use client";

import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { FieldTypeColumns } from "../utils/FieldTypeColumns";
import { FieldTypeDefinitionProps } from "../types/fieldTypeDefinition.types";

const FieldTypeDefinitionComponent = ({
  rows,
  rowCount,
  loading,
  paginationModel,
  sortModel,
  filterModel,
  onPaginationChange,
  onSortChange,
  onFilterChange,
  filterType,
}: FieldTypeDefinitionProps) => {
  
  return (
    <div className="relative">
      <ServerDataGrid
        rows={rows ?? []}
        columns={FieldTypeColumns}
        rowCount={rowCount ?? 0}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationChange={onPaginationChange}
        sortModel={sortModel}
        onSortChange={onSortChange}
        filterModel={filterModel}
        onFilterChange={onFilterChange}
        height={527}
        width="100%"
        mode={filterType as "normal" | "advance"}
        sx={{ "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 600 } }}
        pageSizeOptions={[8, 15, 20, 50]}
        rowHeight={48}
      />
    </div>
  );
};

export default FieldTypeDefinitionComponent;
