"use client";

import React, { memo } from "react";
import {
  DataGrid,
  GridColDef,
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridSlotsComponentsProps,
  GridSortModel,
  useGridApiRef,
} from "@mui/x-data-grid";
import { Box } from "@mui/material";
import "@mui/x-data-grid/themeAugmentation";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { ChevronsUpDown } from "lucide-react";

type ServerDataGridProps<T> = {
  columns: GridColDef[];
  rows: T[];
  rowCount: number;
  loading?: boolean;
  paginationModel: GridPaginationModel;
  onPaginationChange: (model: GridPaginationModel) => void;
  sortModel: GridSortModel;
  onSortChange: (model: GridSortModel) => void;
  filterModel: GridFilterModel;
  onFilterChange: (model: GridFilterModel) => void;
  pageSizeOptions?: number[];
  gridApiRef?: ReturnType<typeof useGridApiRef>;
  height?: number | string;
  width?: number | string;
  mode?: "normal" | "advance";
  checkBoxSelection?: boolean;
  processRowUpdate?: (newRow: T, oldRow: T) => Promise<T> | T;
  slotProps?: Partial<GridSlotsComponentsProps>;
  rowSelectionModel?: GridRowSelectionModel;
  onCheckboxSelection: (selection: GridRowSelectionModel) => void;
};

const InfoThemes = createTheme({
  components: {
    MuiDataGrid: {
      styleOverrides: {
        root: {
          "&& .MuiDataGrid-columnHeaders": {
            backgroundColor: "#ebedf5",
          },

          "&& .MuiDataGrid-columnHeader": {
            backgroundColor: "#ebedf5",
          },

          "&& .MuiDataGrid-scrollbarFiller": {
            backgroundColor: "#ebedf5",
          },

          "& .MuiDataGrid-columnHeader:not(.MuiDataGrid-columnHeader--sorted) .MuiDataGrid-sortButton":
            {
              opacity: 1,
              visibility: "visible",
              backgroundColor: "#ebedf5",
            },

          "&& .MuiDataGrid-iconButtonContainer .MuiIconButton-root": {
            backgroundColor: "#ebedf5",
            color: "#000",
          },

          "&& .MuiDataGrid-footerContainer": {
            backgroundColor: "#ebedf5",
            color: "#000",
          },
        },
      },
    },
  },
});

const ServerDataGrid = memo(function ServerDataGrid<T>({
  columns,
  rows,
  rowCount,
  loading = false,
  paginationModel,
  onPaginationChange,
  sortModel,
  onSortChange,
  filterModel,
  onFilterChange,
  pageSizeOptions,
  gridApiRef,
  height,
  width,
  mode = "normal",
  checkBoxSelection,
  processRowUpdate,
  slotProps,
  rowSelectionModel,
  onCheckboxSelection,
}: ServerDataGridProps<T>) {
  /** Normalize columns for smooth resize */
  const optimizedColumns: GridColDef[] = columns.map((col) => ({
    ...col,
    flex: col.flex ?? 1,
    minWidth: col.minWidth ?? 120,
    sortable: col.sortable ?? true,
    resizable: col.resizable ?? true, // prevents layout jitter
    filterable: col.filterable,
  }));

  function UnsortedIcon({ className }: React.HTMLAttributes<SVGElement>) {
    return <ChevronsUpDown size={16} className={className} />;
  }

  return (
    <ThemeProvider theme={InfoThemes}>
      <Box
        sx={{
          height,
          width,
        }}
      >
        <DataGrid
          rows={rows}
          columns={optimizedColumns}
          rowCount={rowCount}
          loading={loading}
          paginationMode="server"
          sortingMode="server"
          filterMode="server"
          paginationModel={paginationModel}
          onPaginationModelChange={onPaginationChange}
          sortModel={sortModel}
          onSortModelChange={onSortChange}
          filterModel={filterModel}
          onFilterModelChange={onFilterChange}
          pageSizeOptions={pageSizeOptions}
          apiRef={gridApiRef}
          disableColumnMenu={mode !== "normal"}
          disableColumnFilter={mode !== "normal"}
          checkboxSelection={checkBoxSelection}
          onRowSelectionModelChange={(newRowSelectionModel) => {
            onCheckboxSelection(newRowSelectionModel);
          }}
          rowSelectionModel={rowSelectionModel}
          disableRowSelectionExcludeModel
          disableRowSelectionOnClick
          density="standard"
          columnBufferPx={200}
          processRowUpdate={processRowUpdate}
          slots={{
            columnUnsortedIcon: UnsortedIcon,
          }}
          slotProps={
            {
              // ...slotProps,
              // toolbar: {
              //   showQuickFilter: false,
              //   printOptions: { disableToolbarButton: false },
              //   csvOptions: { disableToolbarButton: false },
              //   ...(slotProps?.toolbar ?? {}),
              // },
            }
          }
        />
      </Box>
    </ThemeProvider>
  );
});

export default ServerDataGrid;
