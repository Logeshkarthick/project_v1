import React, { useState } from "react";
import { FiCalendar, FiChevronDown, FiX } from "react-icons/fi";
import { DateRangePickerProps } from "../types/myTeamEntries.types";

function DateRangePicker({
  onRangeChange,
  currentRange,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRange, setSelectedRange] = useState(() => {
    return currentRange || { startDate: "", endDate: "", label: "thisWeek" };
  });
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showCustom, setShowCustom] = useState(false);

  const getDateRange = (type: string) => {
    const today = new Date();
    let start = new Date(today);
    let end = new Date(today);

    switch (type) {
      case "thisWeek":
        const day = today.getDay() || 7;
        start.setDate(today.getDate() - day + 1);
        end = new Date(start);
        end.setDate(start.getDate() + 6);
        break;
      case "lastWeek":
        start.setDate(today.getDate() - today.getDay() - 6);
        end = new Date(start);
        end.setDate(start.getDate() + 6);
        break;
      case "thisMonth":
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        break;
      case "lastMonth":
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      case "thisYear":
        start = new Date(today.getFullYear(), 0, 1);
        end = new Date(today.getFullYear(), 11, 31);
        break;
      default:
        return { start: "", end: "" };
    }

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    return {
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    };
  };

  const handleRangeSelect = (type: string) => {
    if (type === "custom") {
      setSelectedRange({ startDate: "", endDate: "", label: "Custom" });
      setShowCustom(true);
      setCustomStart("");
      setCustomEnd("");
      setError("");
      return;
    }

    const { start, end } = getDateRange(type);
    const newRange = { startDate: start, endDate: end, label: type };
    setSelectedRange(newRange);
    setShowCustom(false);
    setError("");
    onRangeChange(newRange);
    setIsOpen(false);
  };

  const handleCustomApply = () => {
    if (!customStart || !customEnd) {
      setError("Please select both dates");
      return;
    }

    if (customEnd < customStart) {
      setError("End date cannot be before start date");
      return;
    }

    const newRange = {
      startDate: customStart,
      endDate: customEnd,
      label: "Custom",
    };

    setSelectedRange(newRange);
    setShowCustom(false);
    setError("");
    onRangeChange(newRange);
    setIsOpen(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { day: "2-digit", month: "short" });
  };

  const getTodayString = () => {
    return new Date().toISOString().split("T")[0];
  };

  const dateRangeOptions = [
    { value: "thisWeek", label: "This Week" },
    { value: "lastWeek", label: "Last Week" },
    { value: "thisMonth", label: "This Month" },
    { value: "lastMonth", label: "Last Month" },
    { value: "thisYear", label: "This Year" },
    { value: "custom", label: "Custom Range" },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 border border-slate-200 rounded-md bg-white hover:bg-slate-50 text-xs"
      >
        <FiCalendar size={12} className="text-slate-400" />
        <span className="text-slate-600">
          {selectedRange.startDate && selectedRange.endDate
            ? `${formatDisplayDate(selectedRange.startDate)} - ${formatDisplayDate(selectedRange.endDate)}`
            : "Select dates"}
        </span>
        <FiChevronDown size={10} className="text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 right-0 w-72 bg-white rounded-lg shadow-lg border border-slate-200 z-50">
          <div className="p-2 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-medium">Select Range</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-0.5 hover:bg-slate-100 rounded"
            >
              <FiX size={12} />
            </button>
          </div>

          <div className="p-1">
            {dateRangeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleRangeSelect(option.value)}
                className={`w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-slate-50 ${
                  selectedRange.label === option.value
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-600"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {showCustom && (
            <div className="p-2 border-t border-slate-100">
              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">
                    Start
                  </label>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => {
                      setCustomStart(e.target.value);
                      setError("");
                    }}
                    max={getTodayString()}
                    className="w-full px-2 py-1 text-xs border rounded-md focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">
                    End
                  </label>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => {
                      setCustomEnd(e.target.value);
                      setError("");
                    }}
                    min={customStart}
                    max={getTodayString()}
                    className="w-full px-2 py-1 text-xs border rounded-md focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                {error && <p className="text-[10px] text-red-500">{error}</p>}
                <button
                  onClick={handleCustomApply}
                  disabled={!customStart || !customEnd}
                  className="w-full px-2 py-1 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default DateRangePicker;
