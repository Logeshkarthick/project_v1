"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
  GridRowSelectionModel,
  GridColDef,
} from "@mui/x-data-grid";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import { CustomFieldColumns } from "@/features/custom-field/utils/CustomFieldColumns";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import { showToast } from "@/shared/Toast/toast";
import CustomFieldDatagridComponent from "../components/CustomFieldDataGridComponent";
import { convertGridSortToCustom } from "@/shared/services/DataGrid/static/map_datagrid_sort";
import { SortModel } from "@/shared/services/DataGrid/static/gridTypes";

type GridConfig = {
  columns: GridColDef[];
  context: Record<string, any>;
};

type Props = {
  canEdit: boolean;
  canToggle: boolean;
  canCreate: boolean;
  onConfigReady?: (cfg: GridConfig) => void;
};

const CustomFieldDatagridContainer = ({ canEdit, canToggle, canCreate, onConfigReady, }: Props) => {
  const router = useRouter();
  const [employeeNumber, setEmployeeNumber] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const fromDirectKey = sessionStorage.getItem("employeeNumber");

    let fromEmployeeObj = "";
    try {
      const empRaw = sessionStorage.getItem("employee");
      if (empRaw) {
        const emp = JSON.parse(empRaw);
        fromEmployeeObj =
          emp?.employeeNumber ||
          emp?.data?.employeeNumber ||
          emp?.employeeDetails?.employeeNumber ||
          "";
      }
    } catch { }

    setEmployeeNumber(fromDirectKey || fromEmployeeObj || "");
  }, []);

  const [paginationModel, setPaginationModel] =
    React.useState<GridPaginationModel>({ page: 0, pageSize: 7 });

  const [sortModel, setSortModel] = React.useState<GridSortModel>([
    { field: "customFieldName", sort: "asc" },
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

  const context = useMemo(() => ({}), []);
  const entity = "custom-field-service";
  const role = "customFieldServiceR1";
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

  const { data, isLoading, isFetching, error, refetch } = useGridClient({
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

  const normalizedRows = useMemo(() => {
    return (apiRowsRaw || []).map((r: any) => {
      const activeVal = r.active ?? r.isActive ?? false;
      return { ...r, active: activeVal, isActive: activeVal };
    });
  }, [apiRowsRaw]);

  const [rows, setRows] = useState<any[]>([]);

  const serverSignature = useMemo(() => {
    return (normalizedRows || [])
      .map((r: any) => `${String(r.id)}|${r.customFieldName ?? ""}|${r.active ? 1 : 0}`)
      .join("~");
  }, [normalizedRows]);

  const lastServerSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    if (lastServerSignatureRef.current !== serverSignature) {
      lastServerSignatureRef.current = serverSignature;
      setRows(normalizedRows);
    }
  }, [serverSignature, normalizedRows]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [nextState, setNextState] = useState<boolean>(false);

  const [contextRow, setContextRow] = useState<any>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);

  const columns = useMemo(() => {
    return CustomFieldColumns(
      router,
      (row: any, newState: boolean) => {
        setSelectedRow(row);
        setNextState(newState);
        setConfirmOpen(true);
      },
      canEdit,
      canCreate
    );
  }, [router, canEdit, canCreate]);

  const processRowUpdate = async (newRow: any, oldRow: any) => {
    if ((newRow.customFieldName ?? "") === (oldRow.customFieldName ?? "")) return oldRow;

    setRows((prev) =>
      prev.map((r) =>
        r.id === oldRow.id ? { ...r, customFieldName: newRow.customFieldName } : r
      )
    );

    try {
      await customFieldService.rename(newRow.id, newRow.customFieldName, employeeNumber);
      showToast("success", "Custom field updated successfully");
      refetch?.();
      return newRow;
    } catch (err: any) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === oldRow.id ? { ...r, customFieldName: oldRow.customFieldName } : r
        )
      );
      showToast("error", err.response?.data?.message ?? "Rename failed");
      return oldRow;
    }
  };

  const handleCellContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    const cell = (event.target as HTMLElement).closest("[data-field]") as HTMLElement | null;
    if (!cell) return;

    const field = cell.getAttribute("data-field");
    if (field !== "customFieldName") return;

    const rowId = cell.parentElement?.getAttribute("data-id");
    if (!rowId) return;

    const row = rows.find((r: any) => String(r.id) === String(rowId));
    if (!row) return;

    setContextRow(row);
    setRenameDialogOpen(true);
  };

  const handleConfirmToggle = async () => {
    if (!canToggle) {
      showToast("error", "You do not have permission to activate/deactivate custom fields");
      setConfirmOpen(false);
      return;
    }

    if (!selectedRow?.id) {
      setConfirmOpen(false);
      return;
    }

    try {
      await customFieldService.toggleStatus(selectedRow.id, nextState, employeeNumber);

      setRows((prev) =>
        prev.map((r) =>
          r.id === selectedRow.id ? { ...r, active: nextState, isActive: nextState } : r
        )
      );

      showToast(
        "success",
        `${selectedRow.customFieldName} was ${nextState ? "activated" : "deactivated"} successfully`
      );

      refetch?.();
    } catch {
      showToast("error", "Failed to update status");
    } finally {
      setConfirmOpen(false);
      setSelectedRow(null);
    }
  };

  const handleRenameSave = async (newName: string) => {
    if (!contextRow?.id) return;

    const oldName = contextRow.customFieldName;

    setRows((prev) =>
      prev.map((r) => (r.id === contextRow.id ? { ...r, customFieldName: newName } : r))
    );

    try {
      await customFieldService.rename(contextRow.id, newName, employeeNumber);
      showToast("success", "Custom field updated successfully");
      refetch?.();
    } catch (err: any) {
      setRows((prev) =>
        prev.map((r) => (r.id === contextRow.id ? { ...r, customFieldName: oldName } : r))
      );

      const status = err.response?.status;
      const message = err.response?.data?.message ?? "Something went wrong";
      showToast(status === 409 ? "info" : "error", message);
    } finally {
      setRenameDialogOpen(false);
      setContextRow(null);
    }
  };
    
  useEffect(() => {
    onConfigReady?.({ columns, context });
  }, [columns, context, onConfigReady]);

  return (
    <div className="relative">
      {error && <p style={{ color: "red" }}>Error loading Custom Fields</p>}

      <CustomFieldDatagridComponent
        rows={rows}
        columns={columns}
        rowCount={(data as any)?.totalCount ?? 0}
        loading={isLoading || isFetching}
        paginationModel={paginationModel}
        sortModel={sortModel}
        filterModel={filterModel}
        onPaginationChange={setPaginationModel}
        onSortChange={setSortModel}
        onFilterChange={setFilterModel}
        onProcessRowUpdate={processRowUpdate}
        onContextMenu={handleCellContextMenu}
        confirmOpen={confirmOpen}
        confirmTitle={nextState ? "Activate Custom Field" : "Deactivate Custom Field"}
        confirmMessage={
          nextState
            ? `Are you sure you want to activate ${selectedRow?.customFieldName}?`
            : `Are you sure you want to deactivate ${selectedRow?.customFieldName}?`
        }
        confirmLabel={nextState ? "Activate" : "Deactivate"}
        confirmVariant={nextState ? "primary" : "danger"}
        onConfirmToggle={handleConfirmToggle}
        onCancelToggle={() => setConfirmOpen(false)}
        renameDialogOpen={renameDialogOpen}
        renameInitialValue={contextRow?.customFieldName}
        onRenameCancel={() => setRenameDialogOpen(false)}
        onRenameSave={handleRenameSave}
        filterType={filterType}
        context={context}
      />
    </div>
  );
};

export default CustomFieldDatagridContainer;
