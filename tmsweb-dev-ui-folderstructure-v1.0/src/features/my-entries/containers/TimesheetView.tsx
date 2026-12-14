// TimesheetView.tsx
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  timesheetService,
  type TimesheetStatus,
} from "@/features/my-entries/services/TimesheetService";
import TodayView from "@/features/my-entries/components/TodayView";
import WeeklyView, { formatWeekRange } from "@/features/my-entries/components/WeeklyView";
import Toasts, { Toast } from "@/features/my-entries/forms/Toasts";
const CalendarPicker = dynamic(
  () => import("@/features/my-entries/forms/CalendarPicker"),
  { ssr: false }
);
import {
  employeeDirectoryService,
  biometricService,
  slaConfigService,
  type BiometricEntry,
  type TimesheetSlaViewProfile,
} from "@features/my-entries/services/MyEntriesService";
import { DEFAULT_REGION_CODES, SLA_ROUTES } from "@/constants/APIConstants/myentries/MyEntriesConstants";
import { useApprovers } from "@/features/my-entries/hooks/useApprovers";

function toLocalYMD(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function addDays(d: Date, days: number) {
  const nd = new Date(d);
  nd.setDate(d.getDate() + days);
  return nd;
}
function addMonths(d: Date, n: number) {
  const nd = new Date(d);
  nd.setMonth(d.getMonth() + n);
  return nd;
}
function startOfWeekSunday(iso: string) {
  const d = new Date(iso + "T00:00:00");
  const dow = d.getDay();
  d.setDate(d.getDate() - dow);
  return toLocalYMD(d);
}
function endOfWeekFromStart(from: string) {
  const d0 = new Date(from + "T00:00:00");
  d0.setDate(d0.getDate() + 6);
  return toLocalYMD(d0);
}
function startOfMonth(d: Date) {
  return toLocalYMD(new Date(d.getFullYear(), d.getMonth(), 1));
}
function endOfMonth(d: Date) {
  return toLocalYMD(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}
function formatSingleDate(iso: string) {
  if (!iso) return "";
  const dt = new Date(iso + "T00:00:00");
  return dt.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function formatMonthTitle(from: string) {
  if (!from) return "";
  const d = new Date(from + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}
function formatRangeHuman(from: string, to: string) {
  if (!from || !to) return "";
  const f = new Date(from + "T00:00:00");
  const t = new Date(to + "T00:00:00");

  if (from === to)
    return f.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const sameMonthYear =
    f.getFullYear() === t.getFullYear() && f.getMonth() === t.getMonth();

  if (sameMonthYear) {
    const dayFmt = new Intl.DateTimeFormat(undefined, { day: "2-digit" });
    const monthYearFmt = new Intl.DateTimeFormat(undefined, {
      month: "short",
      year: "numeric",
    });
    return `${dayFmt.format(f)}–${dayFmt.format(t)} ${monthYearFmt.format(f)}`;
  }

  const fullFmt = new Intl.DateTimeFormat(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  return `${fullFmt.format(f)} – ${fullFmt.format(t)}`;
}
function enumerateDays(from: string, to: string) {
  const out: string[] = [];
  let d = new Date(from + "T00:00:00");
  const end = new Date(to + "T00:00:00");
  while (d <= end) {
    out.push(toLocalYMD(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}
function parseLocalYMDFromUTC(utcIso: string) {
  const d = new Date(utcIso);
  return toLocalYMD(d);
}
const DEFAULT_SLA_REGIONS: string[] = DEFAULT_REGION_CODES;
const DOW_TO_JS: Record<string, number> = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
};
function toFrequencyLabel(f?: string) {
  switch ((f || "").toUpperCase()) {
    case "DAILY":
      return "Daily";
    case "WEEKLY":
      return "Weekly";
    case "MONTHLY_STANDARD":
      return "Monthly Standard";
    case "MONTHLY_CROSS":
      return "Monthly Cross";
    default:
      return f || "";
  }
}
type TimeframeMode = "weekly" | "monthly";
function toTimeframeMode(f?: string): TimeframeMode {
  switch ((f || "").toUpperCase()) {
    case "DAILY":
      return "weekly";
    case "WEEKLY":
      return "weekly";
    case "MONTHLY_STANDARD":
    case "MONTHLY_CROSS":
      return "monthly";
    default:
      return "weekly";
  }
}
function isWeeklyEnabled(
  dateISO: string,
  start?: string,
  end?: string
): boolean {
  if (!start || !end) return true;
  const d = new Date(dateISO + "T00:00:00");
  const dow = d.getDay();
  const s = DOW_TO_JS[start.toUpperCase()] ?? 0;
  const e = DOW_TO_JS[end.toUpperCase()] ?? 6;
  return s <= e ? dow >= s && dow <= e : dow >= s || dow <= e;
}
function isMonthlyStandardEnabled(
  dateISO: string,
  startDay?: number,
  endDay?: number
) {
  if (!startDay || !endDay) return true;
  const d = new Date(dateISO + "T00:00:00");
  const dom = d.getDate();
  return dom >= startDay && dom <= endDay;
}
function daysInMonth(year: number, month1Based: number) {
  return new Date(year, month1Based, 0).getDate();
}
function isMonthlyCrossEnabled(
  dateISO: string,
  startDay?: number,
  endDay?: number,
  startMonth?: number,
  endMonth?: number
): boolean {
  if (!startDay || !endDay || !startMonth || !endMonth) return true;

  const d = new Date(dateISO + "T00:00:00");
  const year = d.getFullYear();

  let start = new Date(year, startMonth - 1, startDay);
  let end = new Date(year, endMonth - 1, endDay);

  if (end < start) {
    if (d >= start) {
      end = new Date(year + 1, endMonth - 1, endDay);
    } else {
      start = new Date(year - 1, startMonth - 1, startDay);
    }
  }

  return d >= start && d <= end;
}

type Preset =
  | "auto"
  | "this_week"
  | "last_week"
  | "this_month"
  | "last_month"
  | "this_year"
  | "custom";
function getPresetRange(
  p: Preset,
  custom?: { from: string; to: string } | null
) {
  const today = new Date();
  const todayISO = toLocalYMD(today);

  switch (p) {
    case "this_week": {
      const f = startOfWeekSunday(todayISO);
      const t = endOfWeekFromStart(f);
      return { from: f, to: t };
    }
    case "last_week": {
      const thisStart = startOfWeekSunday(todayISO);
      const prevStart = toLocalYMD(addDays(new Date(thisStart + "T00:00:00"), -7));
      const t = endOfWeekFromStart(prevStart);
      return { from: prevStart, to: t };
    }
    case "this_month": {
      const f = startOfMonth(today);
      const t = endOfMonth(today);
      return { from: f, to: t };
    }
    case "last_month": {
      const lm = new Date(today.getFullYear(), today.getMonth() - 1, 15);
      const f = startOfMonth(lm);
      const t = endOfMonth(lm);
      return { from: f, to: t };
    }
    case "this_year": {
      const f = toLocalYMD(new Date(today.getFullYear(), 0, 1));
      const t = toLocalYMD(new Date(today.getFullYear(), 11, 31));
      return { from: f, to: t };
    }
    case "custom": {
      return {
        from: custom?.from ?? todayISO,
        to: custom?.to ?? custom?.from ?? todayISO,
      };
    }
    default:
      return { from: todayISO, to: todayISO };
  }
}

function parseHHMMToMinutes(hhmm?: string): number | null {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(":").map((v) => parseInt(v, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return Math.max(0, Math.min(23, h)) * 60 + Math.max(0, Math.min(59, m));
}
function computeMonthlyCrossRange(pivot: Date, startDay: number) {
  const from = new Date(pivot.getFullYear(), pivot.getMonth(), startDay);
  const to = new Date(pivot.getFullYear(), pivot.getMonth() + 1, startDay);
  return {
    from: toLocalYMD(from),
    to: toLocalYMD(to),
  };
}

function isDateEnabledForMonthlyStandard(
  isoDate: string,
  endDay: number
): boolean {
  const day = Number(isoDate.split("-")[2]);
  return day > endDay;
}

function isWithinDailyWindow(
  dateISO: string,
  startTime?: string,
  endTime?: string
): boolean {
  const todayISO = toLocalYMD(new Date());
  if (dateISO !== todayISO) return false;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const start = parseHHMMToMinutes(startTime);
  const end = parseHHMMToMinutes(endTime);

  if (start == null || end == null) return true;
  if (end >= start) return nowMinutes >= start && nowMinutes <= end;
  return nowMinutes >= start || nowMinutes <= end;
}

function computeWeeklyWindow(
  viewFromISO: string,
  viewToISO: string,
  startDayOfWeek?: string,
  endDayOfWeek?: string,
  startTime?: string,
  endTime?: string
): { allowedNow: boolean; windowStart: Date; windowEnd: Date } | null {
  if (!startDayOfWeek || !endDayOfWeek || !startTime || !endTime) return null;

  const startDow = DOW_TO_JS[startDayOfWeek.toUpperCase()];
  const endDow = DOW_TO_JS[endDayOfWeek.toUpperCase()];
  if (startDow == null || endDow == null) return null;
  const fromDate = new Date(viewFromISO + "T00:00:00");
  const firstDowOnOrAfter = (base: Date, dow: number) => {
    const d = new Date(base);
    const diff = (dow - d.getDay() + 7) % 7;
    d.setDate(d.getDate() + diff);
    return d;
  };

  const startDate = firstDowOnOrAfter(fromDate, startDow);
  const endDate = firstDowOnOrAfter(fromDate, endDow);
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  const windowStart = new Date(
    `${toLocalYMD(startDate)}T${String(sh).padStart(2, "0")}:${String(sm).padStart(
      2,
      "0"
    )}:00`
  );
  let windowEnd = new Date(
    `${toLocalYMD(endDate)}T${String(eh).padStart(2, "0")}:${String(em).padStart(
      2,
      "0"
    )}:00`
  );
  if (windowEnd < windowStart) {
    windowEnd.setDate(windowEnd.getDate() + 7);
  }

  const now = new Date();
  const allowedNow = now >= windowStart && now <= windowEnd;
  return { allowedNow, windowStart, windowEnd };
}

function computeMonthlyStandardWindow(
  viewFromISO: string,
  startDay?: number,
  endDay?: number,
  startTime?: string,
  endTime?: string
): { allowedNow: boolean; windowStart: Date; windowEnd: Date } | null {
  if (!startDay || !endDay || !startTime || !endTime) return null;

  const base = new Date(viewFromISO + "T00:00:00");
  const year = base.getFullYear();
  const month = base.getMonth();
  const lastDom = new Date(year, month + 1, 0).getDate();
  const sd = Math.min(startDay, lastDom);
  const ed = Math.min(endDay, lastDom);
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  const windowStart = new Date(year, month, sd, sh, sm, 0, 0);
  const windowEnd = new Date(year, month, ed, eh, em, 0, 0);
  const now = new Date();
  const allowedNow = now >= windowStart && now <= windowEnd;

  return { allowedNow, windowStart, windowEnd };
}

export default function TimesheetView() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [activeTab, setActiveTab] = useState<"today" | "timeframe">("timeframe");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [sla, setSla] = useState("");
  const [calOpen, setCalOpen] = useState(false);
  const [pivot, setPivot] = useState<Date>(() => {
    const today = new Date();
    return today;
  });

  const employeeId =
    typeof window !== "undefined"
      ? sessionStorage.getItem("empId") ?? sessionStorage.getItem("employeeId") ?? ""
      : "";

  const { approvers } = useApprovers(employeeId);

  const [preset, setPreset] = useState<Preset>("auto");
  const [customRange, setCustomRange] = useState<{ from: string; to: string } | null>(
    null
  );
  const [timeframeMode, setTimeframeMode] = useState<TimeframeMode>("weekly");
  const [frequencyBadge, setFrequencyBadge] = useState<string>("");
  const [dayStatusByDate, setDayStatusByDate] = useState<
    Record<string, TimesheetStatus | undefined>
  >({});
  const [backendTotalsByDate, setBackendTotalsByDate] = useState<
    Record<string, { minutes: number; hhmm: string }>
  >({});
  const pushToast = (t: Toast) => setToasts((prev) => [...prev, t]);
  const popToast = (id: string) => setToasts((prev) => prev.filter((x) => x.id !== id));
  const [slaProfile, setSlaProfile] = useState<TimesheetSlaViewProfile | null>(null);
  const { from, to, effectiveView } = useMemo(() => {
    if (preset === "auto") {
      const isoPivot = toLocalYMD(pivot);

      if (activeTab === "today")
        return { from: isoPivot, to: isoPivot, effectiveView: "today" as const };

      switch (timeframeMode) {
        case "weekly": {
          const wkFrom = startOfWeekSunday(isoPivot);
          const wkTo = endOfWeekFromStart(wkFrom);
          return { from: wkFrom, to: wkTo, effectiveView: "weekly" as const };
        }
        case "monthly": {
          const d = new Date(isoPivot + "T00:00:00");
          const freq = (slaProfile?.frequency || "").toUpperCase();

          if (freq === "MONTHLY_CROSS" && slaProfile?.startDayOfMonth) {
            const range = computeMonthlyCrossRange(d, slaProfile.startDayOfMonth);
            return { from: range.from, to: range.to, effectiveView: "weekly" };
          }

          return {
            from: startOfMonth(d),
            to: endOfMonth(d),
            effectiveView: "weekly",
          };
        }
      }
    }

    const pr = getPresetRange(preset, customRange);
    const view = pr.from === pr.to ? ("today" as const) : ("weekly" as const);
    return { from: pr.from, to: pr.to, effectiveView: view };
  }, [preset, customRange, activeTab, pivot, timeframeMode, slaProfile]);

  const loadRange = useCallback(
    async (view: "today" | "weekly", f: string, t: string) => {
      setLoading(true);
      try {
        const res: any = await timesheetService.fetchTimesheet(f, t, view);
        setData(res?.data);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!data?.entries?.length) return;

    const dates = data.entries
      .map((e: any) => new Date(e.logDate))
      .filter((d: Date) => !isNaN(d.getTime()));

    if (dates.length === 0) return;

    const latest = new Date(Math.max(...dates.map((d: Date) => d.getTime())));
    setPivot(latest);
  }, [data]);

  useEffect(() => {
    loadRange(effectiveView, from, to);
    const fetchSla = async () => {
      try {
        const url = `${SLA_API_BASE_URL}${SLA_ROUTES.GET_SLA_TIME()}`;
        const res = await fetch(url, { method: "GET" });
        const txt = await res.text();
        setSla(txt);
      } catch {
        setSla("");
      }
    };

    fetchSla();
    const intervalId = setInterval(fetchSla, 60000);
    return () => clearInterval(intervalId);
  }, [effectiveView, from, to, loadRange, preset, activeTab]);
  const [restrictionsByDate, setRestrictionsByDate] = useState<
    Record<string, { blocked: boolean; reason?: string }>
  >({});

  useEffect(() => {
    let cancelled = false;
    let tick: number | undefined;

    async function run() {
      try {
        const profile: TimesheetSlaViewProfile =
          await slaConfigService.getTimesheetSlaViewProfile(DEFAULT_SLA_REGIONS);

        setSlaProfile(profile);
        setFrequencyBadge(toFrequencyLabel(profile.frequency));
        setTimeframeMode(toTimeframeMode(profile.frequency));

        if (cancelled) return;

        const label = toFrequencyLabel(profile?.frequency);
        setFrequencyBadge(label);
        setTimeframeMode(toTimeframeMode(profile?.frequency));

        const dates = enumerateDays(from, to);
        const weeklyWindow =
          (profile.frequency ?? "").toUpperCase() === "WEEKLY"
            ? computeWeeklyWindow(
                from,
                to,
                profile.startDayOfWeek,
                profile.endDayOfWeek,
                profile.startTime,
                profile.endTime
              )
            : null;

        const monthlyStdWindow =
          (profile.frequency ?? "").toUpperCase() === "MONTHLY_STANDARD"
            ? computeMonthlyStandardWindow(
                from,
                profile.startDayOfMonth,
                profile.endDayOfMonth,
                profile.startTime,
                profile.endTime
              )
            : null;

        const startDow = profile.startDayOfWeek
          ? DOW_TO_JS[profile.startDayOfWeek.toUpperCase()]
          : undefined;
        const endDow = profile.endDayOfWeek
          ? DOW_TO_JS[profile.endDayOfWeek.toUpperCase()]
          : undefined;

        const dowInRange = (dow: number, s?: number, e?: number) => {
          if (s == null || e == null) return true;
          return s <= e ? dow >= s && dow <= e : dow >= s || dow <= e;
        };

        const computeByDate = (): Record<string, { blocked: boolean; reason?: string }> => {
          const byDate: Record<string, { blocked: boolean; reason?: string }> = {};

          for (const iso of dates) {
            let enabled = true;
            let reason: string | undefined;

            switch ((profile.frequency ?? "").toUpperCase()) {
              case "DAILY": {
                const inWindow = isWithinDailyWindow(iso, profile.startTime, profile.endTime);
                enabled = inWindow;
                if (!inWindow) {
                  const todayISO = toLocalYMD(new Date());
                  if (iso !== todayISO) {
                    reason = "Daily SLA – only today allowed";
                  } else if (profile.startTime && profile.endTime) {
                    reason = `Outside SLA window (${profile.startTime}–${profile.endTime})`;
                  } else {
                    reason = "Outside SLA window";
                  }
                }
                break;
              }

              case "WEEKLY": {
                if (!weeklyWindow || startDow == null || endDow == null) {
                  enabled = false;
                  reason = "Invalid weekly SLA configuration";
                  break;
                }

                const dow = new Date(iso + "T00:00:00").getDay();
                const withinDow = dowInRange(dow, startDow, endDow);
                const withinTimeNow = weeklyWindow.allowedNow;

                enabled = withinDow && withinTimeNow;

                if (!enabled) {
                  if (!withinDow) {
                    reason = "Outside weekly SLA days";
                  } else {
                    reason = `Outside SLA window (${profile.startDayOfWeek} ${profile.startTime} – ${profile.endDayOfWeek} ${profile.endTime})`;
                  }
                }
                break;
              }
              case "MONTHLY_STANDARD": {
                if (!profile.startDayOfMonth || !profile.endDayOfMonth) {
                  enabled = false;
                  reason = "Invalid monthly SLA configuration";
                  break;
                }

                const d = new Date(iso + "T00:00:00");
                const dom = d.getDate();

                enabled = dom >= profile.startDayOfMonth && dom <= profile.endDayOfMonth;

                if (!enabled) {
                  reason = "Outside monthly SLA days";
                }
                break;
              }

              case "MONTHLY_CROSS": {
                const ok = isMonthlyCrossEnabled(
                  iso,
                  profile.startDayOfMonth,
                  profile.endDayOfMonth,
                  profile.startMonth,
                  profile.endMonth
                );

                enabled = ok;
                if (!ok) {
                  reason = "Outside monthly SLA range";
                }
                break;
              }

              default: {
                enabled = true;
                break;
              }
            }

            byDate[iso] = enabled
              ? { blocked: false }
              : { blocked: true, reason: reason ?? "Disabled by SLA" };
          }
          return byDate;
        };
        setRestrictionsByDate(computeByDate());
        if (["DAILY", "WEEKLY", "MONTHLY_STANDARD"].includes((profile.frequency ?? "").toUpperCase())) {
          if (tick) window.clearInterval(tick);
          tick = window.setInterval(() => {
            if (!cancelled) setRestrictionsByDate(computeByDate());
          }, 30_000);
        }
      } catch {
        setFrequencyBadge("");
        setRestrictionsByDate({});
        setTimeframeMode("weekly");
      }
    }

    run();

    return () => {
      cancelled = true;
      if (tick) window.clearInterval(tick);
    };
  }, [from, to]);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    async function fetchStatuses() {
      try {
        const employeeId =
          typeof window !== "undefined"
            ? sessionStorage.getItem("empId") || sessionStorage.getItem("employeeId") || ""
            : "";

        if (!employeeId) {
          setDayStatusByDate({});
          setBackendTotalsByDate({});
          return;
        }

        const map = await timesheetService.getRangeTotalsAndStatus(employeeId, from, to);
        if (cancelled) return;

        const statusMap: Record<string, TimesheetStatus | undefined> = {};
        const totalsMap: Record<string, { minutes: number; hhmm: string }> = {};

        for (const [day, v] of Object.entries(map)) {
          if (!day) continue;

          if (v?.status) statusMap[day] = v.status as TimesheetStatus;

          totalsMap[day] = {
            minutes: v?.minutes ?? 0,
            hhmm: v?.hhmm ?? "00:00",
          };
        }

        setDayStatusByDate(statusMap);
        setBackendTotalsByDate(totalsMap);
      } catch {
        if (!cancelled) {
          setDayStatusByDate({});
          setBackendTotalsByDate({});
        }
      }
    }

    fetchStatuses();
    timer = window.setInterval(fetchStatuses, 30000);
    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
    };
  }, [from, to]);
  const onTab = (t: "today" | "timeframe") => {
    setActiveTab(t);
    setPreset("auto");
  };

  const onTotals = (totals: any) => {
    setData((prev: any) => (prev ? { ...prev, totals } : prev));
  };

  const todayISO = data?.dateRange?.from ?? "";
  const loadedFrom = data?.dateRange?.from ?? from;
  const loadedTo = data?.dateRange?.to ?? to;
  const todayHHMM = data?.totals?.perDay?.[todayISO]?.hhmm ?? "00:00";
  const overallHHMM = data?.totals?.overallHHMM ?? "00:00";
  const periodTabLabel = useMemo(() => {
    if (frequencyBadge) return frequencyBadge;
    switch (timeframeMode) {
      case "monthly":
        return "Monthly";
      default:
        return "Weekly";
    }
  }, [frequencyBadge, timeframeMode]);

  const headerTime =
    activeTab === "timeframe"
      ? effectiveView === "today"
        ? todayHHMM
        : overallHHMM
      : todayHHMM;
  const headerRangeText =
    preset === "auto"
      ? activeTab === "timeframe"
        ? timeframeMode === "weekly"
          ? formatWeekRange(loadedFrom, loadedTo)
          : formatMonthTitle(loadedFrom)
        : formatSingleDate(todayISO)
      : formatRangeHuman(loadedFrom, loadedTo);

  const shift = (delta: number) => {
    setPreset("auto");
    setPivot((p) => {
      if (activeTab === "today") return addDays(p, delta);

      switch (timeframeMode) {
        case "weekly":
          return addDays(p, 7 * delta);
        case "monthly":
          return addMonths(p, delta);
      }
    });
  };

  const handleCalApply = (f: string, t: string) => {
    if (f === t) {
      setPreset("auto");
      const [y, m, d] = f.split("-").map((x) => parseInt(x, 10));
      setPivot(new Date(y, (m || 1) - 1, d || 1));
    } else {
      setPreset("custom");
      setCustomRange({ from: f, to: t });
    }
  };

  const [biometricByDay, setBiometricByDay] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        const employeeNumber =
          typeof window !== "undefined" ? sessionStorage.getItem("employeeNumber") || "" : "";

        if (!employeeNumber) {
          setBiometricByDay({});
          return;
        }
        const entries: BiometricEntry[] =
          await biometricService.getTimeEntriesByEmployeeNumber(employeeNumber);
        if (cancelled) {
          return;
        }

        const allMap: Record<string, string> = {};
        for (const e of entries) {
          const day = parseLocalYMDFromUTC(e.processDate);
          const hhmm = (e.workTimeHHMM || "").trim();
          if (hhmm) allMap[day] = hhmm;
        }

        const scoped: Record<string, string> = {};
        for (const d of enumerateDays(from, to)) {
          if (allMap[d]) {
            scoped[d] = allMap[d];
          }
        }

        setBiometricByDay(scoped);
      } catch (err) {
        setBiometricByDay({});
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [from, to]);

  const loadBiometricByRange = useCallback(
    async (employeeId: string, f: string, t: string): Promise<Record<string, string>> => {
      try {
        const employeeNumber =
          typeof window !== "undefined" ? sessionStorage.getItem("employeeNumber") || "" : "";

        if (!employeeNumber) {
          return {};
        }

        const entries: BiometricEntry[] =
          await biometricService.getTimeEntriesByEmployeeNumber(employeeNumber);

        const wanted = new Set(enumerateDays(f, t));

        const out: Record<string, string> = {};
        for (const e of entries) {
          const dkey = parseLocalYMDFromUTC(e.processDate);
          const hhmm = (e.workTimeHHMM || "").trim();

          if (!wanted.has(dkey)) continue;
          if (hhmm) {
            out[dkey] = hhmm;
          }
        }

        return out;
      } catch (err) {
        return {};
      }
    },
    []
  );

  const dataWithRestrictions = useMemo(() => {
    if (!data) return data;

    const existing = data.restrictions?.byDate ?? {};
    const merged: Record<string, { blocked: boolean; reason?: string }> = {
      ...existing,
      ...restrictionsByDate,
    };

    const dates = enumerateDays(from, to);
    for (const d of dates) {
      const status = dayStatusByDate[d];
      if (status === "APPROVED") {
        merged[d] = { blocked: true, reason: "Approved – editing locked" };
        continue;
      }
      if (status === "LOCKED") {
        merged[d] = { blocked: true, reason: "Locked" };
        continue;
      }

      const slaBlocked = restrictionsByDate[d]?.blocked === true;
      if (!slaBlocked) {
        if (!merged[d] || merged[d].blocked) merged[d] = { blocked: false };
      } else {
        merged[d] = {
          blocked: true,
          reason: restrictionsByDate[d]?.reason || "Disabled by SLA",
        };
      }
    }

    return {
      ...data,
      restrictions: { ...(data.restrictions ?? {}), byDate: merged },
      timesheetDayStatusByDate: dayStatusByDate,
      timesheetBackendTotalsByDate: backendTotalsByDate,
    };
  }, [data, restrictionsByDate, dayStatusByDate, backendTotalsByDate, from, to]);

  return (
    <div className="h-170 pt-2 overflow-hidden bg-white">
      <Toasts items={toasts} onClose={popToast} />

      <div className="h-full w-full max-w-7xl mx-auto flex flex-col">
        <div className="mt-0 flex items-center justify-between gap-2 flex-nowrap">
          <div className="flex items-center gap-0 shrink-0">
            {(["today", "timeframe"] as const).map((tab) => {
              const label = tab === "timeframe" ? periodTabLabel : "Today";
              return (
                <button
                  key={tab}
                  onClick={() => onTab(tab)}
                  className={[
                    "inline-flex items-center h-10 px-3 text-sm font-semibold capitalize transition-all",
                    activeTab === tab
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-400 border-b-2 border-transparent hover:text-gray-600",
                  ].join(" ")}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {activeTab !== "today" && (
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-1">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6B7280"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="text-sm font-bold text-gray-800 tabular-nums">
                  {headerTime}
                </span>
              </div>

              <div className="w-px h-5 bg-gray-200" />

              <div className="flex items-center gap-0.5 flex-nowrap">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6B7280"
                  strokeWidth="2"
                  className="shrink-0 mr-1"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>

                <span className="text-sm font-semibold text-gray-800 max-w-[180px] truncate">
                  {headerRangeText}
                </span>

                <button
                  onClick={() => shift(-1)}
                  className="p-1 hover:bg-gray-100 rounded-md transition-colors ml-0.5"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="2"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>

                <button
                  onClick={() => shift(1)}
                  className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6B7280"
                    strokeWidth="2"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </div>

              <div className="w-px h-5 bg-gray-200" />

              <button
                onClick={() => setCalOpen(true)}
                className="p-1.5 hover:bg-blue-50 hover:text-blue-600 rounded-lg text-gray-500"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="20" y2="18" />
                  <circle cx="9" cy="6" r="2" fill="white" />
                  <circle cx="15" cy="12" r="2" fill="white" />
                  <circle cx="9" cy="18" r="2" fill="white" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div className="px-5 pt-3 flex-1 min-h-0 overflow-hidden pb-2">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 text-gray-400">
                <svg
                  className="animate-spin"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                <span className="text-sm">Loading timesheet…</span>
              </div>
            </div>
          ) : (
            data &&
            (activeTab === "today" ? (
              <TodayView
                data={dataWithRestrictions}
                onTotals={onTotals}
                pushToast={pushToast}
                approvers={approvers}
                biometricByDay={biometricByDay}
                loadBiometricByRange={loadBiometricByRange}
              />
            ) : (
              <WeeklyView
                data={dataWithRestrictions}
                refresh={() => loadRange("weekly", from, to)}
                onTotals={onTotals}
                pushToast={pushToast}
                showTopToolbar={false}
                approvers={approvers}
                biometricByDay={biometricByDay}
                rangeFrom={from}
                rangeTo={to}
                leaveHolidayConfig={null}
                payrollEndDate={null}
              />
            ))
          )}
        </div>
      </div>

      {mounted && calOpen && (
        <CalendarPicker
          open={calOpen}
          onClose={() => setCalOpen(false)}
          onApply={handleCalApply}
          initialFrom={from}
          initialTo={to}
        />
      )}
    </div>
  );
}