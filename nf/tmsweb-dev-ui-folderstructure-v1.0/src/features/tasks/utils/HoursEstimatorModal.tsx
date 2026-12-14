"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";


import { Clock } from "lucide-react";

import { showToast } from "@/shared/Toast/toast";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import { formatDateTimeByConfig, normalizeConfig } from "@/shared/utils/general_config/settingtime";
import { configService } from "@/features/settings/generalConfig/service/generalConfigService";
import { DateRange, formatDayLabel, formatDisplayPeriod } from "@/shared/utils/datetime";

type HoursByISO = Record<string, string>;

function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}
function parseFlexibleTimeToMinutes(input: string): number | null {
  const s = (input || "").trim();
  if (/^\d{1,2}:\d{2}$/.test(s)) {
    const [hh, mm] = s.split(":").map(Number);
    if (mm < 0 || mm > 59) return null;
    return hh * 60 + mm;
  }
  if (/^\d{1,2}$/.test(s)) {
    const hh = Number(s);
    return hh * 60;
  }
  if (/^\d{1,2}\.\d{1,2}$/.test(s)) {
    const [hpart, mpart] = s.split(".");
    const hh = Number(hpart);
    let mm = mpart.length === 1 ? Number(mpart) * 10 : Number(mpart);
    if (Number.isNaN(mm) || mm < 0 || mm > 59) return null;
    return hh * 60 + mm;
  }
  return null;
}
function minutesToHHMM(minutes: number): string {
  const m = Math.max(0, minutes);
  const h = Math.floor(m / 60);
  const r = m % 60;
  return `${String(h).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function isAcceptableTyping(val: string) {
  return /^\d{0,2}([:.]\d{0,2})?$/.test(val) || val === "";
}
function normalizeToHHMM(val: string): string {
  const mins = parseFlexibleTimeToMinutes(val);
  return mins === null ? "00:00" : minutesToHHMM(mins);
}
function atUTC00(d: Date | null | undefined): Date | null {
  if (!d) return null;
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}
function addDaysUTC(d: Date, n: number): Date {
  const copy = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  );
  copy.setUTCDate(copy.getUTCDate() + n);
  return copy;
}
function daysInRangeUTC(
  range: { start: Date | null; end: Date | null },
  includeWeekends = true
): Date[] {
  const { start, end } = range;
  if (!start || !end) return [];
  const out: Date[] = [];
  let cur = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())
  );
  const stop = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())
  );
  while (cur <= stop) {
    if (includeWeekends) out.push(cur);
    else {
      const wd = cur.getUTCDay();
      if (wd !== 0 && wd !== 6) out.push(cur);
    }
    cur = addDaysUTC(cur, 1);
  }
  return out;
}
function isWeekendUTC(d: Date) {
  const w = d.getUTCDay();
  return w === 0 || w === 6;
}

type RecurringState = {
  open: boolean;
  duration: string;
  includeWeekends: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (hoursByDay: HoursByISO, totalHHMM: string) => void;
  onCancel: () => void;
  period: DateRange;
  initial: HoursByISO;
  maxPerDayHHMM?: string;
};

export default function HoursEstimatorModal({
  open,
  onClose,
  onSave,
  onCancel,
  period,
  initial,
  maxPerDayHHMM,
}: Props) {
  const node = typeof window !== "undefined" ? document.body : null;

  const [hours, setHours] = useState<HoursByISO>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [recurring, setRecurring] = useState<RecurringState>({
    open: false,
    duration: "00:00",
    includeWeekends: false,
  });
  const maxPerDayMinutes = useMemo(() => {
    if (!maxPerDayHHMM) return null;
    const m = parseFlexibleTimeToMinutes(maxPerDayHHMM);
    return m === null ? null : m;
  }, [maxPerDayHHMM]);

  const periodStartIso = period?.start ? period.start.toISOString() : null;
  const periodEndIso = period?.end ? period.end.toISOString() : null;

  const [dateCfg, setDateCfg] = useState<ReturnType<
    typeof normalizeConfig
  > | null>(null);
  const [cfgLoading, setCfgLoading] = useState(false);

  const normalized = useMemo(
    () => ({
      start: atUTC00(period?.start || null),
      end: atUTC00(period?.end || null),
    }),
    [periodStartIso, periodEndIso]
  );
  const periodLabel = useMemo(() => {
    const s = normalized.start,
      e = normalized.end;
    if (!s || !e) return "No period";
    if (!dateCfg) return formatDisplayPeriod(normalized); // fallback while loading
    const sTxt = formatDateTimeByConfig(s, dateCfg, false);
    const eTxt = formatDateTimeByConfig(e, dateCfg, false);
    return `${sTxt} – ${eTxt}`;
  }, [normalized.start?.getTime?.(), normalized.end?.getTime?.(), dateCfg]);

  const allDays = useMemo(
    () => daysInRangeUTC(normalized, true),
    [normalized.start?.getTime(), normalized.end?.getTime()]
  );

  const visibleDays = useMemo(
    () =>
      recurring.includeWeekends
        ? allDays
        : allDays.filter((d) => !isWeekendUTC(d)),
    [allDays, recurring.includeWeekends]
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!open) {
        if (alive) setDateCfg(null);
        return;
      }
      try {
        setCfgLoading(true);
        const raw = await configService.getDateTime();
        const cfg = normalizeConfig(raw);
        if (alive) setDateCfg(cfg);
      } catch {
        if (alive) setDateCfg(null);
      } finally {
        if (alive) setCfgLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (!normalized.start || !normalized.end) {
      setHours({});
      setRecurring({ open: false, duration: "00:00", includeWeekends: false });
      return;
    }
    const isoSet = new Set(
      daysInRangeUTC(normalized, true).map((d) => toISODate(d))
    );
    const filteredInitial = Object.fromEntries(
      Object.entries(initial || {}).filter(([iso]) => isoSet.has(iso))
    );
    setHours(filteredInitial);
    setRecurring({ open: false, duration: "00:00", includeWeekends: false });
  }, [open, initial, normalized.start?.getTime(), normalized.end?.getTime()]);

  // useEffect(() => {
  //   if (!open) return;
  //   if (!normalized.start || !normalized.end) {
  //     setHours({});
  //     return;
  //   }
  //   const isoSet = new Set(
  //     daysInRangeUTC(normalized, true).map((d) => toISODate(d))
  //   );
  //   setHours((prev) => {
  //     const trimmed = Object.fromEntries(
  //       Object.entries(prev).filter(([iso]) => isoSet.has(iso))
  //     );
  //     return trimmed;
  //   });
  // }, [open, normalized.start?.getTime(), normalized.end?.getTime()]);

  useEffect(() => {
    if (!open) return;
    if (!normalized.start || !normalized.end) {
      setHours({});
      setRecurring({ open: false, duration: "00:00", includeWeekends: false });
      return;
    }
    const isoSet = new Set(
      daysInRangeUTC(normalized, true).map((d) => toISODate(d))
    );

    // Filter to current range
    const filteredInitial = Object.fromEntries(
      Object.entries(initial || {}).filter(([iso]) => isoSet.has(iso))
    );

    // Cap each entry silently to avoid many toasts
    const cappedInitial = Object.fromEntries(
      Object.entries(filteredInitial).map(([iso, v]) => {
        const norm = normalizeToHHMM(v);
        const capped = capToMaxSilent(norm);
        return [iso, capped];
      })
    );

    setHours(cappedInitial);
    setRecurring({ open: false, duration: "00:00", includeWeekends: false });
  }, [open, initial, normalized.start?.getTime(), normalized.end?.getTime()]);

  const totalHHMM = useMemo(() => {
    const minutes = Object.values(hours).reduce((sum, v) => {
      const m =
        parseFlexibleTimeToMinutes(v) ??
        parseFlexibleTimeToMinutes(v.replace(":", "."));
      const asMinutes =
        m !== null
          ? m
          : (() => {
              const strict = /^(\d{1,2}):([0-5]\d)$/.exec(v || "");
              return strict ? Number(strict[1]) * 60 + Number(strict[2]) : 0;
            })();
      return sum + asMinutes;
    }, 0);
    return minutesToHHMM(minutes);
  }, [hours]);

  if (!open || !node) return null;

  // function applyRecurring() {
  //   const dur = normalizeToHHMM(recurring.duration);
  //   const mins = parseFlexibleTimeToMinutes(dur) ?? 0;
  //   const next: HoursByISO = { ...hours };
  //   visibleDays.forEach((d) => (next[toISODate(d)] = minutesToHHMM(mins)));
  //   setHours(next);
  //   setRecurring((s) => ({ ...s, open: false }));
  // }
  function applyRecurring() {
    const norm = normalizeToHHMM(recurring.duration);
    const capped = capToMaxSilent(norm); // cap without spamming toasts

    // If capping was needed, update the field and (optionally) toast once
    if (capped !== norm) {
      setRecurring((s) => ({ ...s, duration: capped }));
      showToast(
        "warning",
        `Estimated hours exceed the maximum hrs (${maxPerDayHHMM})`
      );
    }

    const mins =
      parseFlexibleTimeToMinutes(capped) ??
      (maxPerDayMinutes !== null ? maxPerDayMinutes : 0);

    const next: HoursByISO = { ...hours };
    visibleDays.forEach((d) => (next[toISODate(d)] = minutesToHHMM(mins)));
    setHours(next);
    setRecurring((s) => ({ ...s, open: false }));
  }

  function clearAll() {
    setHours({});
  }

  function handleCloseX() {
    onSave(hours, totalHHMM);
    showToast("success", "Hours estimated successfully.");
    onClose();
  }
  function handleSafeSave() {
    // Re-cap all before save, and warn once if any were capped
    let cappedOnce = false;
    const next: HoursByISO = {};
    for (const d of visibleDays) {
      const iso = toISODate(d);
      const v = hours[iso] ?? "00:00";
      const norm = normalizeToHHMM(v);
      const capped = capToMaxSilent(norm);
      if (capped !== norm) cappedOnce = true;
      next[iso] = capped;
    }
    if (cappedOnce) {
      showToast(
        "warning",
        `Estimated hours exceed the maximum hrs (${maxPerDayHHMM}).`
      );
    }
    const total = Object.values(next).reduce(
      (acc, hhmm) => acc + (parseFlexibleTimeToMinutes(hhmm) ?? 0),
      0
    );
    onSave(next, minutesToHHMM(total));
    showToast("success", "Hours estimated successfully.");
    onClose();
  }

  function handleCancel() {
    setConfirmOpen(true);
  }
  // function capToMax(hhmm: string): string {
  //   const mins = parseFlexibleTimeToMinutes(hhmm);
  //   if (mins === null) return "00:00";
  //   if (maxPerDayMinutes !== null && mins > maxPerDayMinutes) {
  //     showToast("warning", `Capped to per-day max of ${maxPerDayHHMM}`);
  //     return minutesToHHMM(maxPerDayMinutes);
  //   }
  //   return minutesToHHMM(mins);
  // }
  function capToMaxWithToast(hhmm: string): string {
    const mins = parseFlexibleTimeToMinutes(hhmm);
    if (mins === null) return "00:00";
    if (maxPerDayMinutes !== null && mins > maxPerDayMinutes) {
      showToast(
        "warning",
        `Estimated hours exceed the maximum hrs (${maxPerDayHHMM})`
      );
      return minutesToHHMM(maxPerDayMinutes);
    }
    return minutesToHHMM(mins);
  }

  // Use this for bulk operations (init/apply/save) to avoid spamming toasts.
  function capToMaxSilent(hhmm: string): string {
    const mins = parseFlexibleTimeToMinutes(hhmm);
    if (mins === null) return "00:00";
    if (maxPerDayMinutes !== null && mins > maxPerDayMinutes) {
      return minutesToHHMM(maxPerDayMinutes);
    }
    return minutesToHHMM(mins);
  }

  return createPortal(
    <div className="fixed inset-0 z-[1500]" role="dialog" aria-modal="true">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={handleCloseX}
      />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className="relative w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl ring-1 ring-slate-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <div className="text-base font-semibold">
              Planned Date &amp; Hours
            </div>
            <button
              aria-label="Close"
              className="p-1 rounded hover:bg-slate-100 cursor-pointer text-slate-700"
              onClick={handleCloseX}
            >
              ✕
            </button>
          </div>
          <div className="px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm bg-slate-50 rounded-md px-3 py-1.5 ring-1 ring-slate-200">
                <span className="text-slate-500">📅</span>
                {/* <span className="font-medium">
                  {normalized.start && normalized.end
                    ? formatDisplayPeriod(normalized)
                    : "No period"}
                </span> */}
                <span className="font-medium">
                  {normalized.start && normalized.end
                    ? periodLabel
                    : "No period"}
                </span>
              </div>
              <div className="relative flex items-center gap-4">
                {/* {maxPerDayHHMM && (
                  <span className="text-xs text-slate-600">
                    Per-day max: <strong>{maxPerDayHHMM}</strong>
                  </span>
                )} */}

                <button
                  type="button"
                  onClick={clearAll}
                  className="text-sm text-slate-600 underline underline-offset-2 hover:text-slate-800 cursor-pointer"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setRecurring((s) => ({ ...s, open: !s.open }))}
                  className="text-sm text-blue-600 underline underline-offset-2 hover:text-blue-700 cursor-pointer"
                >
                  Recurring
                </button>
                {recurring.open && (
                  <div className="absolute right-0 top-full mt-2 w-64 rounded-xl shadow-2xl bg-white text-slate-900 ring-1 ring-slate-200 p-3 z-10">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium flex items-center gap-2">
                        <Clock
                          size={14}
                          className="text-slate-700"
                          aria-hidden="true"
                        />
                        Duration
                      </div>

                      <button
                        className="p-1 rounded hover:bg-slate-100 cursor-pointer"
                        onClick={() =>
                          setRecurring((s) => ({ ...s, open: false }))
                        }
                      >
                        ✕
                      </button>
                    </div>
                    <div className="mt-3">
                      {/* <input
                        type="text"
                        value={recurring.duration}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (isAcceptableTyping(v))
                            setRecurring((s) => ({ ...s, duration: v }));
                        }}
                        onBlur={(e) => {
                          const norm = normalizeToHHMM(e.target.value);
                          setRecurring((s) => ({ ...s, duration: norm }));
                        }}
                        placeholder="H.MM / HH:MM / H"
                        inputMode="decimal"
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600"
                      /> */}
                      <input
                        type="text"
                        value={recurring.duration}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (isAcceptableTyping(v))
                            setRecurring((s) => ({ ...s, duration: v }));
                        }}
                        onBlur={(e) => {
                          const norm = normalizeToHHMM(e.target.value);
                          // Cap here and reflect the capped value into the field
                          const capped = capToMaxSilent(norm);
                          setRecurring((s) => ({ ...s, duration: capped }));
                          // Optionally, if you prefer a toast when the field is capped:
                          if (
                            maxPerDayMinutes !== null &&
                            parseFlexibleTimeToMinutes(norm)! > maxPerDayMinutes
                          ) {
                            showToast(
                              "warning",
                              `Estimated hours exceed the maximum hrs (${maxPerDayHHMM})`
                            );
                          }
                        }}
                        placeholder="H.MM / HH:MM / H"
                        inputMode="decimal"
                        className="w-full rounded-md border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600"
                      />
                    </div>
                    <label className="mt-3 flex items-center gap-2 text-sm text-slate-800">
                      <input
                        type="checkbox"
                        checked={recurring.includeWeekends}
                        onChange={(e) =>
                          setRecurring((s) => ({
                            ...s,
                            includeWeekends: e.target.checked,
                          }))
                        }
                        className="accent-sky-600"
                      />
                      Include Sat &amp; Sun
                    </label>
                    <button
                      type="button"
                      onClick={applyRecurring}
                      className="mt-3 w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 text-white text-sm py-2 hover:from-sky-600 hover:to-indigo-600"
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4 rounded-lg overflow-hidden ring-1 ring-slate-200">
              <div className="grid grid-cols-2 bg-slate-50 text-xs font-medium text-slate-600 px-3 py-2">
                <div>Date</div>
                <div>Estimated Hours</div>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-200">
                {visibleDays.length === 0 ? (
                  <div className="px-3 py-4 text-sm text-slate-500">
                    Pick a Planned Period first.
                  </div>
                ) : (
                  visibleDays.map((d) => {
                    const iso = toISODate(d);
                    const val = hours[iso] ?? "00:00";
                    return (
                      <div
                        key={iso}
                        className="grid grid-cols-2 items-center px-3 py-2 bg-white"
                      >
                        {/* <div className="text-sm text-slate-900">
                          {formatDayLabel(d)}
                        </div> */}
                        <div className="text-sm text-slate-900">
                          {dateCfg
                            ? (() => {
                                const weekday = d.toLocaleDateString(
                                  undefined,
                                  { weekday: "short" }
                                );
                                const dateTxt = formatDateTimeByConfig(
                                  d,
                                  dateCfg,
                                  false
                                );
                                return `${weekday}, ${dateTxt}`;
                              })()
                            : formatDayLabel(d)}
                        </div>
                        <div>
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => {
                              const v = e.target.value;
                              if (isAcceptableTyping(v))
                                setHours((prev) => ({ ...prev, [iso]: v }));
                            }}
                            // onBlur={(e) => {
                            //   const norm = normalizeToHHMM(e.target.value);
                            //   setHours((prev) => ({ ...prev, [iso]: norm }));
                            // }}
                            onBlur={(e) => {
                              const norm = normalizeToHHMM(e.target.value);
                              const capped = capToMaxWithToast(norm);
                              setHours((prev) => ({ ...prev, [iso]: capped }));
                            }}
                            placeholder="H.MM / HH:MM / H"
                            inputMode="decimal"
                            className="w-28 rounded-md border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600"
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <div className="flex items-center justify-end gap-2 px-3 py-2 bg-slate-50">
                <div className="text-xs text-slate-600">Total</div>
                <div className="text-sm font-semibold text-slate-900">
                  {totalHHMM}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-4">
              {/* <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-sm border border-[#0077b6] text-[#0077b6] rounded-2xl hover:bg-blue-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onSave(hours, totalHHMM);
                  showToast("success", "Hours estimated successfully.");
                  onClose();
                }}
                className="px-4 py-2 text-sm text-white rounded-2xl bg-[#0077b6] hover:bg-[#005f8a]"
              >
                Save
              </button> */}

              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-sm border border-[#0077b6] text-[#0077b6] rounded-2xl hover:bg-blue-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSafeSave} // <-- use safe save
                className="px-4 py-2 text-sm text-white rounded-2xl bg-[#0077b6] hover:bg-[#005f8a]"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Discard changes?"
        message={
          <div className="text-sm text-slate-800">
            Your entries will be lost.
          </div>
        }
        confirmLabel="Yes, Discard"
        cancelLabel="Stay"
        confirmVariant="danger"
        onConfirm={() => {
          setConfirmOpen(false);
          onCancel();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>,
    node
  );
}
