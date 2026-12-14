"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { showToast } from "@/shared/Toast/toast";
import MyTeamEntries from "../components/MyTeamEntriesComponents";
import { myTeamEntriesService } from "../services/myTeamEntriesService";
import { biometricService } from "../services/biometricService";
import {
  ApprovalDataset,
  FilterOptions,
  SortOption,
  DateRange,
  AdvancedFilters,
  BiometricTimeMap,
  EmployeeRow,
  SLADetails,
} from "../types/myTeamEntries.types";
import { MESSAGES } from "../constants/myTeamEntries.constants";
import { RootState } from "@/redux/store";

// Fixed Authorization Function
function isApproverAuthorized(row: EmployeeRow, approverId: string): boolean {
  if (!approverId) {
    console.log("[Auth] No approverId provided");
    return false;
  }

  const firstCell = Object.values(row.dayHours)[0];
  const status = firstCell?.originalStatus || "";

  console.log("[Auth] ===== AUTHORIZATION CHECK =====");
  console.log("[Auth] Employee:", row.employeeName);
  console.log("[Auth] Status:", status);
  console.log(
    "[Auth] Current Approval Level from row:",
    row.currentApprovalLevel,
  );
  console.log("[Auth] Approver ID:", approverId);
  console.log("[Auth] Approval Chain:", row.approvalChain);
  console.log("[Auth] Approvers Array:", row.approvers);

  // For L1_APPROVED status - L1 approver should be authorized to reject
  if (status === "L1_APPROVED") {
    console.log("[Auth] L1_APPROVED status detected - checking L1 approver");

    // Check approvalChain for L1 approver
    if (
      row.approvalChain &&
      Array.isArray(row.approvalChain) &&
      row.approvalChain.length > 0
    ) {
      // Handle both object and string format
      let l1ApproverId = null;

      if (typeof row.approvalChain[0] === "object") {
        const l1Approver = row.approvalChain.find((c: any) => c.level === 1);
        l1ApproverId = l1Approver?.approverEmployeeId;
      } else {
        // If approvalChain is array of strings, check if first element matches
        l1ApproverId = row.approvalChain[0];
      }

      if (l1ApproverId === approverId) {
        console.log(
          "[Auth] ✅ L1 approver authorized for L1_APPROVED timesheet",
        );
        return true;
      }
    }

    // Check via approvers array
    if (
      row.approvers &&
      Array.isArray(row.approvers) &&
      row.approvers.length > 0
    ) {
      const isL1Approver = row.approvers.some(
        (a: any) =>
          a === approverId ||
          a.approverId === approverId ||
          a.primaryEmployeeId === approverId,
      );
      if (isL1Approver) {
        console.log("[Auth] ✅ L1 approver found in approvers array");
        return true;
      }
    }
  }

  // For L2_APPROVED status - L2 approver should be authorized
  if (status === "L2_APPROVED") {
    console.log("[Auth] L2_APPROVED status detected - checking L2 approver");

    if (
      row.approvalChain &&
      Array.isArray(row.approvalChain) &&
      row.approvalChain.length > 1
    ) {
      let l2ApproverId = null;

      if (typeof row.approvalChain[0] === "object") {
        const l2Approver = row.approvalChain.find((c: any) => c.level === 2);
        l2ApproverId = l2Approver?.approverEmployeeId;
      } else {
        l2ApproverId = row.approvalChain[1];
      }

      if (l2ApproverId === approverId) {
        console.log(
          "[Auth] ✅ L2 approver authorized for L2_APPROVED timesheet",
        );
        return true;
      }
    }
  }

  // For PENDING status - check current level
  if (
    row.currentApprovalLevel &&
    row.approvalChain &&
    Array.isArray(row.approvalChain) &&
    row.approvalChain.length > 0
  ) {
    const level = row.currentApprovalLevel;
    let levelApproverId = null;

    if (typeof row.approvalChain[0] === "object") {
      const levelStep = row.approvalChain.find((c: any) => c.level === level);
      levelApproverId = levelStep?.approverEmployeeId;
    } else {
      levelApproverId = row.approvalChain[level - 1];
    }

    if (levelApproverId === approverId) {
      console.log(`[Auth] ✅ Authorized for current level ${level}`);
      return true;
    }
  }

  // Check approvers array as fallback
  if (
    row.approvers &&
    Array.isArray(row.approvers) &&
    row.approvers.length > 0
  ) {
    const isAuthorized = row.approvers.some(
      (a: any) =>
        a === approverId ||
        a.approverId === approverId ||
        a.primaryEmployeeId === approverId,
    );
    if (isAuthorized) {
      console.log("[Auth] ✅ Authorized via approvers array");
      return true;
    }
  }

  console.log("[Auth] ❌ NOT authorized");
  return false;
}

