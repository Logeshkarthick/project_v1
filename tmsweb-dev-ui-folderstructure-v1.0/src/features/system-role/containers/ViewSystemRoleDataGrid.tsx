"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  GridSortModel,
  GridFilterModel,
  GridPaginationModel,
} from "@mui/x-data-grid";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import RenameDialog from "@/shared/components/Dialogs/RenameDialog";
import { showToast } from "@/shared/Toast/toast";
import {
  SystemRolePageAccessDTO,
  systemRoleService,
} from "@/features/system-role/services/systemRoleService";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import SystemRoleAuditSection from "../components/SystemRoleAuditSection";
import { mapDataGridFilter } from "@/shared/services/DataGrid/static/map_datagrid_filter";
import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { useGridClient } from "@/shared/hooks/DataGrid/useGridClient";
import { viewSystemRoleColumn } from "../components/ViewSystemRoleColumns";
import { useRouter } from "next/navigation";

interface ViewSystemRoleDataGridProps {
  onCountChange?: (count: number) => void;
}

const ViewSystemRoleDataGrid = ({
  onCountChange,
}: ViewSystemRoleDataGridProps) => {
  /** -------------------- GRID STATE -------------------- */
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 25,
  });

  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({
    items: [],
  });

  const router = useRouter();
  const empId =
    useSelector((state: RootState) => state.auth.user?.employeeId) ?? "";
  /** -------------------- UI STATE -------------------- */
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [contextRow, setContextRow] = useState<any>(null);
  const [nextState, setNextState] = useState<boolean>(false);

  /** -------------------- REDUX -------------------- */
  const filterType = useSelector(
    (state: RootState) => state.datagrid.filterType,
  );
  const advanceFilterData = useSelector(
    (state: RootState) => state.datagrid.map,
  );

  /** -------------------- FILTER / MODE -------------------- */
  const filter = useMemo(
    () => mapDataGridFilter(filterModel.items),
    [filterModel.items],
  );

  const mode = useMemo(
    () => (filterType === "advance" ? "advance" : "normal"),
    [filterType],
  );

  /** -------------------- API -------------------- */
  const { data, isLoading, isFetching, error, refetch } = useGridClient({
    service: "system-role-service",
    request: {},
    role: "admin",
    context: {},
    page: paginationModel.page,
    size: paginationModel.pageSize,
    sort: sortModel,
    mode,
    filter: mode === "normal" ? filter : undefined,
    advanceFilter: mode === "advance" ? advanceFilterData : undefined,
  });

  /** -------------------- COUNT -------------------- */
  useEffect(() => {
    if (typeof data?.totalCount === "number") {
      onCountChange?.(data.totalCount);
    }
  }, [data?.totalCount, onCountChange]);

  /** -------------------- COLUMN HANDLERS -------------------- */
  const columnOptions = {
    onOpenWorkforce: (row: any) => {
      const systemRoleId = row.id ?? row.systemRoleId;
      const roleName = row.name ?? row.systemRoleName;

      if (!systemRoleId) {
        console.warn("Missing systemRoleId", row);
        return;
      }

      const params = new URLSearchParams({
        systemRoleId: String(systemRoleId),
        roleName: String(roleName ?? ""),
        count: String(row.workforceCount ?? 0),
      });

      router.push(
        `/viewWorkforceSystem/${systemRoleId}?roleName=${encodeURIComponent(
          roleName ?? "",
        )}&count=${row.workforceCount ?? 0}`,
      );
    },
    onRename: (row: any) => {
      setContextRow(row);
      setRenameDialogOpen(true);
    },

    onEdit: (id: string) => {
      router.push(`/edit/${id}`);
    },

    onCopy: (id: string) => {
      router.push(`/copy/${id}`);
    },

    onToggleRequest: (row: any, newState: boolean) => {
      setSelectedRow(row);
      setNextState(newState);
      setConfirmOpen(true);
    },
  };
  const [pages, setPages] = useState<SystemRolePageAccessDTO | null>(null);

  useEffect(() => {
    systemRoleService
      .getSystemRolePageAccess(empId)
      .then(setPages)
      .catch(() => setPages(null));
  }, []);

  console.log("pages", pages);
  /** -------------------- RENDER -------------------- */
  return (
    <div>
      {error && <p style={{ color: "red" }}>Error loading system roles</p>}

      <ServerDataGrid
        columns={viewSystemRoleColumn(columnOptions)}
        rows={(data?.data ?? []).map((row: any) => ({
          ...row,
          id: row.id ?? row._id,
          active: row.active ?? false,
        }))}
        rowCount={data?.totalCount ?? 0}
        loading={isLoading || isFetching}
        pagination
        paginationModel={paginationModel}
        onPaginationChange={setPaginationModel}
        sortModel={sortModel}
        onSortChange={setSortModel}
        filterModel={filterModel}
        onFilterChange={setFilterModel}
        pageSizeOptions={[25, 50, 100, 200]}
        height={550}
        width="100%"
        mode={filterType}
      />
      {pages?.canViewAuditLogs && <SystemRoleAuditSection />}

      {/* -------------------- CONFIRM DIALOG -------------------- */}
      <ConfirmDialog
        open={confirmOpen}
        title={nextState ? "Activate System Role" : "Deactivate System Role"}
        message={`Are you sure you want to ${
          nextState ? "activate" : "deactivate"
        } ${selectedRow?.systemRoleName}?`}
        confirmLabel={nextState ? "Activate" : "Deactivate"}
        onConfirm={async () => {
          if (!nextState && selectedRow?.workforceCount > 0) {
            showToast("error", "Cannot deactivate role assigned to users");
            setConfirmOpen(false);
            return;
          }

          try {
            await systemRoleService.toggleRoleStatus(
              selectedRow.id,
              nextState,
              empId,
            );

            showToast(
              "success",
              `${selectedRow?.systemRoleName} ${
                nextState ? "activated" : "deactivated"
              } successfully`,
            );

            await refetch();
          } catch (e: any) {
            showToast(
              "error",
              e?.response?.data?.message || "Failed to update status",
            );
          } finally {
            setConfirmOpen(false);
            setSelectedRow(null);
          }
        }}
        onCancel={() => setConfirmOpen(false)}
      />

      {/* -------------------- RENAME DIALOG -------------------- */}
      <RenameDialog
        open={renameDialogOpen}
        initialValue={contextRow?.systemRoleName}
        title="Rename System Role"
        label="System Role Name"
        onCancel={() => {
          setRenameDialogOpen(false);
          setContextRow(null);
        }}
        onSave={async (newName) => {
          try {
            // System-role-specific validation
            if (!/^[A-Za-z0-9_]+$/.test(newName)) {
              showToast(
                "error",
                "System role name can contain only letters, numbers and underscore",
              );
              return;
            }

            await systemRoleService.renameRole(contextRow.id, newName, empId);

            showToast("success", "System role updated successfully");
            await refetch();
          } catch (err: any) {
            showToast(
              "error",
              err?.response?.data?.message || "Something went wrong",
            );
          } finally {
            setRenameDialogOpen(false);
            setContextRow(null);
          }
        }}
      />
    </div>
  );
};

export default ViewSystemRoleDataGrid;
