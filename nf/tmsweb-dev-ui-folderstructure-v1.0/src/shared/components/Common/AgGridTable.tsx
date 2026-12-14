"use client";

import React, { useMemo, useRef, useState, useCallback } from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef, RowClickedEvent, GridApi, GridReadyEvent } from "ag-grid-community";
import { AllCommunityModule } from "ag-grid-community";

type Column = { field: string; headerName: string };
type CellRenderMap = Record<string, (row: any) => React.ReactNode>;

type Props = {
  rows: any[];
  columns: Column[];
  onRowClick?: (row: any) => void;
  cellRender?: CellRenderMap;
  height?: number;
};

export default function AgGridTable({
  rows,
  columns,
  onRowClick,
  cellRender,
  height = 300,
}: Props) {
  const gridApiRef = useRef<GridApi | null>(null);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);

  const defaultColDef = useMemo<ColDef>(
    () => ({
      sortable: true,
      filter: true,
      floatingFilter: true,
      resizable: true,
      flex: 1,
      minWidth: 140,
      filterParams: {
        buttons: ["reset", "clear"],
      },
    }),
    []
  );

  const colDefs = useMemo<ColDef[]>(
    () =>
      columns.map((c) => ({
        field: c.field,
        headerName: c.headerName,
        cellRenderer: cellRender?.[c.field]
          ? (params: any) => cellRender[c.field]!(params.data)
          : undefined,
      })),
    [columns, cellRender]
  );

  const handleRowClicked = (e: RowClickedEvent) => {
    onRowClick?.(e.data);
  };

  const onGridReady = useCallback((e: GridReadyEvent) => {
    gridApiRef.current = e.api;
    setHasActiveFilters(Object.keys(e.api.getFilterModel() ?? {}).length > 0);
  }, []);

  const onFilterChanged = useCallback(() => {
    const api = gridApiRef.current;
    if (!api) return;
    setHasActiveFilters(Object.keys(api.getFilterModel() ?? {}).length > 0);
  }, []);

  const clearAllFilters = useCallback(() => {
    const api = gridApiRef.current;
    if (!api) return;
    api.setFilterModel(null);
    api.onFilterChanged();      
    setHasActiveFilters(false);
  }, []);

  return (
    <div className="border border-gray-300 rounded-[1rem] overflow-hidden bg-white">
      <div className="flex items-center justify-end gap-2 px-3 py-2 border-b border-gray-200 bg-white">
        <button
          type="button"
          onClick={clearAllFilters}
          disabled={!hasActiveFilters}
          className={[
            "px-3 py-1.5 text-sm rounded-md border",
            !hasActiveFilters
              ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
              : "bg-white text-black border-slate-300 hover:bg-slate-50",
          ].join(" ")}
          title="Clear all column filters"
        >
          Clear Filters
        </button>
      </div>

      <div className="ag-theme-alpine ag-theme-professional" style={{ height }}>
        <AgGridReact
          modules={[AllCommunityModule]}
          rowData={rows}
          columnDefs={colDefs}
          defaultColDef={defaultColDef}
          onRowClicked={handleRowClicked}
          onGridReady={onGridReady}
          onFilterChanged={onFilterChanged}
          pagination={true}
          paginationPageSize={5}
          paginationPageSizeSelector={[5, 10, 20, 50]}
          rowHeight={48}
          animateRows={true}
        />
      </div>
    </div>
  );
}