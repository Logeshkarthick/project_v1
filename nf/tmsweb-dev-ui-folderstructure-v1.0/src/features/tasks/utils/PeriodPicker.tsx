// "use client";

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import {
//   DateRange,
//   formatDisplayPeriod,
//   sameDay,
//   toStartOfDay,
// } from "@/utils/datetime";

// type Props = {
//   label?: string;
//   value: DateRange;
//   onChange: (range: DateRange) => void;
//   placeholder?: string;
//   /** If provided, renders non-interactive display-only (we'll still support it if you want) */
//   disabled?: boolean;
//   /** If provided, shows this range but DO NOT use it for blocking; prefer minDate/maxDate */
//   fixedRange?: DateRange | null;
//   /** NEW: Block any date BEFORE this */
//   minDate?: Date;
//   /** NEW: Block any date AFTER this */
//   maxDate?: Date;
// };

// function addMonths(d: Date, months: number) {
//   const x = new Date(d);
//   x.setMonth(x.getMonth() + months);
//   return x;
// }

// function monthMatrix(view: Date) {
//   const first = new Date(view.getFullYear(), view.getMonth(), 1);
//   const start = new Date(first);
//   // Sunday as first day
//   start.setDate(first.getDate() - first.getDay());

//   const weeks: Date[][] = [];
//   let cur = start;
//   for (let w = 0; w < 6; w++) {
//     const week: Date[] = [];
//     for (let i = 0; i < 7; i++) {
//       week.push(new Date(cur));
//       cur.setDate(cur.getDate() + 1);
//     }
//     weeks.push(week);
//   }
//   return weeks;
// }

// export default function PeriodPicker({
//   label,
//   value,
//   onChange,
//   placeholder = "Select period",
//   disabled = false,
//   fixedRange = null,
//   minDate,
//   maxDate,
// }: Props) {
//   const [open, setOpen] = useState(false);
//   const [view, setView] = useState<Date>(
//     toStartOfDay(value.start || new Date())
//   );
//   const [draft, setDraft] = useState<DateRange>(value);
//   const ref = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     const onDoc = (e: MouseEvent) => {
//       if (!ref.current) return;
//       if (!ref.current.contains(e.target as Node)) setOpen(false);
//     };
//     document.addEventListener("mousedown", onDoc);
//     return () => document.removeEventListener("mousedown", onDoc);
//   }, []);

//   // Sync from props when closed or disabled/fixed
//   useEffect(() => {
//     if (!open || disabled || fixedRange) {
//       const src = fixedRange || value;
//       setDraft(src);
//       if (src.start) setView(toStartOfDay(src.start));
//     }
//   }, [open, disabled, fixedRange, value.start, value.end]);

//   const weeks = useMemo(() => monthMatrix(view), [view]);

//   const isDateSelectable = (d: Date) => {
//     if (disabled) return false;
//     // Prefer hard-disable using min/max
//     const td = +toStartOfDay(d);
//     if (minDate && td < +toStartOfDay(minDate)) return false;
//     if (maxDate && td > +toStartOfDay(maxDate)) return false;
//     // If you *also* pass fixedRange, we won't enforce it here,
//     // because min/max is more explicit for "allowed dates".
//     return true;
//   };

//   const selectDay = (d: Date) => {
//     if (disabled) return;
//     if (!isDateSelectable(d)) return;

//     const day = toStartOfDay(d);
//     if (!draft.start || (draft.start && draft.end)) {
//       setDraft({ start: day, end: null });
//       return;
//     }
//     if (sameDay(day, draft.start)) {
//       setDraft({ start: day, end: day });
//       return;
//     }
//     // Ensure end date is selectable
//     if (!isDateSelectable(day)) return;

//     if (day < draft.start) {
//       setDraft({ start: day, end: draft.start });
//     } else {
//       setDraft({ start: draft.start, end: day });
//     }
//   };

//   const isInRange = (d: Date) => {
//     const src = draft;
//     if (!src.start || !src.end) return false;
//     const t = +toStartOfDay(d);
//     return t >= +src.start && t <= +src.end;
//   };

//   const effective = fixedRange || value;

//   return (
//     <div className="relative" ref={ref}>
//       {label && (
//         <label className="block text-xs text-slate-500 mb-1">{label}</label>
//       )}
//       <button
//         type="button"
//         onClick={() => {
//           if (!disabled) setOpen((s) => !s);
//         }}
//         className={[
//           "w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 flex items-center justify-between",
//           disabled ? "cursor-not-allowed opacity-90" : "",
//         ].join(" ")}
//         aria-haspopup="dialog"
//         aria-expanded={open}
//         disabled={disabled}
//       >
//         <span className="truncate">
//           {effective.start && effective.end
//             ? formatDisplayPeriod(effective)
//             : placeholder}
//         </span>
//         <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-500">
//           <path d="M5 7l5 5 5-5" fill="currentColor" />
//         </svg>
//       </button>

//       {open && !disabled && (
//         <div className="absolute z-[3000] mt-2 w-[320px] rounded-md border border-slate-200 bg-white shadow-lg p-3">
//           <div className="flex items-center justify-between mb-2">
//             <button
//               type="button"
//               className="p-1 rounded hover:bg-slate-100 text-black cursor-pointer"
//               onClick={() => setView(addMonths(view, -1))}
//               aria-label="Prev month"
//             >
//               ‹
//             </button>
//             <div className="text-sm font-medium text-black">
//               {view.toLocaleString(undefined, {
//                 month: "long",
//                 year: "numeric",
//               })}
//             </div>
//             <button
//               type="button"
//               className="p-1 rounded hover:bg-slate-100 cursor-pointer text-black"
//               onClick={() => setView(addMonths(view, 1))}
//               aria-label="Next month"
//             >
//               ›
//             </button>
//           </div>

//           <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-1">
//             {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
//               <div key={d}>{d}</div>
//             ))}
//           </div>

//           <div className="grid grid-cols-7 gap-1 text-sm">
//             {weeks.flat().map((d, idx) => {
//               const isOtherMonth = d.getMonth() !== view.getMonth();
//               const selected =
//                 (draft.start && sameDay(d, draft.start)) ||
//                 (draft.end && sameDay(d, draft.end));
//               const inRange = isInRange(d);
//               const selectable = isDateSelectable(d);

//               return (
//                 <button
//                   key={idx}
//                   type="button"
//                   onClick={() => selectDay(d)}
//                   disabled={!selectable}
//                   className={[
//                     "py-1.5 rounded",
//                     selectable ? "cursor-pointer" : "cursor-not-allowed",
//                     isOtherMonth ? "text-slate-400" : "text-slate-800",
//                     selected
//                       ? "bg-blue-600 text-white"
//                       : inRange
//                       ? "bg-blue-50"
//                       : selectable
//                       ? "hover:bg-slate-100"
//                       : "opacity-40",
//                   ].join(" ")}
//                   title={
//                     selectable ? "" : "This date is outside the allowed period"
//                   }
//                 >
//                   {d.getDate()}
//                 </button>
//               );
//             })}
//           </div>

//           <div className="flex justify-between mt-3">
//             <button
//               type="button"
//               className="px-3 py-1.5 text-sm rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
//               onClick={() => setOpen(false)}
//             >
//               Cancel
//             </button>
//             <button
//               type="button"
//               className="px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
//               onClick={() => {
//                 if (draft.start && draft.end) {
//                   // final guard: ensure both ends are within allowed window
//                   const okStart =
//                     !minDate ||
//                     +toStartOfDay(draft.start) >= +toStartOfDay(minDate);
//                   const okEnd =
//                     !maxDate ||
//                     +toStartOfDay(draft.end) <= +toStartOfDay(maxDate);
//                   if (okStart && okEnd) {
//                     onChange({ start: draft.start, end: draft.end });
//                     setOpen(false);
//                   }
//                 }
//               }}
//               disabled={
//                 !draft.start ||
//                 !draft.end ||
//                 (minDate &&
//                   +toStartOfDay(draft.start) < +toStartOfDay(minDate)) ||
//                 (maxDate && +toStartOfDay(draft.end) > +toStartOfDay(maxDate))
//               }
//             >
//               Apply
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

import { formatUsingServiceConfig } from "@/shared/utils/general_config/settingtime";
import { DateRange, formatDisplayPeriod, sameDay, toStartOfDay } from "@/shared/utils/datetime";

type Props = {
  label?: string;
  value: DateRange;
  onChange: (range: DateRange) => void;
  placeholder?: string;
  /** If provided, renders non-interactive display-only (we'll still support it if you want) */
  disabled?: boolean;
  /** If provided, shows this range but DO NOT use it for blocking; prefer minDate/maxDate */
  fixedRange?: DateRange | null;
  /** NEW: Block any date BEFORE this */
  minDate?: Date;
  /** NEW: Block any date AFTER this */
  maxDate?: Date;
};

function addMonths(d: Date, months: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + months);
  return x;
}

