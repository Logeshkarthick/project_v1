import type { Option } from "../types/timeEntries.types";

// ─── Period mapping helpers (FE UI ⟷ BE canonical) ───────────────────────────
export const toPastCanonical = (ui: string): string => {
  const k = ui.trim().toUpperCase().replace(/\s+/g, "_");
  if (k === "CURRENT_PAYCYCLE" || k === "CURRENT_PAY_CYCLE") return "CURRENT_PAYCYCLE";
  if (k === "CURRENT_MONTH") return "CURRENT_MONTH";
  return ui;
};

export const toFutureCanonical = (ui: string): string => {
  const k = ui.trim().toUpperCase().replace(/\s+/g, "_");
  if (k === "CURRENT_PAYCYCLE" || k === "CURRENT_PAY_CYCLE") return "CURRENT_PAYCYCLE";
  if (k === "SLA" || k === "CURRENT_TIMESHEET_SLA") return "CURRENT_TIMESHEET_SLA";
  return ui;
};

export const mapPeriodToUiOption = (
  val: string | undefined,
  opts: Option[],
  fallback: Option
): Option => {
  if (!val) return fallback;
  const k = val.trim().toUpperCase().replace(/\s+/g, "_");
  if (k === "CURRENT_PAYCYCLE" || k === "CURRENT_PAY_CYCLE")
    return opts.find(o => o.value === "current_paycycle") ?? fallback;
  if (k === "CURRENT_MONTH")
    return opts.find(o => o.value === "current_month") ?? fallback;
  if (k === "CURRENT_TIMESHEET_SLA" || k === "SLA")
    return opts.find(o => o.value === "sla") ?? fallback;
  return fallback;
};

// ─── Time validation helpers ──────────────────────────────────────────────────
export const parseHHMM = (v: string): { h: number; m: number } | null => {
  const m = v.match(/^(\d{1,3}):([0-5]\d)$/);
  if (!m) return null;
  return { h: parseInt(m[1], 10), m: parseInt(m[2], 10) };
};

export const isHHMMValidWithin24 = (v: string): { ok: boolean; msg: string } => {
  const p = parseHHMM(v);
  if (!p) return { ok: false, msg: "Format must be hh:mm (e.g. 08:00)" };
  const { h, m } = p;
  if (h === 0 && m === 0) return { ok: false, msg: "Maximum hours cannot be 00:00." };
  if (h > 24) return { ok: false, msg: "Maximum hours cannot exceed 24:00." };
  if (h === 24 && m !== 0) return { ok: false, msg: "24 hours must be entered as 24:00 exactly." };
  return { ok: true, msg: "" };
};

// ─── Enum helpers for Section 8 ──────────────────────────────────────────────
export const toUserTypeEnum = (label: string): string =>
  (label || "Approver").trim().toUpperCase().replace(/\s+/g, "_");

export const toActionEnum = (label: string): string => {
  const k = (label || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
  return k === "UNAPPROVE" || k === "UN_APPROVE" ? "UNAPPROVE" : "REJECT";
};

export const fromActionEnum = (val: string): Option => {
  const k = val.trim().toUpperCase();
  if (k === "UNAPPROVE") return { label: "Unapprove", value: "Unapprove" };
  return { label: "Reject", value: "Reject" };
};

export const fromUserTypeEnum = (val: string): Option => {
  const label = val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
  return { label, value: label };
};
