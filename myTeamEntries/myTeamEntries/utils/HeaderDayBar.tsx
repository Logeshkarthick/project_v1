import React, { useEffect, useRef } from "react";
import CalendarDayCardSmall from "./CalendarDayCardSmall";
import { HeaderDaysBarProps } from "../types/myTeamEntries.types";
import ViewToggleSwitch from "./ViewToggle";

function HeaderDaysBar({
  days,
  selectedDays,
  onToggleDay,
  onClear,
  groupMode,
  setGroupMode,
}: HeaderDaysBarProps) {
  const headerScrollRef = useRef<HTMLDivElement>(null);
  // Same grid template as GridView - 260px for employee, 75px per day, 70px for total
  const gridTemplateColumns = `280px repeat(${days.length}, 75px) 70px`;

  useEffect(() => {
    const headerEl = headerScrollRef.current;
    const contentEl = document.querySelector(".grid-content-scroll");
    if (!headerEl || !contentEl) return;

    const handleHeaderScroll = () => {
      if (contentEl) contentEl.scrollLeft = headerEl.scrollLeft;
    };
    const handleContentScroll = () => {
      if (headerEl) headerEl.scrollLeft = contentEl.scrollLeft;
    };

    headerEl.addEventListener("scroll", handleHeaderScroll);
    contentEl.addEventListener("scroll", handleContentScroll);

    return () => {
      headerEl.removeEventListener("scroll", handleHeaderScroll);
      contentEl.removeEventListener("scroll", handleContentScroll);
    };
  }, []);

  return (
    <div className="px-3 py-1.5 border-b border-slate-100 bg-white">
      {selectedDays.size > 0 && (
        <div className="flex justify-end mb-1">
          <button
            onClick={onClear}
            className="text-[10px] text-blue-500 hover:text-blue-600"
          >
            Clear ({selectedDays.size})
          </button>
        </div>
      )}

      <div
        ref={headerScrollRef}
        className="overflow-x-auto header-scroll"
        style={{ scrollbarWidth: "thin" }}
      >
        <div className="flex flex-row">
          <div className="flex-none mt-12">
            <ViewToggleSwitch
              groupMode={groupMode}
              setGroupMode={setGroupMode}
            />
          </div>

          <div
            className="min-w-max flex-1"
            style={{ gridTemplateColumns, display: "grid" }}
          >
            <div className="text-[10px] text-slate-400 px-2 py-1"></div>

            {days.map((d) => (
              <div
                key={d.dateISO}
                className="flex flex-col items-center"
                style={{ width: "75px" }}
              >
                <input
                  type="checkbox"
                  className="mb-1 h-2.5 w-2.5 rounded border-slate-300 accent-blue-500"
                  checked={selectedDays.has(d.dateISO)}
                  onChange={() => onToggleDay(d.dateISO)}
                />
                <CalendarDayCardSmall
                  day={d}
                  selected={selectedDays.has(d.dateISO)}
                />
              </div>
            ))}

            <div
              className="text-right text-[10px] text-slate-400 font-medium pr-3 py-1"
              style={{ width: "70px" }}
            >
              Total
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeaderDaysBar;
