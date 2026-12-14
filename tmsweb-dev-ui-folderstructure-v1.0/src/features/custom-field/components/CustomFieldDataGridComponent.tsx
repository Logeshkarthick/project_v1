"use client";

import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
import { CustomFieldDatagridProps } from "../types/customFieldDatagrid.types";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import RenameDialog from "@/shared/components/Dialogs/RenameDialog";

const CustomFieldDatagridComponent = ({
  rows,
  columns,
  rowCount,
  loading,
  paginationModel,
  sortModel,
  filterModel,
  onPaginationChange,
  onSortChange,
  onFilterChange,
  onProcessRowUpdate,
  onContextMenu,
  confirmOpen,
  confirmTitle,
  confirmMessage,
  confirmLabel,
  confirmVariant,
  onConfirmToggle,
  onCancelToggle,
  renameDialogOpen,
  renameInitialValue,
  onRenameCancel,
  onRenameSave,
  filterType,
  context
}: CustomFieldDatagridProps) => {

  return (
    <div className="relative">
      <ServerDataGrid
        rows={rows}
        columns={columns}
        rowCount={rowCount}
        loading={loading}
        paginationModel={paginationModel}
        onPaginationChange={onPaginationChange}
        sortModel={sortModel}
        onSortChange={onSortChange}
        filterModel={filterModel}
        onFilterChange={onFilterChange}
        processRowUpdate={onProcessRowUpdate}
        // height={422}
        height={470}
        width="100%"
        mode={filterType as "normal" | "advance"}
        pageSizeOptions={[7, 15, 20, 50]}
        rowHeight={46}
        columnHeaderHeight={45}
        slotProps={{
          cell: { onContextMenu },
        }}
        experimentalFeatures={{ newEditingApi: true }}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={confirmTitle}
        message={confirmMessage}
        confirmLabel={confirmLabel}
        confirmVariant={confirmVariant}
        onConfirm={onConfirmToggle}
        onCancel={onCancelToggle}
      />

      <RenameDialog
        open={renameDialogOpen}
        initialValue={renameInitialValue}
        title="Rename Custom Field"
        label="Custom Field Name"
        onCancel={onRenameCancel}
        onSave={onRenameSave}
      />
    </div>
  );
};

export default CustomFieldDatagridComponent;