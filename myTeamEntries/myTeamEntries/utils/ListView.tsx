
import React from "react";
import { ChevronDown, ChevronUp, Fingerprint } from "lucide-react";
import {
  ListViewProps,
  EmployeeRow,
  TaskRow,
  TaskDayCell,
} from "../types/myTeamEntries.types";
import { MESSAGES } from "../constants/myTeamEntries.constants";
import ViewToggleSwitch from "./ViewToggle";

function minsToHHMM(mins: number) {
  const hh = Math.floor(mins / 60);
  const mm = Math.round(mins % 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function formatHrs(n: number) {
  const hh = Math.floor(n);
  const mm = Math.round((n - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function getBackgroundColor(originalStatus?: string): string {
  const status = (originalStatus || "").toUpperCase();
  if (
    status.endsWith("_APPROVED") ||
    status === "APPROVED" ||
    status === "FULLY_APPROVED"
  ) {
    return "bg-green-50";
  }
  if (status.endsWith("_REJECTED") || status === "REJECTED") {
    return "bg-red-50";
  }
  if (status.includes("PENDING")) {
    return "bg-yellow-50";
  }
  return "";
}

function getTextColor(originalStatus?: string): string {
  const status = (originalStatus || "").toUpperCase();
  if (
    status.endsWith("_APPROVED") ||
    status === "APPROVED" ||
    status === "FULLY_APPROVED"
  ) {
    return "text-green-700 font-semibold";
  }
  if (status.endsWith("_REJECTED") || status === "REJECTED") {
    return "text-red-700 font-semibold";
  }
  if (status.includes("PENDING")) {
    return "text-yellow-700 font-semibold";
  }
  return "text-slate-800";
}

function ListView({
  dataset,
  selected,
  onToggleRowSelect,
  groupMode,
  setGroupMode,
  selectedDays,
  onOpenTask,
  biometricData,
  timeOffData,
  expanded = {},
  onToggleExpand = () => {},
}: ListViewProps) {
  const { rows, days } = dataset;
  if (rows.length === 0)
    return (
      <div className="py-12 text-center text-slate-500">{MESSAGES.NO_DATA}</div>
    );

  const visibleDays =
    selectedDays.size === 0
      ? days
      : days.filter((day) => selectedDays.has(day.dateISO));

  const getGroupName = (row: EmployeeRow) => {
    if (groupMode === "PROJECT") {
      return row.projectName || "No Project";
    }
    return null;
  };

  return (
    <div className="p-4 space-y-8 max-h-[calc(100vh-300px)] overflow-y-auto">
      {/* View Toggle Switch for List View */}
      <div className="sticky top-0 bg-white pb-3 z-10 border-b border-slate-200 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Group by:</span>
          <ViewToggleSwitch groupMode={groupMode} setGroupMode={setGroupMode} />
        </div>
      </div>

      {visibleDays.map((day) => {
        const dayRows = rows.filter((row: EmployeeRow) => {
          const cell = row.dayHours[day.dateISO];
          return cell && (cell.hrs ?? 0) > 0;
        });
        if (dayRows.length === 0) return null;

        return (
          <div key={day.dateISO} className="space-y-4">
            <div className="sticky top-12 bg-white pt-2 pb-2 z-10 border-b-2 border-slate-200">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-800">
                  {day.label}, {day.subLabel}
                </h3>
                {day.isToday && (
                  <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                    Today
                  </span>
                )}
              </div>
            </div>

            {groupMode === "PROJECT" ? (
              (() => {
                const groupMap = new Map<string, EmployeeRow[]>();
                dayRows.forEach((row: EmployeeRow) => {
                  const groupKey = row.projectName || "No Project";
                  if (!groupMap.has(groupKey)) groupMap.set(groupKey, []);
                  groupMap.get(groupKey)!.push(row);
                });
                return Array.from(groupMap.entries()).map(
                  ([groupName, groupRows]) => (
                    <div key={groupName} className="ml-2 space-y-3">
                      <div className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg inline-block">
                        {groupName}
                      </div>
                      {groupRows.map((row) =>
                        renderEmployeeCard(
                          row,
                          day,
                          expanded,
                          onToggleExpand,
                          selected,
                          onToggleRowSelect,
                          biometricData,
                          timeOffData,
                          onOpenTask,
                          groupMode,
                        ),
                      )}
                    </div>
                  ),
                );
              })()
            ) : (
              <div className="space-y-3">
                {dayRows.map((row) =>
                  renderEmployeeCard(
                    row,
                    day,
                    expanded,
                    onToggleExpand,
                    selected,
                    onToggleRowSelect,
                    biometricData,
                    timeOffData,
                    onOpenTask,
                    groupMode,
                  ),
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function renderEmployeeCard(
  row: EmployeeRow,
  day: any,
  expanded: Record<string, boolean>,
  onToggleExpand: (id: string) => void,
  selected: Record<string, boolean>,
  onToggleRowSelect: (id: string) => void,
  biometricData: any,
  timeOffData: any,
  onOpenTask: (taskId: string) => void,
  groupMode: "PROJECT" | "WORKFORCE",
) {
  const rowKey = `row:${row.employeeId}`;
  const isSelected = !!selected[rowKey];
  const isExpanded = !!expanded[row.employeeId];
  const cell = row.dayHours[day.dateISO];
  const hours = cell?.hrs ?? 0;
  const originalStatus = cell?.originalStatus;
  const bgColor = getBackgroundColor(originalStatus);
  const textColor = getTextColor(originalStatus);
  const bioTime = biometricData?.[row.employeeNumber]?.[day.dateISO];
  const dayTasks = (row.taskRows || []).filter((task: TaskRow) => {
    const taskCell = task.perDay[day.dateISO];
    return taskCell && (taskCell.minutes ?? 0) > 0;
  });

  return (
    <div
      key={row.employeeId}
      className={`ml-4 space-y-2 mb-4 rounded-lg transition-colors ${isSelected ? "bg-blue-50" : ""}`}
    >
      <div
        className={`flex items-center justify-between p-2 rounded-lg ${bgColor}`}
      >
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 accent-[#2E6AA5] shrink-0"
            checked={isSelected}
            onChange={() => onToggleRowSelect(row.employeeId)}
          />
          <button
            onClick={() => onToggleExpand(row.employeeId)}
            className="w-5 h-5 shrink-0 text-slate-500 hover:text-slate-700 flex items-center justify-center"
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <div>
            <div className="font-medium text-slate-800">{row.employeeName}</div>
            {groupMode === "WORKFORCE" && row.projectName && (
              <div className="text-xs text-slate-500">📁 {row.projectName}</div>
            )}
            {groupMode === "PROJECT" && row.org && (
              <div className="text-xs text-slate-500">{row.org}</div>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className={textColor}>{formatHrs(hours)}</div>
          {bioTime && bioTime !== formatHrs(hours) && (
            <div className="text-xs text-green-600">Bio: {bioTime}</div>
          )}
          {!bioTime && cell?.scan && (
            <div className="text-xs text-slate-400">Log: {cell.scan}</div>
          )}
          {timeOffData?.[row.employeeNumber]?.[day.dateISO] && (
            <div className="text-xs text-purple-600">
              🌴 PTO: {timeOffData[row.employeeNumber][day.dateISO]}h
            </div>
          )}
        </div>
      </div>

      {isExpanded && dayTasks.length > 0 && (
        <div className="ml-6 space-y-2 border-l-2 border-slate-200 pl-4 transition-all duration-200 ease-in-out">
          {dayTasks.map((task: TaskRow) => {
            const taskCell = task.perDay[day.dateISO] as TaskDayCell;
            const minutes = taskCell?.minutes ?? 0;
            return (
              <div
                key={task.id}
                className="flex items-start justify-between py-1 hover:bg-slate-50 rounded px-2"
              >
                <button
                  onClick={() => onOpenTask(task.id)}
                  className="text-sm text-blue-600 hover:text-blue-800 underline text-left flex-1"
                >
                  {task.title}
                </button>
                <span className="text-sm font-mono text-slate-600 ml-4">
                  {minsToHHMM(minutes)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ListView;
