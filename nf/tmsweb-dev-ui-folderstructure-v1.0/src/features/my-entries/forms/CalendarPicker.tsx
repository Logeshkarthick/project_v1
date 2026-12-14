// CalendarPicker.tsx
"use client";

import { useEffect, useState } from "react";
import { isDateAllowedForEntry } from "@/features/my-entries/utils/pastDateValidator";

const toYMD = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const addDays = (d: Date, n: number) => {
  const nd = new Date(d);
  nd.setDate(d.getDate() + n);
  return nd;
};

const startOfWeekSun = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() - d.getDay());
  return toYMD(d);
};

const startOfMonth = (d: Date) =>
  toYMD(new Date(d.getFullYear(), d.getMonth(), 1));
const endOfMonth = (d: Date) =>
  toYMD(new Date(d.getFullYear(), d.getMonth() + 1, 0));
const startOfYear = (d: Date) => toYMD(new Date(d.getFullYear(), 0, 1));
const endOfYear = (d: Date) => toYMD(new Date(d.getFullYear(), 11, 31));

const formatDMY = (iso: string) =>
  iso ? iso.split("-").reverse().join("/") : "";
const parseDMY = (s: string) => {
  const [d, m, y] = s.split("/");
  if (!d || !m || !y || y.length !== 4) return null;
  const iso = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  return isNaN(new Date(`${iso}T00:00:00`).getTime()) ? null : iso;
};

const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const firstDow = (y: number, m: number) => new Date(y, m, 1).getDay();

const PRESETS = [
  { key: "this_week", label: "This Week" },
  { key: "last_week", label: "Last Week" },
  { key: "this_month", label: "This Month" },
  { key: "last_month", label: "Last Month" },
  { key: "this_year", label: "This Year" },
  { key: "custom", label: "Custom" },
] as const;

const MONTH = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAY = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const C = {
  primary: "#1E3A6E",
  rangeFill: "#EAF3FF",
  rangeText: "#2763D7",
  applyGrad: "linear-gradient(90deg, #3D76FE 0%, #8C5AF5 100%)",
  border: "#E5E7EB",
};

const presetRange = (p: string) => {
  const today = new Date();
  const iso = toYMD(today);

  switch (p) {
    case "this_week": {
      const f = startOfWeekSun(iso);
      return { from: f, to: toYMD(addDays(new Date(`${f}T00:00:00`), 6)) };
    }
    case "last_week": {
      const f = startOfWeekSun(toYMD(addDays(new Date(`${iso}T00:00:00`), -7)));
      return { from: f, to: toYMD(addDays(new Date(`${f}T00:00:00`), 6)) };
    }
    case "this_month":
      return { from: startOfMonth(today), to: endOfMonth(today) };
    case "last_month": {
      const d = new Date(today.getFullYear(), today.getMonth() - 1, 10);
      return { from: startOfMonth(d), to: endOfMonth(d) };
    }
    case "this_year":
      return { from: startOfYear(today), to: endOfYear(today) };
    default:
      return { from: iso, to: iso };
  }
};

