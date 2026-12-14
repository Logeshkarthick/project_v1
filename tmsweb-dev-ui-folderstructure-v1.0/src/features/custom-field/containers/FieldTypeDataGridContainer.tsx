"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridSortModel,
} from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import { convertGridSortToCustom } from "@/shared/services/DataGrid/static/map_datagrid_sort";
import { SortModel } from "@/shared/services/DataGrid/static/gridTypes";
import FieldTypeDefinitionComponent from "../components/FieldTypeDataGridComponent";

const FieldTypeDefinitionContainer = () => {
  const [paginationModel, setPaginationModel] =
    React.useState<GridPaginationModel>({ page: 0, pageSize: 8 });
  const [sortModel, setSortModel] = React.useState<GridSortModel>([
    { field: "id", sort: "asc" },
  ]);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });
  const [rowSelectionModel, setRowSelectionModel] =
    React.useState<GridRowSelectionModel>({
      type: "include",
      ids: new Set(),
    });

  const filterType = useSelector(
    (state: RootState) => state.datagrid.filterType,
  );
  const advanceFilterData = useSelector(
    (state: RootState) => state.datagrid.map,
  );

  const context = {};
  const entity = "custom-field-type-service";
  const role = "customFieldTypeServiceR1";
  const request = {};

  const page = paginationModel.page + 1;
  const size = paginationModel.pageSize;

  const customSort: SortModel[] = useMemo(
    () => convertGridSortToCustom(sortModel),
    [sortModel],
  );
  const filter = useMemo(
    () => mapDataGridFilter(filterModel.items),
    [filterModel.items],
  );
  const mode = useMemo(
    () => (filterType === "advance" ? "advance" : "normal"),
    [filterType],
  );

  const { data, isLoading, isFetching, error } = useGridClient({
    service: entity,
    request,
    role,
    context,
    page,
    size,
    sort: customSort,
    mode,
    filter: mode === "normal" ? filter : undefined,
    advanceFilter: mode === "advance" ? advanceFilterData : undefined,
  });

  const apiRowsRaw = (data as any)?.data ?? [];
  const apiTotal = (data as any)?.totalCount ?? 0;

  const normalizedRows = useMemo(() => {
    return (apiRowsRaw || []).map((r: any) => {
      const activeVal = r.active ?? r.isActive ?? false;
      return { ...r, active: activeVal, isActive: activeVal };
    });
  }, [apiRowsRaw]);

  const [rows, setRows] = useState<any[]>([]);

  const serverSignature = useMemo(() => {
    return (normalizedRows || [])
      .map((r: any) => `${String(r.id)}|${r.label ?? ""}|${r.active ? 1 : 0}`)
      .join("~");
  }, [normalizedRows]);

  const lastServerSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastServerSignatureRef.current !== serverSignature) {
      lastServerSignatureRef.current = serverSignature;
      setRows(normalizedRows);
    }
  }, [serverSignature, normalizedRows]);

  if (error) {
    return <p style={{ color: "red" }}>Error loading Field Types</p>;
  }

  return (
    <FieldTypeDefinitionComponent
      rows={rows}
      rowCount={apiTotal}
      loading={isLoading || isFetching}
      paginationModel={paginationModel}
      sortModel={sortModel}
      filterModel={filterModel}
      onPaginationChange={setPaginationModel}
      onSortChange={setSortModel}
      onFilterChange={setFilterModel}
      filterType={filterType}
      context={context}
    />
  );
};

export default FieldTypeDefinitionContainer;