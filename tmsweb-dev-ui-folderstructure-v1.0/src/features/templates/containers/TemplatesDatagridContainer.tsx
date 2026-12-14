"use client";

import React, { useMemo, useState } from "react";
import {
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridSortModel,
} from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { useRouter } from "next/navigation";

import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import { TemplatesColumns } from "../utils/TemplatesColumns";
import { templateService } from "@/features/templates/services/templateService";
import { showToast } from "@/shared/Toast/toast";

import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import RenameDialog from "@/shared/components/Dialogs/RenameDialog";
import TemplatesDatagridContainer from "@/features/templates/components/TemplatesDatagridComponent";
import { convertGridSortToCustom } from "@/shared/services/DataGrid/static/map_datagrid_sort";
import { SortModel } from "@/shared/services/DataGrid/static/gridTypes";

export default function TemplatesDatagridWrapper({
  canCreate,
  canEdit,
  canToggle,
}: {
  canCreate: boolean;
  canEdit: boolean;
  canToggle: boolean;
}) {
  const router = useRouter();

  const [paginationModel, setPaginationModel] =
    React.useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [sortModel, setSortModel] = React.useState<GridSortModel>([]);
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
  const entity = "template-service";
  const role = "user-service-R1";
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

  console.log(data);
  // ---------------- Dialog states ----------------
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [nextState, setNextState] = useState(false);
  const [contextRow, setContextRow] = useState<any>(null);
  const [rows, setRows] = useState<any[]>([]);

  // ---------------- Columns ----------------
  const columns = useMemo(
    () =>
      TemplatesColumns(
        (row, newState) => {
          setSelectedRow(row);
          setNextState(newState);
          setConfirmOpen(true);
        },
        (id: string) => {
          if (!canEdit) {
            showToast("error", "No edit permission");
            return;
          }
          router.push(`/templates/editTemplate/${id}`);
        },
        router,
        canCreate,
        canEdit,
        canToggle
      ),
    [router, canCreate, canEdit, canToggle]
  );

  // ---------------- Context menu ----------------
  const handleCellContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    if (!canEdit) {
      showToast("error", "No rename permission");
      return;
    }
    const cell = (event.target as HTMLElement).closest("[data-field]");
    if (!cell || cell.getAttribute("data-field") !== "templateName") return;

    const rowId = cell.parentElement?.getAttribute("data-id");
    const row = data?.rows?.find((r: any) => r.id === rowId);
    if (!row) return;

    setContextRow(row);
    setRenameOpen(true);
  };

  // ---------------- Row update ----------------
  const processRowUpdate = async (newRow: any, oldRow: any) => {
    if (!canEdit || newRow.templateName === oldRow.templateName) {
      return oldRow;
    }
    try {
      await templateService.rename(newRow.id, newRow.templateName);
      refetch();
      showToast("success", "Template updated");
      return newRow;
    } catch {
      showToast("error", "Rename failed");
      return oldRow;
    }
  };

  return (
    <TemplatesDatagridContainer


      data={{
        rows: data?.data ?? [],
        total: data?.totalCount ?? 0,
      }} isLoading={isLoading}
      isFetching={isFetching}
      error={error}
      paginationModel={paginationModel}
      setPaginationModel={setPaginationModel}
      sortModel={sortModel}
      setSortModel={setSortModel}
      filterModel={filterModel}
      setFilterModel={setFilterModel}
      filterType={filterType}
      columns={columns}
      onContextMenu={handleCellContextMenu}
      processRowUpdate={processRowUpdate}
      confirmDialog={
        <ConfirmDialog
          open={confirmOpen}
          title={nextState ? "Activate Template" : "Deactivate Template"}
          confirmLabel={nextState ? "Activate" : "Deactivate"}
          confirmVariant={nextState ? "primary" : "danger"}
          message={`Are you sure you want to ${nextState ? "activate" : "deactivate"
            } ${selectedRow?.templateName}?`}
          onConfirm={async () => {
            try {
              await templateService.toggleStatus(selectedRow.id, nextState);
        
              setRows((prev) =>
                prev.map((r) =>
                  r.id === selectedRow.id ? { ...r, active: nextState, isActive: nextState } : r
                )
              );
        
              showToast(
                "success",
                `${selectedRow.templateName} was ${nextState ? "activated" : "deactivated"} successfully`
              );
        
              refetch?.();
            } catch {
              showToast("error", "Failed to update status");
            } finally {
              setConfirmOpen(false);
            }
          }}
          onCancel={() => setConfirmOpen(false)}
        />
      }
      renameDialog={
        <RenameDialog
          open={renameOpen}
          initialValue={contextRow?.templateName}
          onCancel={() => setRenameOpen(false)}
          onSave={async (name) => {
            await templateService.rename(contextRow.id, name);
            refetch();
            setRenameOpen(false);
          }}
        />
      }
    />
  );
}