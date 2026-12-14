import {
  ApprovalDataset,
  TimesheetDayViewDTO,
  TaskResponseDto,
  FilterOptionsResponse,
} from "../types/myTeamEntries.types";
import {
  API_ENDPOINTS,
  FALLBACK_ISSUE_TYPES,
  FALLBACK_ISSUE_IDS,
  FALLBACK_ISSUE_NAMES,
} from "../constants/myTeamEntries.constants";
import { TimeEntriesService } from "@/features/myApproval/services/myApproval.service";

function makeDateRangeDays(startDate: Date, endDate: Date) {
  const days: any[] = [];
  const currentDate = new Date(startDate);
  const today = new Date();
  const todayISO = today.toISOString().split("T")[0];
  while (currentDate <= endDate) {
    const dateISO = currentDate.toISOString().split("T")[0];
    days.push({
      dateISO,
      label: currentDate.toLocaleDateString(undefined, { weekday: "short" }),
      subLabel: `${currentDate.getDate().toString().padStart(2, "0")}, ${currentDate.toLocaleDateString(undefined, { month: "short" })}`,
      isToday: dateISO === todayISO,
      date: new Date(currentDate),
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return days;
}

function isWeekendISO(isoDate: string) {
  const d = new Date(isoDate + "T00:00:00");
  const day = d.getDay();
  return day === 0 || day === 6;
}

function enforceWeekendZero(dataset: ApprovalDataset): ApprovalDataset {
  const updatedRows = dataset.rows.map((row) => {
    const newDayHours: any = {};
    for (const [iso, cell] of Object.entries(row.dayHours)) {
      if (isWeekendISO(iso)) {
        newDayHours[iso] = {
          ...cell,
          hrs: 0,
          scan: "00:00",
          slaExpired: cell.slaExpired,
          slaEndTime: cell.slaEndTime,
        };
      } else {
        newDayHours[iso] = { ...cell, scan: cell.scan ?? "00:00" };
      }
    }
    return { ...row, dayHours: newDayHours };
  });
  return { ...dataset, rows: updatedRows };
}

function isPendingStatus(status?: string): boolean {
  if (!status) return false;
  const upperStatus = status.toUpperCase();
  const pendingStatuses = [
    "L2_PENDING_WITHAPPROVED",
    "L2_PENDING_WITHOUTAPPROVED",
    "L3_PENDING_WITHAPPROVED",
    "L3_PENDING_WITHOUTAPPROVED",
    "L4_PENDING_WITHAPPROVED",
    "L4_PENDING_WITHOUTAPPROVED",
    "L5_PENDING_WITHAPPROVED",
    "L5_PENDING_WITHOUTAPPROVED",
    "L2_PENDING",
    "PENDING",
  ];
  return pendingStatuses.includes(upperStatus);
}

function isRejectedStatus(status?: string): boolean {
  if (!status) return false;
  const upperStatus = status.toUpperCase();
  const rejectedStatuses = [
    "L1_REJECTED",
    "L2_REJECTED",
    "L3_REJECTED",
    "L4_REJECTED",
    "L5_REJECTED",
    "REJECTED",
  ];
  return rejectedStatuses.includes(upperStatus);
}

function getDisplayStatus(status?: string): string {
  if (!status) return "UNKNOWN";
  const upperStatus = status.toUpperCase();
  if (isPendingStatus(upperStatus)) return "PENDING";
  if (isRejectedStatus(upperStatus)) return "REJECTED";
  if (upperStatus === "FULLY_APPROVED" || upperStatus === "APPROVED")
    return "APPROVED";
  return status;
}

export function isTeamEntriesVisibleStatus(status?: string): boolean {
  if (!status) return false;
  const s = status.toUpperCase();
  if (/^L\d+_(APPROVED|REJECTED)$/.test(s)) return true;
  if (s.includes("PENDING")) return true;
  return false;
}

// Updated SLA check function
function isSlaExpiredForCurrentLevel(
  item: TimesheetDayViewDTO,
  currentLevel: number,
): { expired: boolean; slaEndTime: string | null } {
  const now = new Date();
  const nowUTC = new Date(now.toUTCString());

  console.log(`[SLA] ===== SLA CHECK =====`);
  console.log(`[SLA] Current UTC time: ${nowUTC.toISOString()}`);
  console.log(`[SLA] Employee: ${item.employeeId}`);
  console.log(`[SLA] Status: ${item.status}`);
  console.log(
    `[SLA] Current Approval Level from API: ${item.currentApprovalLevel}`,
  );

  let expired = false;
  let slaEndTime: string | null = null;

  // Determine which SLA level to check
  let levelToCheck = currentLevel;

  // For L1_APPROVED status, check L1 SLA (L1 approver can still reject)
  if (item.status === "L1_APPROVED") {
    levelToCheck = 1;
    console.log(`[SLA] Status is L1_APPROVED - Checking L1 SLA`);
  }

  console.log(`[SLA] Checking SLA for Level: ${levelToCheck}`);

  // Find SLA for the level we need to check
  if (item.approvalSlas && item.approvalSlas.length > 0) {
    const slaKey = `APPROVAL_L${levelToCheck}`;
    const slaEntry = item.approvalSlas.find((sla) => sla.type === slaKey);

    if (slaEntry && slaEntry.endTime) {
      const slaEnd = new Date(slaEntry.endTime);
      slaEndTime = slaEntry.endTime;
      const slaEndUTC = new Date(slaEnd.toUTCString());

      console.log(`[SLA] ${slaKey} end time: ${slaEntry.endTime}`);
      console.log(`[SLA] ${slaKey} end UTC: ${slaEndUTC.toISOString()}`);

      if (nowUTC.getTime() > slaEndUTC.getTime()) {
        console.log(`[SLA] ❌ ${slaKey} SLA EXPIRED`);
        expired = true;
      } else {
        const timeDiff = slaEndUTC.getTime() - nowUTC.getTime();
        const minutesLeft = timeDiff / (1000 * 60);
        console.log(
          `[SLA] ✅ ${slaKey} SLA active - ${minutesLeft.toFixed(0)} minutes remaining`,
        );
      }
    } else {
      console.log(`[SLA] ⚠️ No SLA found for ${slaKey}`);
    }
  } else {
    console.log(`[SLA] ⚠️ No approvalSlas array in response`);
  }

  // Check payroll SLA (overrides everything)
  if (item.payrollSla?.endTime) {
    const payrollEnd = new Date(item.payrollSla.endTime);
    const payrollEndUTC = new Date(payrollEnd.toUTCString());
    console.log(`[SLA] Payroll SLA end: ${item.payrollSla.endTime}`);

    if (nowUTC.getTime() > payrollEndUTC.getTime()) {
      console.log(`[SLA] ❌ Payroll SLA EXPIRED - Overriding`);
      expired = true;
    }
  }

  console.log(`[SLA] Final expired: ${expired}`);
  console.log(`[SLA] ====================`);

  return { expired, slaEndTime };
}

function extractEmployeeName(item: TimesheetDayViewDTO): string {
  if (item.employeeName && item.employeeName !== item.employeeId)
    return item.employeeName;
  return `Employee ${item.employeeId?.slice(-8) || "Unknown"}`;
}

async function buildApprovalDataset(
  items: TimesheetDayViewDTO[],
  fromISO: string,
  toISO: string,
): Promise<ApprovalDataset> {
  console.log(
    `[build] Building dataset for ${fromISO} to ${toISO}, items: ${items.length}`,
  );

  const startDate = new Date(fromISO);
  const endDate = new Date(toISO);
  const days = makeDateRangeDays(startDate, endDate);
  const daySet = new Set(days.map((d) => d.dateISO));
  const normalizeISO = (d: any) => d?.substring(0, 10) || "";

  const rangeItems = items.filter((x) => daySet.has(normalizeISO(x.logDate)));
  const relevantItems = rangeItems.filter((x) =>
    isTeamEntriesVisibleStatus(x.status),
  );
  console.log(
    `[build] After date filter: ${rangeItems.length}, after status: ${relevantItems.length}`,
  );

  const rowsMap = new Map<string, any>();
  const perEmployeeTaskMatrix = new Map<string, Map<string, any>>();

  for (const it of relevantItems) {
    const displayStatus = getDisplayStatus(it.status);
    const dateISO = normalizeISO(it.logDate);
    const hours = (it.totalMinutes ?? 0) / 60;

    // Determine which level to check for SLA
    let levelToCheck = it.currentApprovalLevel ?? 1;

    // For L1_APPROVED, check L1 SLA
    if (it.status === "L1_APPROVED") {
      levelToCheck = 1;
    }

    const { expired: slaExpired, slaEndTime } = isSlaExpiredForCurrentLevel(
      it,
      levelToCheck,
    );

    console.log(
      `[build] Employee: ${it.employeeId}, Status: ${it.status}, Level: ${levelToCheck}, SLA Expired: ${slaExpired}`,
    );

    let row = rowsMap.get(it.employeeId);
    if (!row) {
      let projectName = "No Project";
      if (it.issues && it.issues.length > 0) {
        const firstIssue = it.issues[0];
        if (
          firstIssue.projectName &&
          firstIssue.projectName !== "null" &&
          firstIssue.projectName !== "SYSTEM"
        )
          projectName = firstIssue.projectName;
      }
      row = {
        employeeId: it.employeeId,
        employeeName: extractEmployeeName(it),
        employeeNumber: it.employeeNumber ?? it.employeeId,
        org: it.org ?? "-",
        projectName,
        dayHours: {},
        dayIds: {},
        taskRows: [],
        currentApprovalLevel: it.currentApprovalLevel,
        approvalChain: it.approvalChain || [],
        approvalSlas: it.approvalSlas || [],
        approvers: it.approvers || [],
        hasExpiredSLA: slaExpired,
        slaEndTimeForCurrentLevel: slaEndTime,
      };
      rowsMap.set(it.employeeId, row);
    } else {
      if (slaExpired) {
        row.hasExpiredSLA = true;
      }
    }

    row.dayHours[dateISO] = {
      hrs: hours,
      status: displayStatus,
      originalStatus: it.status,
      scan: it.issues?.[0]?.logs?.[0]?.logTime ?? "00:00",
      backendLogDate: it.logDate,
      slaExpired,
      slaEndTime,
    };
    row.dayIds[dateISO] = it.id;

    if (it.issues) {
      let taskMap = perEmployeeTaskMatrix.get(it.employeeId);
      if (!taskMap) {
        taskMap = new Map();
        perEmployeeTaskMatrix.set(it.employeeId, taskMap);
      }
      for (const iss of it.issues) {
        const taskId = (iss.taskId ?? iss.issueId ?? "").toString();
        if (!taskId) continue;
        const title = iss.taskName
          ? `${taskId} – ${iss.taskName}`
          : `${taskId} – Task`;
        let trow = taskMap.get(taskId);
        if (!trow) {
          trow = { id: taskId, title, perDay: {}, totalMinutes: 0 };
          taskMap.set(taskId, trow);
        }
        if (!trow.perDay[dateISO])
          trow.perDay[dateISO] = { minutes: 0, entries: [] };
        trow.perDay[dateISO].minutes += iss.totalMinutes ?? 0;
        trow.totalMinutes += iss.totalMinutes ?? 0;
        iss.logs?.forEach((lg) => {
          trow.perDay[dateISO].entries.push({
            entryId: lg.entryId,
            minutes: lg.minutes ?? 0,
            logTime: lg.logTime,
          });
        });
      }
    }
  }

  rowsMap.forEach((row) => {
    days.forEach((d) => {
      if (!row.dayHours[d.dateISO]) {
        row.dayHours[d.dateISO] = {
          hrs: 0,
          scan: "00:00",
          slaExpired: false,
          slaEndTime: null,
        };
      }
    });
  });

  perEmployeeTaskMatrix.forEach((taskMap, empId) => {
    const row = rowsMap.get(empId);
    if (!row) return;
    row.taskRows = Array.from(taskMap.values()).map((tr) => {
      const perDay: Record<string, any> = {};
      days.forEach((d) => {
        perDay[d.dateISO] = tr.perDay[d.dateISO] ?? { minutes: 0, entries: [] };
      });
      return { ...tr, perDay };
    });
  });

  const result = enforceWeekendZero({
    startDate: fromISO,
    endDate: toISO,
    days,
    rows: Array.from(rowsMap.values()),
  });

  console.log(`[build] Final dataset - ${result.rows.length} rows`);
  return result;
}

export const myTeamEntriesService = {
  async fetchTeamEntriesByApprover(
    approverId: string,
    fromISO: string,
    toISO: string,
  ): Promise<ApprovalDataset> {
    const url = `${API_ENDPOINTS.TEAM_ENTRIES_APPROVALS}?approverId=${approverId}`;
    console.log(`[API] Fetching ${url}`);
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!response.ok)
      throw new Error((await response.text()) || "Failed to fetch");
    const data: TimesheetDayViewDTO[] = await response.json();
    console.log(`[API] Received ${data.length} records`);

    if (data.length > 0) {
      console.log(`[API] Sample data:`, {
        approvalSlas: data[0].approvalSlas,
        currentApprovalLevel: data[0].currentApprovalLevel,
        status: data[0].status,
        employeeId: data[0].employeeId,
      });
    }

    return await buildApprovalDataset(data, fromISO, toISO);
  },

  async completeApproval(
    requests: any[],
    approved: boolean,
    reason: string,
    approverId: string,
  ) {
    console.log("[API] Complete Approval Request:", {
      requests,
      approved,
      reason,
      approverId,
    });

    const pidRes = await fetch(API_ENDPOINTS.JBPM_LATEST_PIDS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requests),
    });

    if (!pidRes.ok) throw new Error("Failed to fetch workflow instances");

    const pidList = await pidRes.json();
    const pids = pidList.map((p: any) => p.pid).filter(Boolean);
    if (!pids.length) throw new Error("No active workflows");

    const completeRes = await fetch(API_ENDPOINTS.JBPM_COMPLETE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pids, approverId, approved, reason }),
    });

    if (!completeRes.ok) throw new Error("Approval failed");
    return await completeRes.json();
  },

  async fetchEmployeeInfo() {
    const response = await fetch(API_ENDPOINTS.EMPLOYEE_INFO);
    if (!response.ok)
      throw new Error(`Failed to fetch employee info: ${response.status}`);
    return response.json();
  },

  async fetchApprovalsByApprover(params: any) {
    return await TimeEntriesService.getApprovalsByApprover(params.employeeId);
  },

  async fetchTeamEntriesByEmployee(
    employeeId: string,
    fromISO: string,
    toISO: string,
  ): Promise<ApprovalDataset> {
    const url = `${API_ENDPOINTS.TEAM_ENTRIES_APPROVALS}?employeeId=${employeeId}`;
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
    if (!response.ok)
      throw new Error(
        (await response.text()) || "Failed to fetch Team Entries",
      );
    const data: TimesheetDayViewDTO[] = await response.json();
    return await buildApprovalDataset(data, fromISO, toISO);
  },

  async completeL2Approval(
    entryIds: string[],
    approved: boolean,
    reason: string,
  ) {
    const response = await fetch(API_ENDPOINTS.L2_APPROVAL_COMPLETE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ entryIds, approved, reason }),
    });
    if (!response.ok) {
      const msg = await response.text().catch(() => "");
      throw new Error(
        `POST /approval/l2/complete failed: ${response.status} ${msg}`,
      );
    }
    return response.json();
  },

  async bulkSetStatus(ids: string[], status: "APPROVED" | "REJECTED") {
    await TimeEntriesService.bulkSetStatus(ids, status);
  },

  async fetchFilterOptions(employeeId: string): Promise<FilterOptionsResponse> {
    if (!employeeId) return this.getFallbackFilterOptions();
    try {
      const url = `${API_ENDPOINTS.TASKS_BY_EMPLOYEE}?employeeId=${employeeId}`;
      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) return this.getFallbackFilterOptions();
      const tasks: TaskResponseDto[] = await response.json();
      const issueTypes = [
        ...new Set(tasks.map((t) => t.taskTypeId).filter(Boolean)),
      ];
      const issueIds = [...new Set(tasks.map((t) => t.taskId).filter(Boolean))];
      const issueNames = [
        ...new Set(tasks.map((t) => t.taskName).filter(Boolean)),
      ];
      return {
        issueTypes: issueTypes.length ? issueTypes : FALLBACK_ISSUE_TYPES,
        issueIds: issueIds.length ? issueIds : FALLBACK_ISSUE_IDS,
        issueNames: issueNames.length ? issueNames : FALLBACK_ISSUE_NAMES,
      };
    } catch {
      return this.getFallbackFilterOptions();
    }
  },

  getFallbackFilterOptions(): FilterOptionsResponse {
    return {
      issueTypes: FALLBACK_ISSUE_TYPES,
      issueIds: FALLBACK_ISSUE_IDS,
      issueNames: FALLBACK_ISSUE_NAMES,
    };
  },
};
