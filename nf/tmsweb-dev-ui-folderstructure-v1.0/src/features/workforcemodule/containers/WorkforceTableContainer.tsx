"use client";
// src/features/workforce/containers/WorkforceTableContainer.tsx

import React, { useMemo } from "react";
import { GridRowParams } from "@mui/x-data-grid";
import { Filter, FileText, FileDown, ChevronDown, X } from "lucide-react";
import ServerDataGrid from "@/shared/components/DataGrid/datagrid/ServerDataGrid";
// import BreadCrumbs from "@/components/forms/BreadCrumbs";
import SearchInput from "@/shared/components/Inputs/SearchInput";
import AssignWorkforceButton from "@/shared/components/Buttons/AssignWorkforceButton";
import { workforceColumns } from "../components/workforceColumns";
import { useWorkforceTable } from "../hooks/useWorkforceTable";
import { UNLOCK_REASONS } from "../types/workforceTable.types";
import type { WorkforceTableProps } from "../types/workforceTable.types";

export default function WorkforceTableContainer({ projectId, onRefresh }: WorkforceTableProps) {
  console.log("[WorkforceTableContainer] projectId prop:", projectId);

  const {
    paginationModel, setPaginationModel,
    sortModel, setSortModel,
    filterModel, setFilterModel,
    rowSelectionModel,
    sortedRows, totalCount,
    isLoading, isFetching, error,
    search, setSearch,
    selectedRows, showBulkActions,
    handleCheckboxSelection,
    actions, actionsLoaded, isAdmin, approverVisibility,
    confirmModal, setConfirmModal,
    modalType, setModalType,
    formData, setFormData,
    isProcessing,
    isUnlockApprovalEnabled, unlockExpiryDisplay,
    filterType, 
    handleAssign, handleEdit, handleDelete, handleRelease,
    handleConfirmAction,
    handleBulkRelease, handleApproverConfig,
    handleBulkUnlockApproval, handleUnlockTimesheet,
    handleModalSubmit,
  } = useWorkforceTable(projectId, onRefresh);

  const columns = useMemo(
    () => workforceColumns(
      { isAdmin, isApprover: approverVisibility.isApprover, canModifyWorkforce: actions.canModifyWorkforce, actionsLoaded, onEdit: handleEdit, onDelete: handleDelete, onRelease: handleRelease },
      isProcessing
    ),
    [isAdmin, approverVisibility.isApprover, actions.canModifyWorkforce, actionsLoaded, isProcessing]
  );

  return (
    <div className="space-y-4">
      {/* <BreadCrumbs /> */}

      {/* Top bar */}
      <div className="flex justify-between items-center mb-4 relative">
        <div className="w-[40%]">
          <SearchInput value={search} onChange={setSearch} placeholder="Search workforce..." />
        </div>
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-gray-700 cursor-pointer hover:text-gray-900" />
          <FileText className="w-5 h-5 text-gray-700 cursor-pointer hover:text-gray-900" />
          <FileDown className="w-5 h-5 text-gray-700 cursor-pointer hover:text-gray-900" />
          {actionsLoaded && actions.canAssignWorkforce && (
            <AssignWorkforceButton onAssign={handleAssign} />
          )}
        </div>
      </div>

      {error && <p style={{ color: "red" }}>Error loading Workforce data</p>}

      {/* DataGrid */}
      <ServerDataGrid
        columns={columns}
        rows={sortedRows}
        rowCount={totalCount}
        getRowId={(row) => row.mappingId ?? row.id}        loading={isLoading || isFetching}
        paginationModel={paginationModel}
        onPaginationChange={setPaginationModel}
        pageSizeOptions={[10, 20, 30, 50]}
        sortModel={sortModel}
        onSortChange={setSortModel}
        filterModel={filterModel}
        onFilterChange={setFilterModel}
        checkBoxSelection={isAdmin}
        rowSelectionModel={rowSelectionModel}
        onCheckboxSelection={handleCheckboxSelection}
        isRowSelectable={(params: GridRowParams) => (params.row.status ?? "").toUpperCase() === "ACTIVE"}
        height={520}
        width="100%"
        mode={filterType}
        sx={{ "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 600 } }}
        rowHeight={46}
        columnHeaderHeight={45}
      />

      {/* Bulk Actions Panel */}
      {isAdmin && showBulkActions && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white rounded-2xl shadow-2xl border border-gray-200 px-6 py-4 z-50 animate-slide-up">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                {selectedRows.size}
              </div>
              <span className="text-sm font-medium text-gray-900">
                {selectedRows.size} Employee{selectedRows.size > 1 ? "s" : ""} Selected
              </span>
            </div>
            <div className="h-6 w-px bg-gray-300" />
            <div className="flex items-center gap-3">
              <button onClick={handleApproverConfig} disabled={isProcessing} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50">
                Approver Config
              </button>
              <button onClick={handleUnlockTimesheet} disabled={isProcessing} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50">
                Unlock Timesheet
              </button>
              <button onClick={handleBulkUnlockApproval} disabled={isProcessing || !isUnlockApprovalEnabled} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50">
                Unlock Approval
              </button>
              <button onClick={handleBulkRelease} disabled={isProcessing} className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg transition-all shadow-md disabled:opacity-50">
                {isProcessing ? "Releasing..." : "Release"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal (Delete / Release) */}
      {confirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className={`px-8 py-5 border-b flex items-center gap-3 ${confirmModal.type === "release" ? "bg-orange-50" : "bg-red-50"}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${confirmModal.type === "release" ? "bg-orange-100" : "bg-red-100"}`}>
                {confirmModal.type === "release" ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                )}
              </div>
              <h2 className="text-lg font-bold text-black-800">
                {confirmModal.type === "release" ? "Release Employee" : "Delete Employee"}
              </h2>
            </div>
            <div className="px-8 py-6">
              <p className="text-gray-700 text-sm leading-relaxed">
                {confirmModal.type === "release" ? (
                  <>Releasing <span className="font-semibold text-gray-900">{confirmModal.emp.employeeName || confirmModal.emp.employeeNumber}</span> will remove their access and stop time logging for the project. <span className="font-semibold text-gray-900">Are you sure?</span></>
                ) : (
                  <>Are you sure you want to permanently delete <span className="font-semibold text-gray-900">{confirmModal.emp.employeeName || confirmModal.emp.employeeNumber}</span>? This action cannot be undone.</>
                )}
              </p>
            </div>
            <div className="flex gap-3 px-8 pb-7">
              <button onClick={() => setConfirmModal(null)} disabled={isProcessing} className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-full hover:bg-gray-50 transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button onClick={handleConfirmAction} disabled={isProcessing} className="flex-1 px-6 py-3 text-white font-semibold rounded-full shadow-md transition-all disabled:opacity-50 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
                {isProcessing ? (confirmModal.type === "release" ? "Releasing..." : "Deleting...") : (confirmModal.type === "release" ? "Yes, Release" : "Yes, Delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unlock Modal */}
      {modalType && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up">
            <div className="px-8 py-6 border-b flex justify-between items-center bg-gray-50/50">
              <h2 className="text-xl font-bold text-gray-900">
                {modalType === "APPROVAL" ? "Approval Unlock" : "Timesheet Unlock"}
              </h2>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleModalSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Reason *</label>
                <div className="relative">
                  <select required className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                    <option value="">Select reason</option>
                    {UNLOCK_REASONS.map((reason) => <option key={reason} value={reason}>{reason}</option>)}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
              {formData.category === "Others" && (
                <input type="text" placeholder="Please Specify" required
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  value={formData.specify} onChange={(e) => setFormData({ ...formData, specify: e.target.value })} />
              )}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Comment *</label>
                <textarea required placeholder="Describe the reason..." rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-3.5 focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none"
                  value={formData.comment} onChange={(e) => setFormData({ ...formData, comment: e.target.value })} />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setModalType(null)} className="flex-1 px-6 py-3.5 border-2 border-blue-600 text-blue-600 font-bold rounded-full hover:bg-blue-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={isProcessing} className="flex-1 px-6 py-3.5 bg-gradient-to-r from-[#4F83B6] to-[#7E83CC] text-white font-bold rounded-full shadow-lg disabled:opacity-50">
                  {isProcessing ? "Unlocking..." : "Confirm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translate(-50%, 20px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
        .animate-slide-up { animation: slide-up 0.3s ease-out; }
      `}</style>
    </div>
  );
}
