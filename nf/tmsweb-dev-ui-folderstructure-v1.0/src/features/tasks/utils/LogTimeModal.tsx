"use client";

import React from "react";
import { X, Calendar as CalendarIcon, Clock } from "lucide-react";
import axios from "@/shared/lib/axios";

export type LogTimeEntry = {
  note: any;
  id?: string; // present for saved entries
  date: string;
  time: string;
  minutes?: number;
  isSaved?: boolean; // true = loaded from backend
};

export type LogTimeModalProps = {
  open: boolean;
  onClose: () => void;
  onSave: (entries: LogTimeEntry[]) => Promise<void> | void;
  issuePath: string; // e.g., "ORG.KTLO | Requirement Elicitation #456558 - Detailing the requirements"
  initial?: LogTimeEntry[];

  dateMin?: string; // ✅ ADD
  dateMax?: string; // ✅ ADD

  sprintData?: {
    // New prop for sprint/release data
    type: "sprint" | "release";
    name: string;
    startDate: string;
    endDate: string;
    sprintId?: string;
    releaseName?: string;
  } | null;
};

/** Format current/local date to YYYY-MM-DD (for <input type="date" />) */
function formatLocalDateISO(date?: Date): string {
  const d = date ? new Date(date) : new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** Parse date string to YYYY-MM-DD format */
function formatDateToYYYYMMDD(dateStr: string): string {
  if (!dateStr) return formatLocalDateISO(new Date());
  // Handle "2026-04-01T00:00:00" format
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return formatLocalDateISO(new Date());
  return formatLocalDateISO(date);
}

/** Add N days to a YYYY-MM-DD date string */
function addDays(isoDate: string, n: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + n);
  return formatLocalDateISO(dt);
}

/** Parse flexible time string -> minutes (for validation/normalization) */
function parseFlexibleTimeToMinutes(input: string): number | null {
  const s = (input || "").trim();

  // Accept "HH:MM"
  if (/^\d{1,2}:\d{2}$/.test(s)) {
    const [hh, mm] = s.split(":").map(Number);
    if (mm < 0 || mm > 59) return null;
    return hh * 60 + mm;
  }

  // Accept "H" / "HH"
  if (/^\d{1,2}$/.test(s)) {
    const hh = Number(s);
    return hh * 60;
  }

  // Accept "H.M", "H.MM" where .M is treated as "M*10" (e.g., 2.5 -> 2.50)
  if (/^\d{1,2}\.\d{1,2}$/.test(s)) {
    const [hpart, mpart] = s.split(".");
    const hh = Number(hpart);
    let mm = mpart.length === 1 ? Number(mpart) * 10 : Number(mpart);
    if (Number.isNaN(mm) || mm < 0 || mm > 59) return null;
    return hh * 60 + mm;
  }

  return null;
}

/** Format minutes to "H.MM" (e.g., 180 -> "3.00", 150 -> "2.30") */
function formatMinutesToHdotMM(minutes: number): string {
  const hh = Math.floor(minutes / 60);
  const mm = minutes % 60;
  return `${hh}.${String(mm).padStart(2, "0")}`;
}

/** Check if a date is within the allowed range */
function isDateInRange(
  dateStr: string,
  startDate: string,
  endDate: string
): boolean {
  const date = new Date(dateStr);
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Set to midnight for accurate comparison
  date.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  return date >= start && date <= end;
}