function monthMatrix(view: Date) {
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const start = new Date(first);
  // Sunday as first day
  start.setDate(first.getDate() - first.getDay());

  const weeks: Date[][] = [];
  let cur = start;
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export default function PeriodPicker({
  label,
  value,
  onChange,
  placeholder = "Select period",
  disabled = false,
  fixedRange = null,
  minDate,
  maxDate,
}: Props) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<Date>(
    toStartOfDay(value.start || new Date())
  );
  const [draft, setDraft] = useState<DateRange>(value);
  const ref = useRef<HTMLDivElement | null>(null);

  // ⬇New: formatted label state (using global config)
  const [formattedLabel, setFormattedLabel] = useState<string>("");
  const [formatLoading, setFormatLoading] = useState<boolean>(false);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // Sync from props when closed or disabled/fixed
  useEffect(() => {
    if (!open || disabled || fixedRange) {
      const src = fixedRange || value;
      setDraft(src);
      if (src.start) setView(toStartOfDay(src.start));
    }
  }, [open, disabled, fixedRange, value.start, value.end]);

  const weeks = useMemo(() => monthMatrix(view), [view]);

  const isDateSelectable = (d: Date) => {
    if (disabled) return false;
    // Prefer hard-disable using min/max
    const td = +toStartOfDay(d);
    if (minDate && td < +toStartOfDay(minDate)) return false;
    if (maxDate && td > +toStartOfDay(maxDate)) return false;
    // If you *also* pass fixedRange, we won't enforce it here,
    // because min/max is more explicit for "allowed dates".
    return true;
  };

  const selectDay = (d: Date) => {
    if (disabled) return;
    if (!isDateSelectable(d)) return;

    const day = toStartOfDay(d);
    if (!draft.start || (draft.start && draft.end)) {
      setDraft({ start: day, end: null });
      return;
    }
    if (sameDay(day, draft.start)) {
      setDraft({ start: day, end: day });
      return;
    }
    // Ensure end date is selectable
    if (!isDateSelectable(day)) return;

    if (day < draft.start) {
      setDraft({ start: day, end: draft.start });
    } else {
      setDraft({ start: draft.start, end: day });
    }
  };

  const isInRange = (d: Date) => {
    const src = draft;
    if (!src.start || !src.end) return false;
    const t = +toStartOfDay(d);
    return t >= +src.start && t <= +src.end;
  };

  const effective = fixedRange || value;

  //  New: whenever the displayed range (effective) changes, format it using global config
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        // If either side missing, show placeholder
        if (!effective.start || !effective.end) {
          if (alive) {
            setFormattedLabel("");
            setFormatLoading(false);
          }
          return;
        }
        setFormatLoading(true);
        // Use your async utility; no time portion for period labels (includeTime=false)
        const [s, e] = await Promise.all([
          formatUsingServiceConfig(effective.start, false),
          formatUsingServiceConfig(effective.end, false),
        ]);
        if (alive) setFormattedLabel(`${s} - ${e}`);
      } catch {
        // Fallback to your existing local formatter if config call fails
        if (alive) setFormattedLabel(formatDisplayPeriod(effective));
      } finally {
        if (alive) setFormatLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [effective.start, effective.end]);

  return (
    <div className="relative" ref={ref}>
      {label && (
        <label className="block text-xs text-slate-500 mb-1">{label}</label>
      )}
      <button
        type="button"
        onClick={() => {
          if (!disabled) setOpen((s) => !s);
        }}
        className={[
          "w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 flex items-center justify-between",
          disabled ? "cursor-not-allowed opacity-90" : "",
        ].join(" ")}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
      >
        <span className="truncate">
          {effective.start && effective.end
            ? formatLoading
              ? // while config-based formatting is loading, show fallback
                formatDisplayPeriod(effective)
              : formattedLabel || formatDisplayPeriod(effective)
            : placeholder}
        </span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-500">
          <path d="M5 7l5 5 5-5" fill="currentColor" />
        </svg>
      </button>

      {open && !disabled && (
        <div className="absolute z-[3000] mt-2 w-[320px] rounded-md border border-slate-200 bg-white shadow-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              className="p-1 rounded hover:bg-slate-100 text-black cursor-pointer"
              onClick={() => setView(addMonths(view, -1))}
              aria-label="Prev month"
            >
              ‹
            </button>
            <div className="text-sm font-medium text-black">
              {view.toLocaleString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </div>
            <button
              type="button"
              className="p-1 rounded hover:bg-slate-100 cursor-pointer text-black"
              onClick={() => setView(addMonths(view, 1))}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-sm">
            {weeks.flat().map((d, idx) => {
              const isOtherMonth = d.getMonth() !== view.getMonth();
              const selected =
                (draft.start && sameDay(d, draft.start)) ||
                (draft.end && sameDay(d, draft.end));
              const inRange = isInRange(d);
              const selectable = isDateSelectable(d);

              return (
                <button
                  // key={idx}
                  key={d.toISOString()}
                  type="button"
                  onClick={() => selectDay(d)}
                  disabled={!selectable}
                  className={[
                    "py-1.5 rounded",
                    selectable ? "cursor-pointer" : "cursor-not-allowed",
                    isOtherMonth ? "text-slate-400" : "text-slate-800",
                    selected
                      ? "bg-blue-600 text-white"
                      : inRange
                      ? "bg-blue-50"
                      : selectable
                      ? "hover:bg-slate-100"
                      : "opacity-40",
                  ].join(" ")}
                  title={
                    selectable ? "" : "This date is outside the allowed period"
                  }
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between mt-3">
            <button
              type="button"
              className="px-3 py-1.5 text-sm rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
              onClick={() => {
                if (draft.start && draft.end) {
                  // final guard: ensure both ends are within allowed window
                  const okStart =
                    !minDate ||
                    +toStartOfDay(draft.start) >= +toStartOfDay(minDate);
                  const okEnd =
                    !maxDate ||
                    +toStartOfDay(draft.end) <= +toStartOfDay(maxDate);
                  if (okStart && okEnd) {
                    onChange({ start: draft.start, end: draft.end });
                    setOpen(false);
                  }
                }
              }}
              disabled={
                !draft.start ||
                !draft.end ||
                (minDate &&
                  +toStartOfDay(draft.start) < +toStartOfDay(minDate)) ||
                (maxDate && +toStartOfDay(draft.end) > +toStartOfDay(maxDate))
              }
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
