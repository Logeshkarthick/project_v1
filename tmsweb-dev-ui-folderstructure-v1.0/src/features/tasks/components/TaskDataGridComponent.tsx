"use client";

import Filter from "@/shared/components/DataGrid/advance_filter/Filter";
import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import {
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridSortModel,
} from "@mui/x-data-grid";

interface Props {
  columns: any[];
  data: any;
  error: any;
  empty: boolean;
  isLoading: boolean;
  isFetching: boolean;

  filterType: string;

  paginationModel: GridPaginationModel;
  sortModel: GridSortModel;
  filterModel: GridFilterModel;
  rowSelectionModel: GridRowSelectionModel;

  onPaginationChange: (m: GridPaginationModel) => void;
  onSortChange: (m: GridSortModel) => void;
  onFilterChange: (m: GridFilterModel) => void;
  onCheckboxSelection: (m: GridRowSelectionModel) => void;
  context: { role: string[] };
}

export default function TaskDataGridComponent({
  columns,
  data,
  error,
  empty,
  isLoading,
  isFetching,
  filterType,
  paginationModel,
  sortModel,
  filterModel,
  rowSelectionModel,
  onPaginationChange,
  onSortChange,
  onFilterChange,
  onCheckboxSelection,
  context,
}: Props) {
  return (
    <div className="relative">
      <div style={{ marginBottom: 10 }}>
        <Filter
          filterCategories={(columns ?? []).filter(
            (c) =>
              c?.headerName && !["Actions"].includes(c.headerName as string)
          )}
          initialSelectedCategory="taskName"
          entity="task-service"
          context={context}
        />
      </div>

      {/* {error && <p className="text-red-500">Error loading Tasks</p>} */}


      {empty ? (
        <div className="flex h-[424px] items-center justify-center rounded-lg border border-slate-200 bg-white">
          <p className="text-slate-400 text-sm">
            Looks like a clean slate. Let’s get things rolling!
          </p>
        </div>
      ) : (
        <ServerDataGrid
          pageSizeOptions={[7, 15, 50, 100]}
          columns={columns}
          rows={data?.data ?? []}
          rowCount={data?.totalCount ?? 0}
          loading={isLoading || isFetching}
          paginationModel={paginationModel}
          onPaginationChange={onPaginationChange}
          sortModel={sortModel}
          onSortChange={onSortChange}
          filterModel={filterModel}
          onFilterChange={onFilterChange}
          height={480}
          width="100%"
          mode={filterType}
          checkBoxSelection
          rowSelectionModel={rowSelectionModel}
          onCheckboxSelection={onCheckboxSelection}
        />
      )}
    </div>
  );
}
