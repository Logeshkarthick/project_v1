"use client";
import React from "react";
import { LayoutGrid, List, SlidersHorizontal } from "lucide-react";
import HeaderDaysBar from "../utils/HeaderDayBar";
import GridView from "../utils/GridView";
import ListView from "../utils/ListView";
import ConfirmDialog from "../utils/ConfirmDialog";
import AdvancedFilterPanel from "../utils/AdvancedFilterPanel";
import DateRangePicker from "../utils/DateRangePicker";
import ViewToggleSwitch from "../utils/ViewToggle";
import {
  ApprovalDataset,
  AdvancedFilters,
  DateRange,
  MyTeamEntriesProps,
} from "../types/myTeamEntries.types";
import { MESSAGES } from "../constants/myTeamEntries.constants";

function MyTeamEntries({
  viewMode,
  setViewMode,
  groupMode,
  setGroupMode,
  dateRange,
  selectedDays,
  loading,
  data,
  filteredData,
  expanded,
  onToggleExpand,
  selected,
  onToggleRowSelect,
  onToggleTaskSelect,
  onClearSelection,
  onApprove,
  onReject,
  onConfirm,
  onCancelConfirm,
  onActionReasonChange,
  onOpenFilters,
  onCloseFilters,
  onApplyFilters,
  onResetFilters,
  onOpenTask,
  onRetry,
  biometricData,
  timeOffData,
  confirmOpen,
  actionReason,
  error,
  advancedFilters,
  selectedItemCount,
  selectedDaysCount,
  anythingSelected,
  onDateRangeChange,
  onToggleDay,
  onClearDaySelection,
  isSlaExpiredForSelection,
}: MyTeamEntriesProps) {
  const areButtonsDisabled = !anythingSelected;

  console.log("[Component] Button State:", {
    anythingSelected,
    isSlaExpiredForSelection,
    areButtonsDisabled,
    selectedItemCount,
  });

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F8F9FC]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3" />
          <div className="text-sm text-slate-500">{MESSAGES.LOADING}</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F8F9FC]">
        <div className="text-center text-red-500">
          <div className="text-base font-medium">⚠️ Failed to load data</div>
          <div className="text-xs mt-1">{error}</div>
          <button
            onClick={onRetry}
            className="mt-3 px-3 py-1.5 bg-blue-500 text-white text-sm rounded-md"
          >
            {MESSAGES.RETRY}
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const displayData = filteredData ?? data;
  const isApproveAction = confirmOpen?.action === "APPROVE";
  const isRejectAction = confirmOpen?.action === "REJECT";

  return (
    <div className="min-h-screen bg-[#F8F9FC]">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="px-5 py-2.5">
          <div className="flex items-center justify-between">
            <div />
            <div className="flex items-center gap-2">
              <DateRangePicker
                onRangeChange={onDateRangeChange}
                currentRange={dateRange}
              />
              <button
                onClick={onOpenFilters}
                className={`relative flex items-center justify-center h-8 w-8 rounded-md border transition-colors ${
                  advancedFilters.isActive
                    ? "border-blue-400 bg-blue-50 text-blue-500"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-500"
                }`}
                title="Advanced Filters"
              >
                <SlidersHorizontal size={14} />
                {advancedFilters.isActive && (
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
                )}
              </button>
              <div className="flex rounded-md overflow-hidden border border-slate-200 bg-white">
                <button
                  onClick={() => setViewMode("GRID")}
                  className={`h-8 w-8 flex items-center justify-center transition-colors ${
                    viewMode === "GRID"
                      ? "bg-blue-500 text-white"
                      : "hover:bg-slate-50 text-slate-500"
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  onClick={() => setViewMode("LIST")}
                  className={`h-8 w-8 flex items-center justify-center transition-colors ${
                    viewMode === "LIST"
                      ? "bg-blue-500 text-white"
                      : "hover:bg-slate-50 text-slate-500"
                  }`}
                  title="List View"
                >
                  <List size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="py-1">
        {displayData?.rows.length === 0 ? (
          <div className="h-80 flex items-center justify-center text-slate-400">
            <div className="text-center">
              <div className="text-5xl mb-3">📋</div>
              <div className="text-base font-medium mb-1">
                {MESSAGES.NO_FILTER_RESULTS}
              </div>
              <div className="text-xs">{MESSAGES.ADJUST_FILTERS}</div>
              {advancedFilters.isActive && (
                <button
                  onClick={onResetFilters}
                  className="mt-3 px-3 py-1.5 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600"
                >
                  {MESSAGES.CLEAR_FILTERS}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
            {viewMode === "GRID" && (
              <HeaderDaysBar
                days={displayData.days}
                selectedDays={selectedDays}
                onToggleDay={onToggleDay}
                onClear={onClearDaySelection}
                groupMode={groupMode}
                setGroupMode={setGroupMode}
              />
            )}
            <div
              className="overflow-x-auto"
              style={{
                maxHeight: "calc(100vh - 280px)",
                overflowY: "auto",
                scrollbarWidth: "thin",
              }}
            >
              {viewMode === "GRID" ? (
                <GridView
                  dataset={displayData}
                  expanded={expanded}
                  onToggleExpand={onToggleExpand}
                  selected={selected}
                  onToggleRowSelect={onToggleRowSelect}
                  onToggleTaskSelect={onToggleTaskSelect}
                  groupMode={groupMode}
                  selectedDays={selectedDays}
                  onOpenTask={onOpenTask}
                  biometricData={biometricData}
                  timeOffData={timeOffData}
                />
              ) : (
                <ListView
                  dataset={displayData}
                  selected={selected}
                  onToggleRowSelect={onToggleRowSelect}
                  onToggleTaskSelect={onToggleTaskSelect}
                  groupMode={groupMode}
                  setGroupMode={setGroupMode}
                  selectedDays={selectedDays}
                  onOpenTask={onOpenTask}
                  biometricData={biometricData}
                  timeOffData={timeOffData}
                  expanded={expanded}
                  onToggleExpand={onToggleExpand}
                />
              )}
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs text-slate-500">Approved</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs text-slate-500">Rejected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
              <span className="text-xs text-slate-500">Pending</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-xs text-slate-400">
              {selectedDaysCount > 0 && (
                <span className="mr-2 bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded text-xs">
                  {selectedDaysCount}d
                </span>
              )}
              {selectedItemCount > 0 ? (
                <span className="bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded text-xs">
                  {selectedItemCount} item{selectedItemCount !== 1 ? "s" : ""}
                </span>
              ) : (
                "Select items"
              )}
            </div>

            <button
              onClick={onReject}
              disabled={areButtonsDisabled}
              title={
                isSlaExpiredForSelection
                  ? "Approval SLA has expired for selected items. No further actions are allowed."
                  : !anythingSelected
                    ? "Select authorized items with active SLA to approve/reject"
                    : ""
              }
              className="px-5 py-1 rounded-full border border-blue-400 text-blue-500 bg-white hover:bg-blue-50 text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Reject
            </button>

            <button
              onClick={onApprove}
              disabled={areButtonsDisabled}
              title={
                isSlaExpiredForSelection
                  ? "Approval SLA has expired for selected items. No further actions are allowed."
                  : !anythingSelected
                    ? "Select authorized items with active SLA to approve/reject"
                    : ""
              }
              className="px-5 py-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-400 text-white hover:from-blue-600 hover:to-indigo-500 text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Approve
            </button>
          </div>
        </div>
      </div>

      {isApproveAction && (
        <ConfirmDialog
          open
          title="Approve Timesheets"
          message="Are you sure you want to approve the selected timesheets?"
          cancelLabel="Cancel"
          confirmLabel="Approve"
          onCancel={onCancelConfirm}
          onConfirm={onConfirm}
          showReason={false}
        />
      )}

      {isRejectAction && (
        <ConfirmDialog
          open
          title="Reject Timesheets"
          message="Are you sure you want to reject the selected timesheets?"
          cancelLabel="Cancel"
          confirmLabel="Reject"
          onCancel={onCancelConfirm}
          onConfirm={onConfirm}
          showReason
          reason={actionReason}
          onReasonChange={onActionReasonChange}
        />
      )}

      <AdvancedFilterPanel
        isOpen={advancedFilters.isOpen}
        onClose={onCloseFilters}
        onApply={onApplyFilters}
        onReset={onResetFilters}
        initialFilters={advancedFilters.filters}
        initialSortBy={advancedFilters.sortBy}
        initialSortDirection={advancedFilters.sortDirection}
        projects={
          data?.rows
            .map((r) => r.projectName)
            .filter((p): p is string => !!p) ?? []
        }
        workforce={data?.rows.map((r) => r.employeeName) ?? []}
      />
    </div>
  );
}

export default MyTeamEntries;