function CalendarPicker({
  open,
  onClose,
  onApply,
  initialFrom,
  initialTo,
  pastDateConfig,
}: {
  open: boolean;
  onClose: () => void;
  onApply: (f: string, t: string) => void;
  initialFrom?: string;
  initialTo?: string;
  pastDateConfig?: any;
}) {
  if (!open) return null;

  const today = toYMD(new Date());
  const baseFrom = initialFrom ?? today;
  const baseTo = initialTo ?? today;

  const [preset, setPreset] = useState<
    | "this_week"
    | "last_week"
    | "this_month"
    | "last_month"
    | "this_year"
    | "custom"
  >("this_week");
  const [drop, setDrop] = useState(false);

  const [from, setFrom] = useState(baseFrom);
  const [to, setTo] = useState(baseTo);
  const [fromInput, setFromInput] = useState(formatDMY(baseFrom));
  const [toInput, setToInput] = useState(formatDMY(baseTo));

  const seed = new Date(`${baseFrom}T00:00:00`);
  const [cal, setCal] = useState({ y: seed.getFullYear(), m: seed.getMonth() });
  const [pickStep, setPickStep] = useState<0 | 1>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, []);

  const selectPreset = (p: typeof preset) => {
    setPreset(p);
    setDrop(false);
    if (p !== "custom") {
      const r = presetRange(p);
      setFrom(r.from);
      setTo(r.to);
      setFromInput(formatDMY(r.from));
      setToInput(formatDMY(r.to));
      const d = new Date(`${r.from}T00:00:00`);
      setCal({ y: d.getFullYear(), m: d.getMonth() });
    }
  };

  const handleFromInput = (v: string) => {
    setFromInput(v);
    const iso = parseDMY(v);
    if (iso) {
      setFrom(iso);
      const d = new Date(`${iso}T00:00:00`);
      setCal({ y: d.getFullYear(), m: d.getMonth() });
    }
  };

  const handleToInput = (v: string) => {
    setToInput(v);
    const iso = parseDMY(v);
    if (iso) setTo(iso);
  };

  const clickDay = (iso: string) => {
    if (preset !== "custom") return;

    if (pastDateConfig) {
      const result = isDateAllowedForEntry(iso, pastDateConfig);
      if (!result.allowed) {
        alert(result.reason);
        return;
      }
    }

    if (pickStep === 0) {
      setFrom(iso);
      setTo(iso);
      setFromInput(formatDMY(iso));
      setToInput(formatDMY(iso));
      setPickStep(1);
    } else {
      if (iso < from) {
        setFrom(iso);
        setFromInput(formatDMY(iso));
      } else {
        setTo(iso);
        setToInput(formatDMY(iso));
      }
      setPickStep(0);
    }
  };

  const applyRange = () => {
    if (preset !== "custom") {
      const r = presetRange(preset);
      onApply(r.from, r.to);
    } else {
      const f = parseDMY(fromInput) ?? from;
      const t = parseDMY(toInput) ?? to;
      onApply(f <= t ? f : t, f <= t ? t : f);
    }
    onClose();
  };

  const dim = daysInMonth(cal.y, cal.m);
  const dow = firstDow(cal.y, cal.m);
  const effectiveFrom = from;
  const effectiveTo = to;

  const cells: (number | null)[] = [
    ...Array(dow).fill(null),
    ...Array(dim)
      .fill(null)
      .map((_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="fixed inset-0 z-[70]" aria-modal role="dialog">
      <div
        className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        className={[
          "absolute right-0 top-0 h-full w-[360px] max-w-[90vw] bg-white rounded-l-2xl flex flex-col",
          "shadow-[0_20px_60px_rgba(16,24,40,0.22)]",
          "transition-transform duration-300 ease-out",
          mounted ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-base font-bold text-gray-900">Calendar</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <svg
              width="16"
              height="16"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <label className="text-xs text-gray-500 mb-1.5 font-semibold block uppercase tracking-wide">
            Date range
          </label>
          <div className="relative mb-5">
            <button
              onClick={() => setDrop((d) => !d)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 h-11 rounded-xl border border-gray-200 bg-white text-sm hover:border-blue-300 transition-colors shadow-sm"
            >
              <span className="text-gray-700 font-medium">
                {PRESETS.find((p) => p.key === preset)?.label}
              </span>
              <svg
                width="14"
                height="14"
                stroke="#9CA3AF"
                strokeWidth="2.5"
                fill="none"
                viewBox="0 0 24 24"
                className={`transition-transform duration-200 ${
                  drop ? "rotate-180" : ""
                }`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {drop && (
              <div className="absolute top-full mt-1.5 left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-10">
                {PRESETS.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => selectPreset(p.key)}
                    className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                      preset === p.key
                        ? "text-white"
                        : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                    }`}
                    style={{ background: preset === p.key ? C.primary : undefined }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {preset === "custom" && (
            <>
              <div className="flex gap-3 mb-1">
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1.5 font-semibold block">
                    From
                  </label>
                  <div className="h-10 px-3 flex items-center rounded-xl border border-gray-200 bg-[#F7F9FD] text-sm focus-within:border-blue-400 transition-colors">
                    <input
                      value={fromInput}
                      onChange={(e) => handleFromInput(e.target.value)}
                      placeholder="DD/MM/YYYY"
                      className="w-full bg-transparent outline-none text-gray-700 text-sm"
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-500 mb-1.5 font-semibold block">
                    To
                  </label>
                  <div className="h-10 px-3 flex items-center rounded-xl border border-gray-200 bg-[#F7F9FD] text-sm focus-within:border-blue-400 transition-colors">
                    <input
                      value={toInput}
                      onChange={(e) => handleToInput(e.target.value)}
                      placeholder="DD/MM/YYYY"
                      className="w-full bg-transparent outline-none text-gray-700 text-sm"
                    />
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-gray-400 mb-4 flex items-center gap-1.5">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                Choose date from Calendar below.
              </p>
            </>
          )}

          <div className="flex items-center justify-between mb-3 mt-1">
            <span className="text-sm font-bold text-gray-900">
              {MONTH[cal.m]} {cal.y}
            </span>
            <div className="flex gap-0.5">
              <button
                onClick={() =>
                  setCal((c) =>
                    c.m === 0 ? { y: c.y - 1, m: 11 } : { y: c.y, m: c.m - 1 }
                  )
                }
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg
                  width="14"
                  height="14"
                  stroke="#6B7280"
                  strokeWidth="2.5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <button
                onClick={() =>
                  setCal((c) =>
                    c.m === 11 ? { y: c.y + 1, m: 0 } : { y: c.y, m: c.m + 1 }
                  )
                }
                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg
                  width="14"
                  height="14"
                  stroke="#6B7280"
                  strokeWidth="2.5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 mb-1.5">
            {DAY.map((d) => (
              <div
                key={d}
                className="text-[11px] font-bold text-center py-1"
                style={{ color: "#4292FF" }}
              >
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;

              const iso = `${cal.y}-${String(cal.m + 1).padStart(
                2,
                "0"
              )}-${String(day).padStart(2, "0")}`;
              const isStart = iso === effectiveFrom;
              const isEnd = iso === effectiveTo;
              const inRange = iso >= effectiveFrom && iso <= effectiveTo;
              const isToday = iso === toYMD(new Date());

              return (
                <div key={iso} className="flex justify-center">
                  <button
                    onClick={() => clickDay(iso)}
                    className={`w-9 h-9 text-sm flex items-center justify-center rounded-full transition-all font-medium ${
                      isStart || isEnd
                        ? "text-white shadow-sm"
                        : inRange
                        ? "text-blue-600"
                        : isToday
                        ? "font-bold text-blue-600"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    style={
                      isStart || isEnd
                        ? { background: C.primary }
                        : inRange
                        ? { background: C.rangeFill }
                        : {}
                    }
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        <div className="px-5 pb-6 pt-2">
          <button
            onClick={applyRange}
            className="w-full h-11 rounded-full text-white text-sm font-bold hover:opacity-90 active:opacity-80 transition-opacity shadow-md"
            style={{ background: C.applyGrad }}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}

CalendarPicker.displayName = "CalendarPicker";

export default CalendarPicker;