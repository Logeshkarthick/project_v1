"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";

import { showToast } from "@/shared/Toast/toast";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import { systemRoleService } from "@/features/system-role/services/systemRoleService";
import { SystemRoleColumns } from "@/features/system-role/forms/CreateSystemRole/SystemRoleColumns";

export default function SystemRoleDataGrid() {
  const router = useRouter();

  // NOTE: not importing MUI DataGrid types - keep these as plain objects
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 5,
  });
  const [sortModel, setSortModel] = useState<any[]>([]);
  const [filterModel, setFilterModel] = useState({ items: [] as any[] });

  const filterType = useSelector(
    (state: RootState) => state.datagrid.filterType,
  );
  const advanceFilterData = useSelector(
    (state: RootState) => state.datagrid.map,
  );

  const entity = "system_roles"; // 🔧 align with your backend datagrid entity name
  const page = paginationModel.page;
  const size = paginationModel.pageSize;

  const filter = useMemo(
    () => mapDataGridFilter(filterModel.items),
    [filterModel.items],
  );
  const mode = useMemo(
    () => (filterType === "advance" ? "advance" : "normal"),
    [filterType],
  );

  const { data, isLoading, isFetching, error, refetch } = useGridClient({
    entity,
    page,
    size,
    sort: sortModel,
    mode,
    filter: mode === "normal" ? filter : undefined,
    advanceFilter: mode === "advance" ? advanceFilterData : undefined,
  });

  // Toggle status confirm
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [nextState, setNextState] = useState(false);

  const columns = useMemo(
    () =>
      SystemRoleColumns({
        onToggleRequest: (row, newState) => {
          setSelectedRow(row);
          setNextState(newState);
          setConfirmOpen(true);
        },
        onEdit: (id) => router.push(`/edit/${id}`),
      }),
    [router],
  );

  return (
    <div className="relative">
      {error && <p className="text-red-600">Error loading System Roles</p>}

      <ServerDataGrid
        columns={columns}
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
      />

      <ConfirmDialog
        open={confirmOpen}
        title={nextState ? "Activate System Role" : "Deactivate System Role"}
        message={
          nextState
            ? `Are you sure you want to activate ${selectedRow?.systemRoleName}?`
            : `Are you sure you want to deactivate ${selectedRow?.systemRoleName}?`
        }
        confirmLabel={nextState ? "Activate" : "Deactivate"}
        confirmVariant={nextState ? "primary" : "danger"}
        onConfirm={async () => {
          try {
            await systemRoleService.toggleRoleStatus(selectedRow.id, nextState);
            showToast("success", "Status updated successfully");
            refetch();
          } catch {
            showToast("error", "Failed to update status");
          } finally {
            setConfirmOpen(false);
            setSelectedRow(null);
          }
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setSelectedRow(null);
        }}
      />
    </div>
  );
}
