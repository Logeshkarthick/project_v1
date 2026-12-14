"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
} from "@mui/x-data-grid";
import { useSelector } from "react-redux";

import { decryptData } from "@/utils/Crypto/crypto";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import { ProjectColumns } from "../utils/ProjectColumns";
import { RootState } from "@/redux/store";
import ProjectDataGridComponent from "../components/ProjectDataGridComponent";
import { employeeService } from "@/features/employees/services/employeeService";

export default function ProjectDataGridContainer({ statusMap }: { statusMap: Record<string, string | null | undefined>; }) {
  const [paginationModel, setPaginationModel] =
    useState<GridPaginationModel>({
      page: 0,
      pageSize: 100,
    });

  const [sortModel, setSortModel] = React.useState<GridSortModel>([
    { field: "projectName", sort: "asc" },
  ]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({
    items: [],
  });

  const filterType = useSelector(
    (state: RootState) => state.datagrid.filterType
  );
  const advanceFilterData = useSelector(
    (state: RootState) => state.datagrid.map
  );

  const [encryptedEmployeeId, setEncryptedEmployeeId] = useState("");
  const [decryptedEmployeeId, setDecryptedEmployeeId] = useState("");
  const [systemRoleId, setSystemRoleId] = useState<string>("");
  const [roleLoading, setRoleLoading] = useState(false);

  useEffect(() => {
    try {
      setEncryptedEmployeeId(sessionStorage.getItem("employeeId") ?? "");
    } catch {
      setEncryptedEmployeeId("");
    }
  }, []);

  useEffect(() => {
    const runDecrypt = async () => {
      if (!encryptedEmployeeId) return;

      try {
        const isPlain = encryptedEmployeeId.length <= 24;
        const result = isPlain
          ? encryptedEmployeeId
          : await decryptData(encryptedEmployeeId);

        setDecryptedEmployeeId(result);
      } catch {
        setDecryptedEmployeeId("");
      }
    };

    runDecrypt();
  }, [encryptedEmployeeId]);

  useEffect(() => {
    const loadSystemRole = async () => {
      if (!encryptedEmployeeId) return;

      setRoleLoading(true);
      try {
        const isPlain = encryptedEmployeeId.length <= 24;
        const result = isPlain
          ? encryptedEmployeeId
          : await decryptData(encryptedEmployeeId);
        const assignments =
          await employeeService.getAssignmentsByEncryptedEmployeeId(
            result
          );
        const chosen =
          assignments?.find((a) => a?.primaryProject) ?? assignments?.[0];

        setSystemRoleId(chosen?.systemRoleId ?? "");
      } catch {
        setSystemRoleId("");
      } finally {
        setRoleLoading(false);
      }
    };

    loadSystemRole();
  }, [encryptedEmployeeId]);

  const pageForApi = paginationModel.page;
  const size = paginationModel.pageSize;

  const filter = useMemo(
    () => mapDataGridFilter(filterModel.items),
    [filterModel.items]
  );

  const mode = useMemo(
    () => (filterType === "advance" ? "advance" : "normal"),
    [filterType]
  );

  const role = systemRoleId;
  const context = useMemo(
    () => ({
      role: systemRoleId ? [systemRoleId] : [],
    }),
    [systemRoleId]
  );

  const { data, isLoading, isFetching, error } = useGridClient({
    service: "employee-service",
    role,
    context,
    request: { employeeId: decryptedEmployeeId },
    page: pageForApi,
    size,
    sort: sortModel,
    mode,
    filter: mode === "normal" ? filter : undefined,
    advanceFilter: mode === "advance" ? advanceFilterData : undefined,
  });

  const rawRows: any[] = (data as any)?.data ?? [];

  const rows = useMemo(() => {
    return rawRows.map((row) => ({
      ...row,
      status:
        statusMap[row.id] !== undefined
          ? statusMap[row.id]
          : null,
    }));
  }, [rawRows, statusMap]);

  const total: number = (data as any)?.totalCount ?? 0;

  const shouldShowStatusColumn = useMemo(() => {
    if (!rows.length) return false;
    return rows.some(
      (r) => r?.status !== null && r?.status !== undefined && `${r.status}`.trim()
    );
  }, [rows]);

  const columns = useMemo(() => {
    const baseCols = ProjectColumns();

    if (!shouldShowStatusColumn) {
      return baseCols.filter((c: any) => c.field !== "status");
    }

    return baseCols.map((c: any) =>
      c.field === "status"
        ? {
          ...c,
          valueGetter: (value: any, row: any) =>
            row?.status ?? value ?? "",
        }
        : c
    );
  }, [shouldShowStatusColumn]);

  const rowHeight = 48;
  const headerHeight = 56;
  const footerHeight = 56;

  const gridHeight = useMemo(() => {
    if (!decryptedEmployeeId) return 450;

    const visible = rows.length;
    if (visible > 0 && visible < 5) {
      return headerHeight + footerHeight + visible * rowHeight + 200;
    }
    if (visible > 100) return 900;

    return 600;
  }, [rows, decryptedEmployeeId]);

  return (
    <ProjectDataGridComponent
      columns={columns}
      rows={rows}
      total={total}
      loading={isLoading || isFetching || !decryptedEmployeeId}
      error={error}
      paginationModel={paginationModel}
      onPaginationChange={setPaginationModel}
      sortModel={sortModel}
      onSortChange={setSortModel}
      filterModel={filterModel}
      onFilterChange={setFilterModel}
      gridHeight={gridHeight}
      rowHeight={rowHeight}
      filterType={filterType}
    />
  );
}