export default function LogTimeModal({
  open,
  onClose,
  onSave,
  issuePath,
  initial,
  dateMin,
  dateMax,
  sprintData,
}: LogTimeModalProps) {
  if (!open) return null;
  // const [rows, setRows] = React.useState<LogTimeEntry[]>(
  //   initial?.length
  //     ? initial
  //     : [{ date: formatLocalDateISO(new Date()), time: "0.00", note: "" }]
  // );

  const getInitialDate = () => {
    if (!dateMin) return formatLocalDateISO(new Date());
    return dateMin;
  };

  const clampToMin = (date: string) => {
    if (dateMin && new Date(date) < new Date(dateMin)) {
      return dateMin;
    }
    return date;
  };

  const initialRows = initial?.length
    ? initial.map((r) => ({
        ...r,
        date: clampToMin(r.date),
      }))
    : [
        {
          date: dateMin ?? formatLocalDateISO(new Date()),
          time: "0.00",
          note: "",
        },
      ];

  const [rows, setRows] = React.useState<LogTimeEntry[]>(initialRows);
  const [saving, setSaving] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [rowErr, setRowErr] = React.useState<Record<number, string>>({});

  // Get the allowed date range
  // const allowedDateRange = React.useMemo(() => {
  //   if (!sprintData) return null;
  //   return {
  //     start: formatDateToYYYYMMDD(sprintData.startDate),
  //     end: formatDateToYYYYMMDD(sprintData.endDate),
  //     name: sprintData.name,
  //     type: sprintData.type
  //   };
  // }, [sprintData]);

  React.useEffect(() => {
    if (open) {
      setErr(null);
      setRowErr({});
      setSaving(false);

      // Validate initial rows against sprint/release dates
      let initialRows = initial?.length
        ? [...initial]
        : [{ date: formatLocalDateISO(new Date()), time: "0.00", note: "" }];

      // If sprint/release data exists, validate initial dates
      // if (allowedDateRange && initialRows.length > 0) {
      //   initialRows = initialRows.map(row => {
      //     // Check if the date is within range
      //     if (isDateInRange(row.date, allowedDateRange.start, allowedDateRange.end)) {
      //       return row;
      //     } else {
      //       // If date is out of range, set to the start date
      //       return {
      //         ...row,
      //         date: allowedDateRange.start
      //       };
      //     }
      //   });
      // }

      // sanitize: normalize each time to "H.MM"
      const sanitized = initialRows.map((r) => {
        const minutes = parseFlexibleTimeToMinutes(r.time || "");
        return {
          id: r.id,
          isSaved: r.isSaved,
          date: clampToMin(r.date || formatLocalDateISO(new Date())),
          time:
            minutes === null
              ? "0.00"
              : formatMinutesToHdotMM(Math.max(0, minutes)),
          note: r.note ?? "",
        };
      });

      setRows(sanitized);
    }
  }, [open, initial, dateMin, dateMax]);
  // const addRow = () => {
  //   const last = rows.length ? rows[rows.length - 1] : null;
  //   let baseDate = last?.date || formatLocalDateISO(new Date());

  //   // If we have sprint/release data, ensure we don't exceed the end date
  //   if (allowedDateRange) {
  //     // Check if we can add another day
  //     const nextDate = addDays(baseDate, 1);
  //     if (isDateInRange(nextDate, allowedDateRange.start, allowedDateRange.end)) {
  //       setRows((prev) => [...prev, { date: nextDate, time: "0.00", note: "" }]);
  //     } else {
  //       // If we've reached the end, show error message
  //       setErr(`Cannot add more dates. The ${allowedDateRange.type} "${allowedDateRange.name}" ends on ${allowedDateRange.end}`);
  //     }
  //   } else {
  //     // No sprint/release constraint, just add next day
  //     const nextDate = addDays(baseDate, 1);
  //     setRows((prev) => [...prev, { date: nextDate, time: "0.00", note: "" }]);
  //   }
  // };

  const addRow = () => {
    const last = rows[rows.length - 1];
    if (!last) return;

    if (!dateMax) {
      setErr("Log time range is not available. Please contact admin.");
      return;
    }
    const nextDate = addDays(last.date, 1);

    // 🚫 STOP after planned period end
    if (new Date(nextDate) > new Date(dateMax)) {
      setErr(`You can log time only until ${dateMax}`);
      return;
    }

    setRows((prev) => [
      ...prev,
      {
        date: nextDate,
        time: "0.00",
        note: "",
      },
    ]);

    setErr(null);
  };
  // const removeRow = (idx: number) => {
  //   setRows((prev) => prev.filter((_, i) => i !== idx));
  //   setRowErr((prev) => {
  //     const next = { ...prev };
  //     delete next[idx];
  //     return next;
  //   });
  //   setErr(null); // Clear any error when removing rows
  // };

  const removeRow = async (idx: number) => {
    const row = rows[idx];

    // ✅ If already saved → call DELETE API
    if (row?.isSaved && row.id) {
      try {
        setSaving(true);

        await axios.delete(
          `http://localhost:8080/worklogz360/myentries/logtimes/${row.id}`,
          { withCredentials: true }
        );

        // Remove from UI after successful delete
        setRows((prev) => prev.filter((_, i) => i !== idx));
      } catch (e: any) {
        setErr("Failed to delete log time entry.");
        return;
      } finally {
        setSaving(false);
      }
    }
    // ✅ If not saved yet → just remove locally
    else {
      setRows((prev) => prev.filter((_, i) => i !== idx));
    }

    // ✅ Clean row errors
    setRowErr((prev) => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });

    setErr(null);
  };

  const updateRow = (idx: number, patch: Partial<LogTimeEntry>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
    // Clear any date-related error when updating
    if (patch.date) {
      setErr(null);
    }
  };

  /** Normalize a time string on blur to "H.MM" or set row error */
  const normalizeTimeAt = (idx: number) => {
    const raw = rows[idx].time;
    const minutes = parseFlexibleTimeToMinutes(raw);
    if (minutes === null) {
      setRowErr((prev) => ({
        ...prev,
        [idx]:
          "Enter time as H.MM (e.g., 2.30) or HH:MM (e.g., 02:30) or H (e.g., 3)",
      }));
      return;
    }
    const disp = formatMinutesToHdotMM(minutes);
    setRowErr((prev) => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });
    updateRow(idx, { time: disp });
  };

  /** Validate date is within sprint/release range */
  // const validateDate = (idx: number, dateStr: string) => {
  //   // if (allowedDateRange) {
  //   //   if (!isDateInRange(dateStr, allowedDateRange.start, allowedDateRange.end)) {
  //       setRowErr((prev) => ({
  //         ...prev,
  //         [idx]: `Date must be within ${allowedDateRange.type} "${allowedDateRange.name}" (${allowedDateRange.start} to ${allowedDateRange.end})`,
  //       }));
  //       return false;
  //     } else {
  //       setRowErr((prev) => {
  //         const next = { ...prev };
  //         delete next[idx];
  //         return next;
  //       });
  //       return true;
  //     }
  //   }
  //   return true;
  // };

  const validateDate = (idx: number, dateStr: string) => {
    if (dateMin && dateMax) {
      const d = new Date(dateStr);
      const min = new Date(dateMin);
      const max = new Date(dateMax);

      d.setHours(0, 0, 0, 0);
      min.setHours(0, 0, 0, 0);
      max.setHours(0, 0, 0, 0);

      if (d < min || d > max) {
        setRowErr((prev) => ({
          ...prev,
          [idx]: `Date must be between ${dateMin} and ${dateMax}`,
        }));
        return false;
      }
    }

    setRowErr((prev) => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });

    return true;
  };

  const handleSave = async () => {
    if (!rows.length) {
      setErr("Please add at least one date & time row.");
      return;
    }

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];

      if (!r.date?.trim()) {
        setErr("Please select a date.");
        return;
      }

      if (!validateDate(i, r.date)) {
        setErr(`Dates must be between ${dateMin} and ${dateMax}`);
        return;
      }

      const minutes = parseFlexibleTimeToMinutes(r.time || "");
      if (minutes === null || minutes <= 0) {
        setErr("Time must be greater than 0 minutes.");
        return;
      }
    }

    try {
      setSaving(true);
      setErr(null);
      await onSave(rows);
      onClose();
    } catch (e: any) {
      setErr(e?.message || "Failed to save time logs.");
    } finally {
      setSaving(false);
    }
  };

  const rowsScrollable = rows.length > 5;

  const toDate = (d: string) => {
    const dt = new Date(d);
    dt.setHours(0, 0, 0, 0);
    return dt;
  };

  const canAddMore =
    rows.length > 0 &&
    dateMax &&
    toDate(addDays(rows[rows.length - 1].date, 1)) <= toDate(dateMax);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/30">
      <div className="w-[720px] max-w-[95vw] rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="text-lg font-semibold text-slate-900">Log Time</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-full px-3 py-1.5 text-sm ring-1 ring-slate-300 text-slate-700 hover:bg-slate-50"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="button"
              className="rounded-full px-4 py-1.5 text-sm text-white bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 disabled:opacity-60"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-4">
          {/* Issue path */}
          <div className="text-sm text-slate-700">
            <div className="font-medium text-slate-900 mb-1">
              Project &amp; Issue
            </div>
            <div className="text-slate-800">{issuePath}</div>
          </div>

          {/* Sprint/Release Info */}
          {/* {sprintData && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm font-medium text-blue-900">
                {sprintData.type === 'sprint' ? 'Sprint' : 'Release'}: {sprintData.name}
              </div>
              <div className="text-xs text-blue-700 mt-1">
                Date Range: {formatDateToYYYYMMDD(sprintData.startDate)} to {formatDateToYYYYMMDD(sprintData.endDate)}
              </div>
              <div className="text-xs text-blue-600 mt-1">
                Log entries must be within this date range
              </div>
            </div>
          )} */}

          {/* Date & Log time header */}
          <div className="mt-4 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-slate-800">
              <CalendarIcon className="w-4 h-4 text-slate-600" />
              <span className="font-medium">Date &amp; Log Time</span>
            </div>
            <button
              type="button"
              onClick={addRow}
              disabled={!canAddMore || saving}
              className={`text-sky-700 text-sm inline-flex items-center gap-1 underline-offset-2
    ${canAddMore ? "hover:underline" : "opacity-50 cursor-not-allowed"}`}
            >
              + Add More
            </button>
          </div>

          {/* Rows (scroll if more than 5) */}
          <div
            className={`mt-3 space-y-2 ${
              rowsScrollable ? "max-h-72 overflow-y-auto pr-1" : ""
            }`}
          >
            {rows.map((r, idx) => (
              <div
                key={`${idx}-${r.date}-${idx}`}
                className="flex items-start gap-3"
              >
                {/* Saved badge */}
                {r.isSaved && (
                  <span className="mt-2.5 shrink-0 text-xs rounded-full bg-emerald-100 text-emerald-700 px-2 py-0.5 font-medium">
                    Saved
                  </span>
                )}

                {/* Date */}
                <div className={r.isSaved ? "w-[45%]" : "w-1/2"}>
                  <input
                    type="date"
                    className={`w-full rounded-md border px-3 py-2 text-sm text-slate-900 bg-white ${
                      rowErr[idx] ? "border-rose-300" : "border-slate-200"
                    }`}
                    value={r.date}
                    onChange={(e) => {
                      updateRow(idx, { date: e.target.value });
                      validateDate(idx, e.target.value);
                    }}
                    min={dateMin}
                    max={dateMax}
                    disabled={saving}
                  />
                </div>

                {/* Time */}
                <div className="w-1/3">
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="H.MM / HH:MM / H"
                      className="w-full rounded-md border pl-7 pr-3 py-2 text-sm bg-white border-slate-200 text-slate-900"
                      value={r.time}
                      onChange={(e) => updateRow(idx, { time: e.target.value })}
                      onBlur={() => normalizeTimeAt(idx)}
                      disabled={saving}
                    />
                  </div>
                  {rowErr[idx] && (
                    <div className="mt-1 text-xs text-rose-600">
                      {rowErr[idx]}
                    </div>
                  )}
                </div>

                {/* Remove row */}
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  className="inline-flex items-center justify-center rounded-md p-2 hover:bg-slate-100 text-slate-600 mt-0.5"
                  title="Remove"
                  disabled={saving || rows.length <= 1}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          {!canAddMore && dateMax && (
            <div className="mt-2 text-xs text-slate-500">
              You can log time only between {dateMin} and {dateMax}.
            </div>
          )}

          {err && <div className="mt-3 text-sm text-rose-600">{err}</div>}
        </div>
      </div>
    </div>
  );
}