function MyTeamEntriesContainer({
  onCountChange,
}: {
  onCountChange?: (n: number) => void;
}) {
  const approverId = useSelector(
    (state: RootState) => state.auth.user?.employeeId,
  );
  const [viewMode, setViewMode] = useState<"GRID" | "LIST">("GRID");
  const [groupMode, setGroupMode] = useState<"PROJECT" | "WORKFORCE">(
    "PROJECT",
  );
  const [dateRange, setDateRange] = useState<DateRange>(() => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
      label: "thisWeek",
    };
  });
  const [selectedDays, setSelectedDays] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ApprovalDataset | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [confirmOpen, setConfirmOpen] = useState<null | {
    action: "APPROVE" | "REJECT";
  }>(null);
  const [actionReason, setActionReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [biometricData, setBiometricData] = useState<BiometricTimeMap>({});
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters>({
    isOpen: false,
    filters: {
      projects: [],
      workforce: [],
      issueTypes: [],
      issueIds: [],
      issueNames: [],
      plannedIssue: null,
      statuses: {
        unApproved: false,
        approved: false,
        rejected: false,
        lessTimeEntry: false,
      },
    },
    sortBy: null,
    sortDirection: "asc",
    isActive: false,
  });
  const [filteredData, setFilteredData] = useState<ApprovalDataset | null>(
    null,
  );

  const selectedItemCount = Object.values(selected).filter(Boolean).length;
  const selectedDaysCount = selectedDays.size;

  useEffect(() => {
    if (!approverId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    myTeamEntriesService
      .fetchTeamEntriesByApprover(
        approverId,
        dateRange.startDate,
        dateRange.endDate,
      )
      .then((resp) => {
        console.log("[Data Loaded] Rows:", resp.rows.length);
        if (resp.rows.length > 0) {
          console.log("[Data Loaded] First row:", {
            employeeName: resp.rows[0].employeeName,
            currentApprovalLevel: resp.rows[0].currentApprovalLevel,
            approvalChain: resp.rows[0].approvalChain,
            approvers: resp.rows[0].approvers,
          });
        }
        setData(resp);
        onCountChange?.(resp.rows.length);
      })
      .catch((err) => {
        setError(err.message || "Failed to load data");
        showToast("error", err.message || "Failed to load data");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [approverId, dateRange, onCountChange]);

  useEffect(() => {
    if (data && data.rows.length && data.days.length) {
      const loadBio = async () => {
        const employeeNumbers = [
          ...new Set(data.rows.map((e) => e.employeeNumber).filter(Boolean)),
        ];
        const bioMap: BiometricTimeMap = {};
        await Promise.all(
          employeeNumbers.map(async (empNo) => {
            try {
              const entries =
                await biometricService.getTimeEntriesByEmployeeNumber(empNo);
              if (Array.isArray(entries)) {
                entries.forEach((entry: any) => {
                  const workTime = entry.workTimeHHMM;
                  const procDate = entry.processDate?.slice(0, 10);
                  if (workTime && procDate) {
                    if (!bioMap[empNo]) bioMap[empNo] = {};
                    bioMap[empNo][procDate] = workTime;
                  }
                });
              }
            } catch (err) {}
          }),
        );
        setBiometricData(bioMap);
      };
      loadBio();
    }
  }, [data]);

  const applyFilters = useCallback(
    (originalData: ApprovalDataset, filters: FilterOptions) => {
      if (!originalData) return null;
      let filteredRows = [...originalData.rows];
      if (filters.workforce.length > 0) {
        filteredRows = filteredRows.filter((row) =>
          filters.workforce.some((name) =>
            row.employeeName?.toLowerCase().includes(name.toLowerCase()),
          ),
        );
      }
      if (filters.projects.length > 0) {
        filteredRows = filteredRows.filter((row) =>
          filters.projects.some((p) =>
            row.projectName?.toLowerCase().includes(p.toLowerCase()),
          ),
        );
      }
      const activeStatuses = Object.entries(filters.statuses)
        .filter(([, v]) => v)
        .map(([k]) => k);
      if (activeStatuses.length > 0) {
        filteredRows = filteredRows
          .map((row) => {
            const filteredDayHours: typeof row.dayHours = {};
            for (const [iso, cell] of Object.entries(row.dayHours)) {
              let include = false;
              const orig = cell.originalStatus?.toUpperCase() || "";
              const hrs = cell.hrs || 0;
              if (
                activeStatuses.includes("approved") &&
                orig.includes("APPROVED")
              )
                include = true;
              if (
                activeStatuses.includes("rejected") &&
                orig.includes("REJECTED")
              )
                include = true;
              if (
                activeStatuses.includes("unApproved") &&
                orig.includes("PENDING")
              )
                include = true;
              if (
                activeStatuses.includes("lessTimeEntry") &&
                hrs > 0 &&
                hrs < 8
              )
                include = true;
              if (include) filteredDayHours[iso] = cell;
            }
            return { ...row, dayHours: filteredDayHours };
          })
          .filter((row) => Object.keys(row.dayHours).length > 0);
      }
      return { ...originalData, rows: filteredRows };
    },
    [],
  );

  useEffect(() => {
    if (data) {
      setFilteredData(applyFilters(data, advancedFilters.filters));
    }
  }, [data, advancedFilters.filters, applyFilters]);

  const handleDateRangeChange = (range: DateRange) => setDateRange(range);
  const handleOpenFilters = () =>
    setAdvancedFilters((prev) => ({ ...prev, isOpen: true }));
  const handleCloseFilters = () =>
    setAdvancedFilters((prev) => ({ ...prev, isOpen: false }));
  const handleApplyFilters = (
    filters: FilterOptions,
    sortBy: SortOption | null,
    sortDirection: "asc" | "desc",
  ) => {
    setAdvancedFilters((prev) => ({
      ...prev,
      filters,
      sortBy,
      sortDirection,
      isActive: true,
      isOpen: false,
    }));
  };
  const handleResetFilters = () => {
    setAdvancedFilters({
      isOpen: false,
      filters: {
        projects: [],
        workforce: [],
        issueTypes: [],
        issueIds: [],
        issueNames: [],
        plannedIssue: null,
        statuses: {
          unApproved: false,
          approved: false,
          rejected: false,
          lessTimeEntry: false,
        },
      },
      sortBy: null,
      sortDirection: "asc",
      isActive: false,
    });
  };
  const toggleExpand = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  const toggleRowSelect = (id: string) =>
    setSelected((prev) => ({ ...prev, [`row:${id}`]: !prev[`row:${id}`] }));
  const toggleTaskSelect = (empId: string, taskId: string) =>
    setSelected((prev) => ({
      ...prev,
      [`task:${empId}:${taskId}`]: !prev[`task:${empId}:${taskId}`],
    }));
  const clearSelection = () => {
    setSelected({});
    setSelectedDays(new Set());
  };
  const onApprove = () => setConfirmOpen({ action: "APPROVE" });
  const onReject = () => {
    setActionReason("");
    setConfirmOpen({ action: "REJECT" });
  };

  const getSelectedItemsSLADetails = useCallback((): {
    hasExpiredSLA: boolean;
    allSLAExpired: boolean;
    slaDetails: SLADetails[];
  } => {
    if (!data || selectedItemCount === 0) {
      return { hasExpiredSLA: false, allSLAExpired: false, slaDetails: [] };
    }

    const selectedRows = data.rows.filter(
      (row) => selected[`row:${row.employeeId}`] === true,
    );
    let hasExpiredSLA = false;
    let allSLAExpired = true;
    const slaDetails: SLADetails[] = [];

    for (const row of selectedRows) {
      const selectedDateISOs =
        selectedDays.size > 0
          ? Array.from(selectedDays)
          : Object.keys(row.dayHours);
      for (const dateISO of selectedDateISOs) {
        const dayCell = row.dayHours[dateISO];
        if (dayCell && dayCell.hrs > 0) {
          const isExpired = dayCell.slaExpired === true;
          if (isExpired) {
            hasExpiredSLA = true;
          } else {
            allSLAExpired = false;
          }
          slaDetails.push({
            employeeId: row.employeeId,
            employeeName: row.employeeName,
            date: dateISO,
            slaExpired: isExpired,
            slaEndTime: dayCell.slaEndTime,
          });
        }
      }
    }
    return { hasExpiredSLA, allSLAExpired, slaDetails };
  }, [data, selected, selectedDays, selectedItemCount]);

  const handleConfirm = async () => {
    if (!confirmOpen || !data || !approverId) return;
    const isApprove = confirmOpen.action === "APPROVE";
    if (!isApprove && !actionReason.trim()) {
      showToast("error", "Please provide a reason for rejection");
      return;
    }

    const selectedRows = data.rows.filter(
      (row) => selected[`row:${row.employeeId}`] === true,
    );
    if (selectedRows.length === 0) {
      setConfirmOpen(null);
      return;
    }

    const { hasExpiredSLA } = getSelectedItemsSLADetails();
    if (hasExpiredSLA) {
      showToast(
        "error",
        "Cannot perform action: SLA has expired for selected items",
      );
      setConfirmOpen(null);
      return;
    }

    for (const row of selectedRows) {
      if (!isApproverAuthorized(row, approverId)) {
        showToast(
          "error",
          `You are not authorized to approve/reject ${row.employeeName}`,
        );
        setConfirmOpen(null);
        return;
      }
    }

    const empDateMap = new Map<string, Set<string>>();
    for (const row of selectedRows) {
      const logDates = Object.entries(row.dayHours)
        .filter(([, cell]) => (cell?.hrs ?? 0) > 0 && cell?.backendLogDate)
        .map(([, cell]) => cell!.backendLogDate!.substring(0, 10));
      if (logDates.length === 0) continue;
      if (!empDateMap.has(row.employeeId))
        empDateMap.set(row.employeeId, new Set());
      logDates.forEach((d) => empDateMap.get(row.employeeId)!.add(d));
    }

    const requests = Array.from(empDateMap.entries()).map(
      ([employeeId, dates]) => ({
        employeeId,
        logDates: Array.from(dates),
      }),
    );

    try {
      setLoading(true);
      await myTeamEntriesService.completeApproval(
        requests,
        isApprove,
        isApprove ? "Approved" : actionReason,
        approverId,
      );
      showToast(
        "success",
        isApprove ? MESSAGES.APPROVE_SUCCESS : MESSAGES.REJECT_SUCCESS,
      );
      setConfirmOpen(null);
      clearSelection();
      const refreshed = await myTeamEntriesService.fetchTeamEntriesByApprover(
        approverId,
        dateRange.startDate,
        dateRange.endDate,
      );
      setData(refreshed);
    } catch (e: any) {
      console.error(e);
      showToast(
        "error",
        e.message ||
          (isApprove ? MESSAGES.APPROVE_ERROR : MESSAGES.REJECT_ERROR),
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (iso: string) =>
    setSelectedDays((prev) => {
      const next = new Set(prev);
      next.has(iso) ? next.delete(iso) : next.add(iso);
      return next;
    });
  const clearDaySelection = () => setSelectedDays(new Set());
  const openTaskEffort = (taskId: string) => console.log("Open task", taskId);

  const selectedRowsData = useMemo(() => {
    if (!data) return [];
    return data.rows.filter(
      (row) => selected[`row:${row.employeeId}`] === true,
    );
  }, [data, selected]);

  const hasAuthorization = selectedRowsData.some((row) =>
    isApproverAuthorized(row, approverId || ""),
  );
  const { hasExpiredSLA } = getSelectedItemsSLADetails();
  const canPerformAction =
    selectedItemCount > 0 && hasAuthorization && !hasExpiredSLA;
  const anythingSelected = canPerformAction;
  const isSlaExpiredForSelection = hasExpiredSLA;

  console.log("[Component] Button State:", {
    selectedItemCount,
    selectedRowsCount: selectedRowsData.length,
    hasAuthorization,
    hasExpiredSLA,
    canPerformAction,
    anythingSelected,
    isSlaExpiredForSelection,
    approverId,
  });

  if (!approverId)
    return <div className="p-8 text-center">Loading user...</div>;
  if (loading)
    return <div className="p-8 text-center">Loading timesheets...</div>;
  if (error)
    return <div className="p-8 text-center text-red-600">Error: {error}</div>;
  if (!data) return <div className="p-8 text-center">No data available</div>;

  return (
    <MyTeamEntries
      viewMode={viewMode}
      setViewMode={setViewMode}
      groupMode={groupMode}
      setGroupMode={setGroupMode}
      dateRange={dateRange}
      selectedDays={selectedDays}
      loading={loading}
      data={data}
      filteredData={filteredData}
      expanded={expanded}
      onToggleExpand={toggleExpand}
      selected={selected}
      onToggleRowSelect={toggleRowSelect}
      onToggleTaskSelect={toggleTaskSelect}
      onClearSelection={clearSelection}
      onApprove={onApprove}
      onReject={onReject}
      onConfirm={handleConfirm}
      onCancelConfirm={() => setConfirmOpen(null)}
      onActionReasonChange={setActionReason}
      onOpenFilters={handleOpenFilters}
      onCloseFilters={handleCloseFilters}
      onApplyFilters={handleApplyFilters}
      onResetFilters={handleResetFilters}
      onOpenTask={openTaskEffort}
      onRetry={() => window.location.reload()}
      biometricData={biometricData}
      timeOffData={undefined}
      confirmOpen={confirmOpen}
      actionReason={actionReason}
      error={error}
      advancedFilters={advancedFilters}
      selectedItemCount={selectedItemCount}
      selectedDaysCount={selectedDaysCount}
      anythingSelected={anythingSelected}
      onDateRangeChange={handleDateRangeChange}
      onToggleDay={toggleDay}
      onClearDaySelection={clearDaySelection}
      isSlaExpiredForSelection={isSlaExpiredForSelection}
    />
  );
}

export default MyTeamEntriesContainer;
