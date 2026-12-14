import React, { useEffect, useRef, useMemo } from "react";
import { Fingerprint, ChevronDown, ChevronUp } from "lucide-react";
import Avatar from "./Avatar";
import { GridViewProps } from "../types/myTeamEntries.types";
import { MESSAGES } from "../constants/myTeamEntries.constants";

function formatHrs(n: number) {
  const hh = Math.floor(n);
  const mm = Math.round((n - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function minsToHHMM(mins: number) {
  const hh = Math.floor(mins / 60);
  const mm = Math.round(mins % 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function getTextColor(originalStatus?: string, slaExpired?: boolean): string {
  if (slaExpired) return "text-red-400 line-through";
  const status = (originalStatus || "").toUpperCase();
  if (
    status.endsWith("_APPROVED") ||
    status === "APPROVED" ||
    status === "FULLY_APPROVED"
  ) {
    return "text-green-600";
  }
  if (status.endsWith("_REJECTED") || status === "REJECTED") {
    return "text-red-500";
  }
  if (status.includes("PENDING")) {
    return "text-amber-500";
  }
  return "text-slate-600";
}

function getTotalColor(originalStatus?: string): string {
  const status = (originalStatus || "").toUpperCase();
  if (
    status.endsWith("_APPROVED") ||
    status === "APPROVED" ||
    status === "FULLY_APPROVED"
  ) {
    return "text-green-600 font-medium";
  }
  if (status.endsWith("_REJECTED") || status === "REJECTED") {
    return "text-red-500 font-medium";
  }
  return "text-amber-500 font-medium";
}

function sumHours(dayHours: any) {
  return Object.values(dayHours).reduce(
    (acc: number, v: any) => acc + (v?.hrs ?? 0),
    0,
  );
}

function GridView({
  dataset,
  expanded,
  onToggleExpand,
  selected,
  onToggleRowSelect,
  groupMode,
  selectedDays,
  onOpenTask,
  biometricData,
  timeOffData,
}: GridViewProps) {
  const { rows, days } = dataset;
  const contentScrollRef = useRef<HTMLDivElement>(null);
  const gridTemplateColumns = `460px repeat(${days.length}, 75px) 70px`;

  const getGroupKey = (row: any) => {
    if (groupMode === "PROJECT") {
      return row.projectName || "No Project";
    } else {
      return row.org || "Unknown Organization";
    }
  };

  const groups = useMemo(() => {
    const map = new Map();
    rows.forEach((row) => {
      const key = getGroupKey(row);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(row);
    });
    return Array.from(map.entries()).sort((a, b) =>
      String(a[0]).localeCompare(String(b[0])),
    );
  }, [rows, groupMode]);

  useEffect(() => {
    const contentEl = contentScrollRef.current;
    const headerEl = document.querySelector(".header-scroll");
    if (!contentEl || !headerEl) return;

    const handleContentScroll = () => {
      headerEl.scrollLeft = contentEl.scrollLeft;
    };
    const handleHeaderScroll = () => {
      contentEl.scrollLeft = headerEl.scrollLeft;
    };

    contentEl.addEventListener("scroll", handleContentScroll);
    headerEl.addEventListener("scroll", handleHeaderScroll);

    return () => {
      contentEl.removeEventListener("scroll", handleContentScroll);
      headerEl.removeEventListener("scroll", handleHeaderScroll);
    };
  }, []);

  if (rows.length === 0) {
    return (
      <div className="py-8 text-center text-slate-400 text-sm">
        {MESSAGES.NO_DATA}
      </div>
    );
  }

  return (
    <div
      ref={contentScrollRef}
      className="overflow-x-auto grid-content-scroll"
      style={{ scrollbarWidth: "thin" }}
    >
      <div className="min-w-max">
        {groups.map(([groupName, groupRows]) => (
          <div
            key={groupName}
            className="border-b border-slate-100 last:border-0"
          >
            <div className="sticky left-0 px-3 py-1.5 bg-slate-50 text-xs font-medium text-slate-600 border-b border-slate-100">
              {groupMode === "PROJECT" ? groupName : `Workforce: ${groupName}`}
            </div>

            {groupRows.map((row: any) => {
              const rowKey = `row:${row.employeeId}`;
              const isExpanded = !!expanded[row.employeeId];
              const total = sumHours(row.dayHours);
              const firstCellWithHours = Object.values(row.dayHours).find(
                (cell: any) => (cell?.hrs ?? 0) > 0,
              );
              const rowOriginalStatus = (firstCellWithHours as any)
                ?.originalStatus;
              const rowTotalColor = getTotalColor(rowOriginalStatus);

              return (
                <div
                  key={row.employeeId}
                  className={`${selected[rowKey] ? "bg-blue-50/50" : ""} hover:bg-slate-50/50 transition-colors`}
                >
                  <div
                    className="grid items-center px-2 py-1.5 border-b border-slate-50"
                    style={{ gridTemplateColumns }}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 pr-2">
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-500 shrink-0"
                        checked={!!selected[rowKey]}
                        onChange={() => onToggleRowSelect(row.employeeId)}
                      />
                      <button
                        onClick={() => onToggleExpand(row.employeeId)}
                        className="w-4 h-4 shrink-0 text-slate-400 hover:text-slate-600 flex items-center justify-center"
                      >
                        {isExpanded ? (
                          <ChevronUp size={12} />
                        ) : (
                          <ChevronDown size={12} />
                        )}
                      </button>
                      <Avatar name={row.employeeName} />
                      <div className="min-w-0 flex-1">
                        <div
                          className="text-xs font-medium text-slate-700 truncate"
                          title={row.employeeName}
                        >
                          {row.employeeName}
                        </div>
                        {groupMode === "PROJECT" && row.org && (
                          <div className="text-[10px] text-slate-400 truncate">
                            {row.org}
                          </div>
                        )}
                        {groupMode === "WORKFORCE" && row.projectName && (
                          <div className="text-[10px] text-slate-400 truncate">
                            {row.projectName}
                          </div>
                        )}
                      </div>
                    </div>

                    {days.map((d) => {
                      const cell = row.dayHours[d.dateISO] || {
                        hrs: 0,
                        originalStatus: "",
                        scan: "",
                        slaExpired: false,
                      };
                      const hrs = cell?.hrs ?? 0;
                      const isDaySelected =
                        selectedDays.size === 0 || selectedDays.has(d.dateISO);
                      const isSlaExpired = cell?.slaExpired === true;
                      const textColor = getTextColor(
                        cell?.originalStatus,
                        isSlaExpired,
                      );
                      const bioTime =
                        biometricData?.[row.employeeNumber]?.[d.dateISO];

                      return (
                        <div
                          key={d.dateISO}
                          className={`text-center px-1 py-0.5 ${isDaySelected ? "opacity-100" : "opacity-40"} ${isSlaExpired ? "bg-red-50 rounded" : ""}`}
                        >
                          <div
                            className={`text-xs font-mono ${hrs === 0 ? "text-slate-300" : textColor}`}
                          >
                            {formatHrs(hrs)}
                          </div>
                          {isSlaExpired && (
                            <div className="text-[8px] text-red-400 mt-0.5">
                              SLA Expired
                            </div>
                          )}
                          {bioTime &&
                            bioTime !== formatHrs(hrs) &&
                            !isSlaExpired && (
                              <div className="text-[8px] text-green-500 mt-0.5 flex items-center justify-center gap-0.5">
                                <Fingerprint size={6} />
                                <span>{bioTime}</span>
                              </div>
                            )}
                        </div>
                      );
                    })}

                    <div
                      className={`text-right pr-1 text-xs font-mono ${rowTotalColor}`}
                    >
                      {formatHrs(total)}
                    </div>
                  </div>

                  {isExpanded && row.taskRows?.length > 0 && (
                    <div className="ml-8 mr-2 mb-1.5 bg-slate-50/80 rounded p-2">
                      {row.taskRows.map((task: any, idx: number) => (
                        <div
                          key={task.id}
                          className={`flex items-center justify-between py-1 ${idx > 0 ? "border-t border-slate-100" : ""}`}
                        >
                          <button
                            onClick={() => onOpenTask(task.id)}
                            className="text-[10px] text-blue-500 hover:text-blue-600 underline text-left truncate max-w-[200px]"
                          >
                            {task.title}
                          </button>
                          <span className="text-[10px] font-mono text-slate-500 ml-2">
                            {minsToHHMM(task.totalMinutes)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export default GridView;
