// TaskDetails.tsx
"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  HoursDTo,
  ReleaseLite,
  SprintLite,
  TemplateSection,
} from "../types/taskType";

import {
  Calendar,
  ChartBar,
  Clock,
  File,
  FileText,
  OctagonAlert,
  UserPlus,
} from "lucide-react";
import { taskService } from "../services/taskService";
import { decryptData } from "@/utils/Crypto/crypto";
import { employeeService } from "@/features/employees/services/employeeService";
import { ApiError, formatErrorForToast } from "../services/ApiError";
import { showToast } from "@/shared/Toast/toast";
import { formatDisplayPeriod } from "@/shared/utils/datetime";
import { formatUsingServiceConfig } from "@/shared/utils/general_config/settingtime";
import PeriodPicker from "./PeriodPicker";
import RichTextViewer from "./RichTextViewer";
import RichTextEditor from "./RichTextEditor";
import HoursEstimatorModal from "./HoursEstimatorModal";
import {
  getProjectReleaseSprints,
  getProjectSettingsById,
} from "@/features/project-settings/services/ProjectSettingsService";
import TaskEffortModal from "./TaskEffortModal";

function pickExactOptionFromConfigOptions(
  labelToSave: string,
  fieldConfig?: any
): string {
  const opts: string[] = Array.isArray(fieldConfig?.options)
    ? fieldConfig.options
    : [];
  if (!opts.length) return labelToSave;
  const target = String(labelToSave || "")
    .trim()
    .toLowerCase();
  const exact = opts.find((o) => String(o).trim().toLowerCase() === target);
  return exact || labelToSave;
}

function computeSprintOrdinal(
  spr: { id: string; name: string },
  sprintsForRelease: { id: string; name: string }[]
): number | null {
  // Prefer list position (stable for current UI)
  const idx = sprintsForRelease.findIndex((x) => x.id === spr.id);
  if (idx >= 0) return idx + 1;

  // Fallback: try parse number from name like "Sprint 3"
  const m = spr.name.match(/\d+/);
  return m ? parseInt(m[0], 10) : null;
}

/** Pretty label in VIEW mode when stored value is numeric */
function labelFromStoredSprint(
  stored: any,
  sprintsForRelease: { id: string; name: string }[]
): string {
  if (stored === undefined || stored === null || stored === "") return "—";
  if (typeof stored === "number") {
    const idx = stored - 1;
    if (idx >= 0 && idx < sprintsForRelease.length) {
      return sprintsForRelease[idx].name;
    }
    // Loose match by number inside the name
    const byNum = sprintsForRelease.find((s) => {
      const m = s.name.match(/\d+/);
      return m && parseInt(m[0], 10) === stored;
    });
    return byNum ? byNum.name : String(stored);
  }
  return String(stored);
}

function toISODateUTC(d: Date): string {
  return d.toISOString().slice(0, 10);
}
function addDaysUTC(d: Date, n: number): Date {
  const copy = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  );
  copy.setUTCDate(copy.getUTCDate() + n);
  return copy;
}
function eachDateISOInclusive(start: Date, end: Date): string[] {
  if (!start || !end) return [];
  const out: string[] = [];
  let cur = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())
  );
  const stop = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())
  );
  while (cur <= stop) {
    out.push(toISODateUTC(cur));
    cur = addDaysUTC(cur, 1);
  }
  return out;
}
const toCamel = (s: string) =>
  (s || "")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(" ")
    .map((w, i) =>
      i === 0
        ? w.toLowerCase()
        : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
    )
    .join("");
const sectionKeyFromName = (name: string) => toCamel(name);

function PaperclipSvg({ className = "h-4 w-4 text-slate-500" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M16.5 6.5l-9 9a3 3 0 104.243 4.243l9-9A5 5 0 107.379 3.379l-6.5 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CrossSvg({ className = "h-3 w-3" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M18 6L6 18M6 6l12 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Props = {
  task: any | null;
  templateName: string;
  sectionsCfg: TemplateSection[];
  sectionsData: Record<string, any>;
  loadingSections: boolean;
  projectId?: string;
  onSaveField: (
    sectionName: string,
    fieldLabel: string,
    newValue: any
  ) => void | Promise<void>;
  metrics: { totalEstimatedHours: string; totalSpentHours: string };
  onLogTime?: () => void;
  editMode?: boolean;

  showEstimatedHours?: boolean;
  showActualHours?: boolean;
  maxPerDayHHMM?: string;

  attachmentIds?: string[];
  onOpenAttachmentViewer?: (fileId?: string) => void;
  onAddAttachmentInline?: () => void;
  onEditAttachmentsChange?: (keepIds: string[]) => void;
  attachmentMetaMap?: Record<
    string,
    { fileName?: string; contentType?: string }
  >;
  canEditAttachments?: boolean;
};

function hhmmToMinutes(hhmm: string) {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(hhmm || "");
  if (!m) return 0;
  return Number(m[1]) * 60 + Number(m[2]);
}
function minutesToHHMM(mins: number) {
  const h = Math.floor(Math.max(0, mins) / 60);
  const m = Math.max(0, mins) % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
function sumHoursMap(map: Record<string, string> | undefined) {
  const total = Object.values(map || {}).reduce(
    (acc, v) => acc + hhmmToMinutes(v),
    0
  );
  return minutesToHHMM(total);
}
function toDateOrNull(s?: string | null) {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(+d) ? null : d;
}
function atUTC00(d: Date | null | undefined): Date | null {
  if (!d) return null;
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
}
function isPlannedLabel(name: string) {
  const lc = String(name || "").toLowerCase();
  return lc.includes("planned") || lc.includes("planning");
}

function FieldIcon({ label }: { label: string }) {
  const l = (label || "").toLowerCase();
  const common = { className: "h-4 w-4 text-slate-500" };
  if (l.includes("priority")) {
    return <OctagonAlert className="w-4 h-4" />;
  }
  if (l.includes("assign")) {
    return <UserPlus className="w-4 h-4" />;
  }

  if (l.includes("planned") || l.includes("period") || l.includes("date")) {
    return <Calendar className="w-4 h-4" />;
  }
  if (l.includes("actual") || l.includes("period") || l.includes("date")) {
    return <Calendar className="w-4 h-4" />;
  }
  if (
    l.includes("estimated") ||
    l.includes("actual") ||
    l.includes("hours") ||
    l.includes("time")
  ) {
    return <Clock className="w-4 h-4" />;
  }
  if (l.includes("description") || l.includes("note")) {
    return <File className="w-4 h-4" />;
  }
}

const priorityDotClass = (val?: string) => {
  const v = (val || "").toLowerCase();
  if (v === "low") return "bg-emerald-500";
  if (v === "medium") return "bg-sky-500";
  if (v === "high") return "bg-rose-500";
  return "bg-slate-400";
};

type Validation = { valid: boolean; msg?: string };

function validateField(value: any, field: any): Validation {
  const type = String(field.customFieldType || "").toUpperCase();
  const label = field.customFieldName || "Field";
  const cfg = field.config || {};
  const required = !!cfg.required;
  const isEmpty = (v: any) =>
    v === undefined || v === null || (typeof v === "string" && v.trim() === "");
  if (required && isEmpty(value))
    return { valid: false, msg: `${label} is required` };
  if (
    type === "SINGLE_LINE_TEXT" ||
    type === "MULTI_LINE_TEXT" ||
    type === "TEXT"
  ) {
    const s = String(value ?? "");
    if (typeof cfg.minLength === "number" && s.length < cfg.minLength) {
      return {
        valid: false,
        msg: `${label} must be at least ${cfg.minLength} characters`,
      };
    }
    if (typeof cfg.maxLength === "number" && s.length > cfg.maxLength) {
      return {
        valid: false,
        msg: `${label} must be at most ${cfg.maxLength} characters`,
      };
    }
    if (cfg.pattern) {
      try {
        const re = new RegExp(cfg.pattern);
        if (!re.test(s)) return { valid: false, msg: `${label} is invalid` };
      } catch {}
    }
  }
  if (type === "NUMBER" || type === "INTEGER") {
    if (isEmpty(value))
      return {
        valid: !required,
        msg: required ? `${label} is required` : undefined,
      };
    const n = Number(value);
    if (Number.isNaN(n))
      return { valid: false, msg: `${label} must be a number` };
    if (typeof cfg.min === "number" && n < cfg.min)
      return { valid: false, msg: `${label} must be ≥ ${cfg.min}` };
    if (typeof cfg.max === "number" && n > cfg.max)
      return { valid: false, msg: `${label} must be ≤ ${cfg.max}` };
  }
  if (type === "SINGLE_SELECT") {
    const opts: string[] = Array.isArray(cfg.options) ? cfg.options : [];
    if (isEmpty(value)) {
      return {
        valid: !required,
        msg: required ? `${label} is required` : undefined,
      };
    }
    if (opts.length && !opts.includes(value)) {
      return { valid: false, msg: `${label} is invalid` };
    }
  }
  if (type === "DATE") {
    if (required && isEmpty(value))
      return { valid: false, msg: `${label} is required` };
  }
  if (type === "HOURS") {
    const s = String(value ?? "");
    const ok = /^(\d{1,2}):([0-5]\d)$/.test(s);
    if (required && (!s || s === "00:00"))
      return { valid: false, msg: `${label} must be greater than 00:00` };
    if (s && !ok) return { valid: false, msg: `${label} must be in HH:MM` };
  }
  if (type === "PERIOD") {
    if (!value && required)
      return { valid: false, msg: `${label} is required` };
    if (value && typeof value === "object") {
      const start = toDateOrNull(value.start);
      const end = toDateOrNull(value.end);
      if (required && (!start || !end))
        return { valid: false, msg: `${label} is required` };
      if ((start && !end) || (!start && end))
        return { valid: false, msg: `${label} requires both dates` };
      if (start && end && start > end)
        return { valid: false, msg: `${label} has invalid range` };
    }
  }
  return { valid: true };
}

function useDebouncedSave<T>(value: T, delay: number, onSave: (v: T) => void) {
  const first = React.useRef(true);
  const [local, setLocal] = React.useState<T>(value);
  React.useEffect(() => {
    setLocal(value);
  }, [value]);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(() => onSave(local), delay);
    return () => clearTimeout(id);
  }, [local, delay, onSave]);
  return { local, setLocal, saveNow: () => onSave(local) };
}

function TextInput({
  value,
  onChange,
  onBlur,
  invalid,
  placeholder,
}: {
  value: any;
  onChange: (v: any) => void;
  onBlur: () => void;
  invalid?: boolean;
  placeholder?: string;
}) {
  return (
    <input
      className={`w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 ${
        invalid
          ? "border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
          : "border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-200"
      }`}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder || "Type here"}
    />
  );
}
function TextArea({
  value,
  onChange,
  onBlur,
  invalid,
  placeholder,
}: {
  value: any;
  onChange: (v: any) => void;
  onBlur: () => void;
  invalid?: boolean;
  placeholder?: string;
}) {
  return (
    <textarea
      className={`w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 min-h-[84px] ${
        invalid
          ? "border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
          : "border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-200"
      }`}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
      placeholder={placeholder || "Type here"}
    />
  );
}
function NumberInput({
  value,
  onChange,
  onBlur,
  invalid,
}: {
  value: any;
  onChange: (v: any) => void;
  onBlur: () => void;
  invalid?: boolean;
}) {
  return (
    <input
      type="number"
      className={`w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 ${
        invalid
          ? "border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
          : "border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-200"
      }`}
      value={value ?? ""}
      onChange={(e) =>
        onChange(e.target.value === "" ? "" : Number(e.target.value))
      }
      onBlur={onBlur}
    />
  );
}
function DateInput({
  value,
  onChange,
  onBlur,
  invalid,
}: {
  value: any;
  onChange: (v: any) => void;
  onBlur: () => void;
  invalid?: boolean;
}) {
  return (
    <input
      type="date"
      className={`w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 ${
        invalid
          ? "border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
          : "border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-200"
      }`}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    />
  );
}
function PrioritySelect({
  value,
  options,
  onChange,
  onBlur,
  invalid,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  onBlur: () => void;
  invalid?: boolean;
}) {
  return (
    <div className="relative">
      <div
        className={`w-full flex items-center justify-between rounded-md border px-3 py-2 text-sm bg-white text-slate-900 ${
          invalid
            ? "border-rose-300 focus-within:ring-2 focus-within:ring-rose-200"
            : "border-slate-200 focus-within:ring-2 focus-within:ring-sky-200"
        }`}
      >
        <span className="inline-flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${priorityDotClass(value)}`}
          />
          {value || "Select"}
        </span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-500">
          <path d="M5 7l5 5 5-5" fill="currentColor" />
        </svg>
      </div>
      <select
        className="absolute inset-0 opacity-0 w-full h-full text-black cursor-pointer"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
      >
        <option value="" disabled hidden>
          Select
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
function SelectInput({
  value,
  options,
  onChange,
  onBlur,
  invalid,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  onBlur: () => void;
  invalid?: boolean;
}) {
  return (
    <select
      className={`w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 ${
        invalid
          ? "border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-200"
          : "border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-200"
      }`}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      onBlur={onBlur}
    >
      <option value="" disabled hidden>
        Select
      </option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function EmployeeLookupSelect({
  label,
  value,
  onChange,
  displayField,
  disabled = false,
  showLabel = true,
  projectId,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  displayField?: "employeeEmailId";
  disabled?: boolean;
  showLabel?: boolean;
  projectId?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [employees, setEmployees] = React.useState<
    {
      id: string;
      employeeNumber?: string;
      employeeName: string;
      employeeEmailId?: string;
    }[]
  >([]);
  const [selectedLabel, setSelectedLabel] = React.useState<string>("");

  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const showEmail = displayField === "employeeEmailId";
  const format = (emp: {
    id: string;
    employeeNumber?: string;
    employeeName: string;
    employeeEmailId?: string;
  }) => {
    if (showEmail) return emp.employeeEmailId || "";
    const num = (emp.employeeNumber || "").trim();
    return num ? `${num} - ${emp.employeeName}` : emp.employeeName;
  };

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        // do not call API without projectId
        if (!projectId) {
          if (!cancelled) {
            setEmployees([]);
            setSelectedLabel("");
            setLoading(false);
          }
          return;
        }

        // let empId = "unknown";
        // let roleName = "User";
        // try {
        //   if (typeof window !== "undefined") {
        //     empId =
        //       (sessionStorage.getItem("employeeId") || "unknown").trim() ||
        //       "unknown";
        //     roleName =
        //       (sessionStorage.getItem("systemRole") || "User").trim() || "User";
        //   }
        // } catch {}
        let empId = "unknown";
        let roleName = "User";
        try {
          if (typeof window !== "undefined") {
            const encryptedEmployeeId =
              sessionStorage.getItem("employeeId") || "";
            empId = encryptedEmployeeId
              ? await decryptData(encryptedEmployeeId)
              : "unknown";

            roleName =
              (sessionStorage.getItem("systemRole") || "User").trim() || "User";
          }
        } catch {}

        const pid = String(projectId); // narrow to string
        const list = await taskService.getAssignableEmployees(
          roleName,
          empId,
          pid
        );

        const normalized = (Array.isArray(list) ? list : []).map((e: any) => ({
          id: String(e.id ?? e.employeeId ?? ""),
          employeeNumber: e.employeeNumber,
          employeeName: e.employeeName,
          employeeEmailId: e.employeeEmailId,
        }));
        if (!cancelled) setEmployees(normalized);

        if (!cancelled && !value && empId) {
          const foundSelf = normalized.find(
            (e) => String(e.id) === String(empId)
          );
          if (foundSelf) onChange(String(empId));
        }
      } catch {
        if (!cancelled) setEmployees([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // }, [projectId, value, onChange]);
  }, [projectId]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const current = employees.find((e) => String(e.id) === String(value));
      if (current) {
        const label = format(current);
        if (!cancelled) setSelectedLabel(label || "");
        return;
      }
      if (value && String(value).trim()) {
        try {
          const rec = await employeeService.getEmployeeById(String(value));
          const label = rec
            ? showEmail
              ? rec.employeeEmailId || ""
              : rec.employeeNumber?.trim()
              ? `${rec.employeeNumber} - ${rec.employeeName}`
              : rec.employeeName
            : "";
          if (!cancelled) setSelectedLabel(label || "");
        } catch (e) {
          // const err = e as ApiError;
          // showToast("error", formatErrorForToast(err, "Update failed"));
          if (!cancelled) setSelectedLabel("");
        }
      } else {
        if (!cancelled) setSelectedLabel("");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [value, employees, showEmail]);

  const current = employees.find((e) => String(e.id) === String(value));
  const currentLabel = current ? format(current) : selectedLabel || "";

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? employees.filter((e) => {
        const num = (e.employeeNumber || "").toLowerCase();
        const name = (e.employeeName || "").toLowerCase();
        const mail = (e.employeeEmailId || "").toLowerCase();
        return (
          num.includes(normalized) ||
          name.includes(normalized) ||
          mail.includes(normalized)
        );
      })
    : employees;

  return (
    <div className="col-span-1 relative" ref={ref}>
      {showLabel && (
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => {
          if (!disabled && !loading) setOpen((s) => !s);
        }}
        className={`w-full flex items-center justify-between rounded-md border px-3 py-2 text-sm ${
          disabled
            ? "bg-slate-100 text-slate-500 cursor-not-allowed"
            : "bg-white text-slate-900"
        }`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">
          {loading ? "Loading..." : currentLabel || "Select"}
        </span>
        <svg className="h-4 w-4 text-slate-500" viewBox="0 0 20 20">
          <path d="M5 7l5 5 5-5" fill="currentColor" />
        </svg>
      </button>

      {!disabled && open && (
        <div className="absolute left-0 right-0 mt-1 rounded-md border border-slate-200 bg-white shadow-lg z-50">
          <div className="p-2 border-b border-slate-200">
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-md border border-slate-200 px-2 py-1.5 text-sm bg-white text-slate-900 placeholder:text-slate-400"
              placeholder="Search by number, name, or email"
            />
          </div>
          <div className="max-h-60 overflow-y-auto" role="listbox">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-xs text-slate-500">
                No results found
              </div>
            ) : (
              filtered.map((emp) => {
                const selected = String(emp.id) === String(value);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => {
                      onChange(String(emp.id));
                      setOpen(false);
                    }}
                    className={[
                      "w-full text-left px-3 py-2 text-sm truncate",
                      selected
                        ? "bg-blue-50 text-slate-900"
                        : "hover:bg-slate-50 text-slate-800",
                    ].join(" ")}
                    role="option"
                    aria-selected={selected}
                    title={format(emp)}
                  >
                    {format(emp)}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FieldRow({
  sectionName,
  field,
  valueFromStore,
  onSaveField,
  editMode,
  plannedPeriod,
  actualPeriod,
  siblingFields,
  allSectionsData,
  livePlannedPeriod,
  setLivePlannedPeriod,
  showEstimatedHours,
  showActualHours,
  maxPerDayHHMM,
  projectId,
  releases,
  sprints,
  selectedReleaseId,
  selectedSprintId,
  setSelectedReleaseId,
  setSelectedSprintId,
  periodMode,
}: {
  sectionName: string;
  field: any;
  valueFromStore: any;
  onSaveField: (
    sectionName: string,
    fieldLabel: string,
    newValue: any
  ) => void | Promise<void>;
  editMode?: boolean;
  plannedPeriod?: { start: Date | null; end: Date | null };
  actualPeriod?: { start: Date | null; end: Date | null };
  siblingFields?: any[];
  allSectionsData: Record<string, any>;
  livePlannedPeriod: { start: Date | null; end: Date | null };
  setLivePlannedPeriod: (r: { start: Date | null; end: Date | null }) => void;

  showEstimatedHours?: boolean;
  showActualHours?: boolean;
  maxPerDayHHMM?: string;
  projectId?: string;

  releases: ReleaseLite[];
  sprints: SprintLite[];
  selectedReleaseId: string;
  selectedSprintId: string;
  setSelectedReleaseId: (id: string) => void;
  setSelectedSprintId: (id: string) => void;
  periodMode: "sprint" | "release" | "none";
}) {
  const label = field.customFieldName || "Field";
  const key = toCamel(label);
  const type = String(field.customFieldType || "").toUpperCase();
  const config = field.config || {};
  const lc = label.toLowerCase();
  const [isPending, startTransition] = React.useTransition();

  if (lc === "issue name" || lc === "task name" || lc === "status") return null;

  const initial = valueFromStore?.[key] ?? "";
  const [err, setErr] = React.useState<string | undefined>(undefined);
  const lastCommitted = React.useRef(initial);
  // Prevent toast spam for the same message in quick succession
  const toastGuardRef = React.useRef<{ last: string; at: number }>({
    last: "",
    at: 0,
  });
  const triggerErrorToast = (msg?: string) => {
    if (!msg) return;
    const now = Date.now();
    const { last, at } = toastGuardRef.current;
    // 800ms window to avoid duplicates
    if (msg === last && now - at < 800) return;
    toastGuardRef.current = { last: msg, at: now };
    showToast("error", msg);
  };

  // const commit = (v: any) => {
  //   const { valid, msg } = validateField(v, field);
  //   if (!valid) {
  //     setErr(msg);
  //     return;
  //   }
  //   setErr(undefined);
  //   lastCommitted.current = v;
  //   onSaveField(sectionName, label, v);
  // };

  // const { local, setLocal, saveNow } = useDebouncedSave<any>(
  //   initial,
  //   0,
  //   commit
  // );

  // const onBlur = () => {
  //   const { valid } = validateField(local, field);
  //   if (!valid) {
  //     setLocal(lastCommitted.current);
  //     setErr(undefined);
  //   } else {
  //     saveNow();
  //   }
  // };

  // commit with optional toast on error
  const commit = (v: any, opts?: { toastOnError?: boolean }) => {
    const { valid, msg } = validateField(v, field);
    if (!valid) {
      setErr(msg);
      if (opts?.toastOnError && msg) {
        triggerErrorToast(msg);
      }
      return;
    }
    setErr(undefined);
    lastCommitted.current = v;
    onSaveField(sectionName, label, v);
  };

  // use a SILENT commit during typing
  const { local, setLocal, saveNow } = useDebouncedSave<any>(initial, 0, (v) =>
    commit(v, { toastOnError: false })
  );

  const onBlur = () => {
    const { valid, msg } = validateField(local, field);
    if (!valid) {
      setLocal(lastCommitted.current);
      setErr(undefined);
      if (msg) triggerErrorToast(msg);
    } else {
      // already validated—save without extra toast
      commit(local, { toastOnError: false });
    }
  };

  function normalizeDay(d?: Date) {
    if (!d) return undefined;
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  const isLong =
    type === "MULTI_LINE_TEXT" ||
    lc === "description" ||
    lc === "comments" ||
    lc === "comment";

  const options: string[] = Array.isArray(config.options) ? config.options : [];

  const isEmployeeLookup =
    type === "LOOKUP" &&
    String(config?.lookupSource || "").toUpperCase() === "EMPLOYEE";

  if (isEmployeeLookup) {
    const employeeIdValue =
      valueFromStore?.[key] ??
      valueFromStore?.assignedId ??
      valueFromStore?.employeeId ??
      "";

    return (
      <div
        className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
      >
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>
        {/* <EmployeeLookupSelect
          label={label}
          value={String(local || employeeIdValue || "")}
          onChange={(v) => {
            setLocal(v);
            if (editMode) {
              const { valid } = validateField(v, field);
              if (valid) onSaveField(sectionName, label, v);
            }
          }}
          displayField={
            String(config?.lookupField || "") === "employeeEmailId"
              ? "employeeEmailId"
              : undefined
          }
          disabled={!editMode}
          showLabel={false}
        /> */}
        <EmployeeLookupSelect
          label={label}
          value={String(local || employeeIdValue || "")}
          onChange={(v) => {
            setLocal(v);
            if (editMode) {
              const { valid, msg } = validateField(v, field);
              if (valid) {
                onSaveField(sectionName, label, v);
              } else if (msg) {
                triggerErrorToast(msg);
              }
            }
          }}
          displayField={
            String(config?.lookupField || "") === "employeeEmailId"
              ? "employeeEmailId"
              : undefined
          }
          disabled={!editMode}
          projectId={field.projectId ?? projectId}
          showLabel={false}
        />
        {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
      </div>
    );
  }

  // if (type === "PERIOD") {
  //   const isPlanned = lc.includes("planned") || lc.includes("planning");
  //   const isActual = lc.includes("actual");
  //   const toYYYYMMDD = (d: Date | null | undefined) =>
  //     d ? d.toISOString().slice(0, 10) : null;

  //   const sectionsVal = valueFromStore?.[key] as
  //     | { start?: string; end?: string }
  //     | undefined;

  //   const initialPeriod = React.useMemo(() => {
  //     const start = sectionsVal?.start
  //       ? new Date(sectionsVal.start)
  //       : (isPlanned ? plannedPeriod?.start : actualPeriod?.start) || null;
  //     const end = sectionsVal?.end
  //       ? new Date(sectionsVal.end)
  //       : (isPlanned ? plannedPeriod?.end : actualPeriod?.end) || null;
  //     return { start: atUTC00(start), end: atUTC00(end) };
  //   }, [
  //     sectionsVal?.start,
  //     sectionsVal?.end,
  //     isPlanned,
  //     plannedPeriod?.start,
  //     plannedPeriod?.end,
  //     actualPeriod?.start,
  //     actualPeriod?.end,
  //   ]);

  //   const [localPeriod, setLocalPeriod] = React.useState<{
  //     start: Date | null;
  //     end: Date | null;
  //   }>(initialPeriod);

  //   React.useEffect(() => {
  //     setLocalPeriod(initialPeriod);
  //   }, [initialPeriod.start?.getTime(), initialPeriod.end?.getTime()]);

  //   return (
  //     <div
  //       className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
  //     >
  //       <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
  //         <FieldIcon label={label} />
  //         <span>{label}</span>
  //       </label>

  //       {editMode ? (
  //         // <PeriodPicker
  //         //   value={localPeriod}
  //         //   onChange={(r) => {
  //         //     const startUTC = atUTC00(r.start);
  //         //     const endUTC = atUTC00(r.end);

  //         //     setLocalPeriod({ start: startUTC, end: endUTC });

  //         //     // Always send an object; only send null when truly cleared by the user.
  //         //     const payload =
  //         //       !r.start && !r.end
  //         //         ? null
  //         //         : {
  //         //             start: startUTC ? startUTC.toISOString() : null,
  //         //             end: endUTC ? endUTC.toISOString() : null,
  //         //           };
  //         //     console.log("[PeriodPicker] sending", label, payload);

  //         //     startTransition(() => {
  //         //       onSaveField(sectionName, label, payload);

  //         //       if (isPlanned) {
  //         //         setLivePlannedPeriod({ start: startUTC, end: endUTC });
  //         //       }

  //         //       // Keep your Estimated Hours sync logic, but only when a full period exists
  //         //       if (r.start && r.end && isPlanned) {
  //         //         const prevMap =
  //         //           (valueFromStore?.estimatedHoursBreakdown as Record<
  //         //             string,
  //         //             string
  //         //           >) || {};
  //         //         const isoDays = eachDateISOInclusive(startUTC!, endUTC!);
  //         //         const nextMap: Record<string, string> = {};
  //         //         for (const iso of isoDays)
  //         //           if (prevMap[iso]) nextMap[iso] = prevMap[iso];
  //         //         const nextTotal = sumHoursMap(nextMap);
  //         //         onSaveField(
  //         //           sectionName,
  //         //           "Estimated Hours Breakdown",
  //         //           nextMap
  //         //         );
  //         //         onSaveField(sectionName, "Estimated Hours", nextTotal);
  //         //       }

  //         //       // If user cleared either side, you can decide whether to reset estimates
  //         //       if (!r.start || !r.end) {
  //         //         onSaveField(sectionName, "Estimated Hours Breakdown", {});
  //         //         onSaveField(sectionName, "Estimated Hours", "00:00");
  //         //       }
  //         //     });
  //         //   }}
  //         //   placeholder="Select period"
  //         // />
  //         <PeriodPicker
  //           value={localPeriod}
  //           onChange={(r) => {
  //             const startUTC = atUTC00(r.start);
  //             const endUTC = atUTC00(r.end);

  //             setLocalPeriod({ start: startUTC, end: endUTC });

  //             const payload =
  //               !r.start && !r.end
  //                 ? null
  //                 : {
  //                     start: startUTC ? startUTC.toISOString() : null,
  //                     end: endUTC ? endUTC.toISOString() : null,
  //                   };

  //             // validate before saving
  //             const { valid, msg } = validateField(payload, field);
  //             if (!valid) {
  //               setErr(msg);
  //               if (msg) triggerErrorToast(msg);
  //               return; // stop here—no update
  //             }
  //             setErr(undefined);

  //             startTransition(() => {
  //               onSaveField(sectionName, label, payload);

  //               if (isPlanned) {
  //                 setLivePlannedPeriod({ start: startUTC, end: endUTC });
  //               }

  //               if (r.start && r.end && isPlanned) {
  //                 const prevMap =
  //                   (valueFromStore?.estimatedHoursBreakdown as Record<
  //                     string,
  //                     string
  //                   >) || {};
  //                 const isoDays = eachDateISOInclusive(startUTC!, endUTC!);
  //                 const nextMap: Record<string, string> = {};
  //                 for (const iso of isoDays)
  //                   if (prevMap[iso]) nextMap[iso] = prevMap[iso];
  //                 const nextTotal = sumHoursMap(nextMap);
  //                 onSaveField(
  //                   sectionName,
  //                   "Estimated Hours Breakdown",
  //                   nextMap
  //                 );
  //                 onSaveField(sectionName, "Estimated Hours", nextTotal);
  //               }

  //               if (!r.start || !r.end) {
  //                 onSaveField(sectionName, "Estimated Hours Breakdown", {});
  //                 onSaveField(sectionName, "Estimated Hours", "00:00");
  //               }
  //             });
  //           }}
  //           placeholder="Select period"
  //         />
  //       ) : (
  //         <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
  //           {localPeriod.start && localPeriod.end
  //             ? formatDisplayPeriod(localPeriod)
  //             : "DD-MMM - DD-MMM-YYYY"}
  //         </div>
  //       )}
  //       {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
  //     </div>
  //   );
  // }
  // RELEASE VERSION dropdown (by label)
  // if (/(release|version)/i.test(label) && !/sprint/i.test(label)) {
  //   const activeReleases = releases.filter((r) => r.active);

  //   return (
  //     <div
  //       className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-2" : ""}`}
  //     >
  //       <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
  //         <FieldIcon label={label} />
  //         <span>{label}</span>
  //       </label>

  //       {editMode ? (
  //         <select
  //           className="w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 border-slate-200"
  //           value={selectedReleaseId}
  //           onChange={(e) => {
  //             const id = e.target.value;
  //             setSelectedReleaseId(id);
  //             const rel = releases.find((r) => r.id === id);
  //             if (rel) {
  //               // save NAME to the field so payload stays compatible
  //               onSaveField(sectionName, label, rel.name);
  //             }
  //             // clear sprint if it doesn't belong to selected release
  //             const spr = sprints.find((s) => s.id === selectedSprintId);
  //             if (!spr || spr.releaseId !== id) {
  //               setSelectedSprintId("");
  //               // optional: clear sprint field in store if you want
  //               // onSaveField(sectionName, "Sprint", "");
  //             }
  //           }}
  //         >
  //           <option value="" hidden>
  //             Select
  //           </option>
  //           {activeReleases.map((r) => (
  //             <option key={r.id} value={r.id}>
  //               {r.name}
  //             </option>
  //           ))}
  //         </select>
  //       ) : (
  //         <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
  //           {valueFromStore?.[key] || ""}
  //         </div>
  //       )}

  //       {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
  //     </div>
  //   );
  // }
  // ------- LOOKUP: RELEASE -------
  if (
    type === "LOOKUP" &&
    String(field?.config?.lookupSource || "").toUpperCase() === "RELEASE"
  ) {
    const activeReleases = releases.filter((r) => r.active);

    return (
      <div className="col-span-1">
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>

        {editMode ? (
          <select
            className="w-full rounded-md border px-3 py-2 text-sm"
            value={selectedReleaseId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedReleaseId(id);

              const rel = releases.find((r) => r.id === id);
              if (rel) onSaveField(sectionName, "release", rel.name);

              // Clear sprint if it no longer matches
              const spr = sprints.find((s) => s.id === selectedSprintId);
              if (!spr || spr.releaseId !== id) {
                setSelectedSprintId("");
              }
            }}
          >
            <option value="" hidden>
              Select
            </option>
            {activeReleases.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        ) : (
          <div className="rounded-md border px-3 py-2 text-sm bg-slate-50 text-slate-700">
            {/* {valueFromStore?.[key] || "-"} */}
            {valueFromStore?.release || "-"}
          </div>
        )}
      </div>
    );
  }

  // ------- LOOKUP: SPRINT -------
  if (
    type === "LOOKUP" &&
    String(field?.config?.lookupSource || "").toUpperCase() === "SPRINT"
  ) {
    const sprintsForRelease = selectedReleaseId
      ? sprints.filter((s) => s.releaseId === selectedReleaseId)
      : sprints;

    return (
      <div className="col-span-1">
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>

        {editMode ? (
          <select
            className="w-full rounded-md border px-3 py-2 text-sm"
            value={selectedSprintId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedSprintId(id);
              const spr = sprints.find((s) => s.id === id);

              if (spr) {
                // Sync release automatically
                if (spr.releaseId !== selectedReleaseId)
                  setSelectedReleaseId(spr.releaseId);

                onSaveField(sectionName, "sprint", spr.name);
              }
            }}
          >
            <option value="" hidden>
              Select
            </option>
            {/* {sprintsForRelease.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))} */}
            {sprintsForRelease.map((s, idx) => (
              <option key={`${s.id}-${idx}`} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        ) : (
          <div className="rounded-md border px-3 py-2 text-sm bg-slate-50 text-slate-700">
            {/* {valueFromStore?.[key] || "-"} */}
            {valueFromStore?.sprint || "-"}
          </div>
        )}
      </div>
    );
  }
  if (/(release|version)/i.test(label) && !/sprint/i.test(label)) {
    const activeReleases = releases.filter((r) => r.active);

    return (
      <div className="col-span-1">
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>

        {editMode ? (
          <select
            className="w-full min-w-[220px] rounded-md border px-3 py-2 text-sm bg-white text-slate-900 border-slate-200"
            value={selectedReleaseId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedReleaseId(id);
              const rel = releases.find((r) => r.id === id);
              if (rel) {
                onSaveField(sectionName, label, rel.name);
              }
              const spr = sprints.find((s) => s.id === selectedSprintId);
              if (!spr || spr.releaseId !== id) {
                setSelectedSprintId("");
              }
            }}
          >
            <option value="" hidden>
              Select
            </option>
            {activeReleases.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        ) : (
          <div className="w-full min-w-[220px] rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
            {valueFromStore?.[key] || "-"}
          </div>
        )}

        {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
      </div>
    );
  }

  // SPRINT dropdown (filtered by selected release if any)
  // if (/sprint/i.test(label)) {
  //   const sprintsForRelease = selectedReleaseId
  //     ? sprints.filter((s) => s.releaseId === selectedReleaseId)
  //     : sprints;

  //   return (
  //     <div
  //       className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-2" : ""}`}
  //     >
  //       <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
  //         <FieldIcon label={label} />
  //         <span>{label}</span>
  //       </label>

  //       {editMode ? (
  //         <select
  //           className="w-full rounded-md border px-3 py-2 text-sm bg-white text-slate-900 border-slate-200"
  //           value={selectedSprintId}
  //           onChange={(e) => {
  //             const id = e.target.value;
  //             setSelectedSprintId(id);
  //             const spr = sprints.find((s) => s.id === id);
  //             if (spr) {
  //               // auto-select its release (keeps both sides in sync)
  //               if (spr.releaseId !== selectedReleaseId) {
  //                 setSelectedReleaseId(spr.releaseId);
  //               }
  //               // save NAME to the field
  //               onSaveField(sectionName, label, spr.name);
  //             }
  //           }}
  //         >
  //           <option value="" hidden>
  //             Select
  //           </option>
  //           {sprintsForRelease.map((s) => (
  //             <option key={s.id} value={s.id}>
  //               {s.name}
  //             </option>
  //           ))}
  //         </select>
  //       ) : (
  //         <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-200">
  //           {valueFromStore?.[key] || ""}
  //         </div>
  //       )}

  //       {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
  //     </div>
  //   );
  // }
  if (/sprint/i.test(label)) {
    const sprintsForRelease = selectedReleaseId
      ? sprints.filter((s) => s.releaseId === selectedReleaseId)
      : sprints;

    const fieldType = String(field?.customFieldType || "").toUpperCase();
    const isSingleSelect = fieldType === "SINGLE_SELECT";
    const isNumeric = fieldType === "NUMBER" || fieldType === "INTEGER";

    return (
      <div className="col-span-1">
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>

        {editMode ? (
          <select
            className="w-full min-w-[220px] rounded-md border px-3 py-2 text-sm bg-white text-slate-900 border-slate-200"
            value={selectedSprintId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedSprintId(id);

              const spr = sprints.find((s) => s.id === id);

              if (spr) {
                // Keep release in sync if sprint belongs to another release
                if (spr.releaseId !== selectedReleaseId) {
                  setSelectedReleaseId(spr.releaseId);
                }

                if (isSingleSelect) {
                  // Save exact option string so SINGLE_SELECT validation passes
                  const exact = pickExactOptionFromConfigOptions(
                    spr.name,
                    field?.config
                  );
                  commit(exact, { toastOnError: false });
                } else if (isNumeric) {
                  // Save a 1-based ordinal number (NOT a string)
                  const ordinal = computeSprintOrdinal(spr, sprintsForRelease);
                  // null when we can't compute (prevents "" -> 0)
                  commit(ordinal, { toastOnError: false });
                } else {
                  // Fallback: save name as-is
                  commit(spr.name, { toastOnError: false });
                }
              } else {
                // Cleared
                if (isSingleSelect) {
                  commit("", { toastOnError: false });
                } else if (isNumeric) {
                  commit(null, { toastOnError: false }); // IMPORTANT: use null for numeric fields
                } else {
                  commit("", { toastOnError: false });
                }
              }
            }}
          >
            <option value="" hidden>
              Select
            </option>
            {sprintsForRelease.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        ) : (
          <div className="w-full min-w-[220px] rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
            {isNumeric
              ? labelFromStoredSprint(valueFromStore?.[key], sprintsForRelease)
              : valueFromStore?.[key] || "—"}
          </div>
        )}

        {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
      </div>
    );
  }
  if (type === "PERIOD") {
    const isPlanned = lc.includes("planned") || lc.includes("planning");
    const isActual = lc.includes("actual");

    const [periodLabel, setPeriodLabel] = React.useState<string>("");
    const [labelLoading, setLabelLoading] = React.useState<boolean>(false);

    const sectionsVal = valueFromStore?.[key] as
      | { start?: string; end?: string }
      | undefined;

    const initialPeriod = React.useMemo(() => {
      const start = sectionsVal?.start
        ? new Date(sectionsVal.start)
        : (isPlanned ? plannedPeriod?.start : actualPeriod?.start) || null;
      const end = sectionsVal?.end
        ? new Date(sectionsVal.end)
        : (isPlanned ? plannedPeriod?.end : actualPeriod?.end) || null;
      return { start: atUTC00(start), end: atUTC00(end) };
    }, [
      sectionsVal?.start,
      sectionsVal?.end,
      isPlanned,
      plannedPeriod?.start,
      plannedPeriod?.end,
      actualPeriod?.start,
      actualPeriod?.end,
    ]);

    const [localPeriod, setLocalPeriod] = React.useState<{
      start: Date | null;
      end: Date | null;
    }>(initialPeriod);
    React.useEffect(() => {
      setLocalPeriod(initialPeriod);
    }, [initialPeriod.start?.getTime(), initialPeriod.end?.getTime()]);

    // Compute allowed window
    let minDate: Date | undefined;
    let maxDate: Date | undefined;

    if (periodMode === "sprint") {
      const s = sprints.find((x) => x.id === selectedSprintId);
      if (s) {
        minDate = normalizeDay(s.start);
        maxDate = normalizeDay(s.end);
      }
    } else if (periodMode === "release") {
      const r = releases.find((x) => x.id === selectedReleaseId);
      if (r) {
        minDate = normalizeDay(r.start);
        maxDate = normalizeDay(r.end);
      }
    } else {
      // "none" -> from today onwards
      const t = new Date();
      t.setHours(0, 0, 0, 0);
      minDate = t;
      // maxDate = undefined
    }
    React.useEffect(() => {
      let alive = true;

      (async () => {
        const s = localPeriod.start;
        const e = localPeriod.end;
        if (!s || !e) {
          if (alive) setPeriodLabel("");
          return;
        }

        try {
          setLabelLoading(true);
          // includeTime = false for period display; set to true if you want time
          const [sTxt, eTxt] = await Promise.all([
            formatUsingServiceConfig(s, false),
            formatUsingServiceConfig(e, false),
          ]);
          if (alive) setPeriodLabel(`${sTxt} - ${eTxt}`);
        } catch {
          // Fallback to your local formatter if config fetch fails
          if (alive) setPeriodLabel(formatDisplayPeriod(localPeriod));
        } finally {
          if (alive) setLabelLoading(false);
        }
      })();

      return () => {
        alive = false;
      };
      // depend on timestamps so reruns only when dates actually change
    }, [localPeriod.start?.getTime?.(), localPeriod.end?.getTime?.()]);

    return (
      <div
        className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
      >
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>

        {editMode ? (
          <PeriodPicker
            value={localPeriod}
            onChange={(r) => {
              const startUTC = atUTC00(r.start);
              const endUTC = atUTC00(r.end);
              setLocalPeriod({ start: startUTC, end: endUTC });

              const payload =
                !r.start && !r.end
                  ? null
                  : {
                      start: startUTC ? startUTC.toISOString() : null,
                      end: endUTC ? endUTC.toISOString() : null,
                    };

              // Validate structure (existing validateField handles basic checks)
              const { valid, msg } = validateField(payload, field);
              if (!valid) {
                setErr(msg);
                if (msg) triggerErrorToast(msg);
                return;
              }
              setErr(undefined);

              // Save
              startTransition(() => {
                onSaveField(sectionName, label, payload);

                // Keep Estimated Hours resync only for PLANNED (same as your current logic)
                if (isPlanned) {
                  setLivePlannedPeriod({ start: startUTC, end: endUTC });

                  if (r.start && r.end) {
                    const prevMap =
                      (valueFromStore?.estimatedHoursBreakdown as Record<
                        string,
                        string
                      >) || {};
                    const isoDays = eachDateISOInclusive(startUTC!, endUTC!);
                    const nextMap: Record<string, string> = {};
                    for (const iso of isoDays)
                      if (prevMap[iso]) nextMap[iso] = prevMap[iso];
                    const nextTotal = sumHoursMap(nextMap);
                    onSaveField(
                      sectionName,
                      "Estimated Hours Breakdown",
                      nextMap
                    );
                    onSaveField(sectionName, "Estimated Hours", nextTotal);
                  } else {
                    onSaveField(sectionName, "Estimated Hours Breakdown", {});
                    onSaveField(sectionName, "Estimated Hours", "00:00");
                  }
                }
              });
            }}
            placeholder={
              (periodMode === "sprint" || periodMode === "release") && !minDate
                ? "Select a Sprint/Release to enable dates"
                : "Select period"
            }
            // ⬇restrict selectable dates, allow user to pick any sub-range within window
            minDate={minDate}
            maxDate={maxDate}
          />
        ) : (
          // ) : (
          //   <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
          //     {localPeriod.start && localPeriod.end
          //       ? formatDisplayPeriod(localPeriod)
          //       : "DD-MMM - DD-MMM-YYYY"}
          //   </div>

          <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
            {localPeriod.start && localPeriod.end
              ? // While config-based label loads, show the fallback
                labelLoading
                ? formatDisplayPeriod(localPeriod)
                : periodLabel || formatDisplayPeriod(localPeriod)
              : "DD-MMM - DD-MMM-YYYY"}
          </div>
        )}
        {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
      </div>
    );
  }

  // if (type === "HOURS") {
  //   const isEstimated = lc.includes("estimated");
  //   const isActual = lc.includes("actual");

  //   if (isEstimated) {
  //     const estimatedTotal =
  //       (typeof valueFromStore?.[key] === "string" && valueFromStore[key]) ||
  //       sumHoursMap(valueFromStore?.estimatedHoursBreakdown) ||
  //       "00:00";

  //     const [hoursOpen, setHoursOpen] = React.useState(false);

  //     const hoursByDay: Record<string, string> =
  //       (valueFromStore?.estimatedHoursBreakdown as Record<string, string>) ||
  //       {};

  //     const plannedKeyInThisSection = React.useMemo(() => {
  //       const sib = (siblingFields || []).find(
  //         (cf: any) =>
  //           String(cf.customFieldType || "").toUpperCase() === "PERIOD" &&
  //           isPlannedLabel(cf.customFieldName)
  //       );
  //       return sib ? toCamel(sib.customFieldName) : null;
  //     }, [siblingFields]);

  //     const sectionPlanned = plannedKeyInThisSection
  //       ? valueFromStore?.[plannedKeyInThisSection]
  //       : undefined;

  //     const crossSectionPlanned = React.useMemo(() => {
  //       for (const sKey of Object.keys(allSectionsData || {})) {
  //         const vals = allSectionsData[sKey] || {};
  //         for (const k of Object.keys(vals)) {
  //           const v = vals[k];
  //           const name = String(k).toLowerCase();
  //           const looksPeriod =
  //             v && typeof v === "object" && ("start" in v || "end" in v);
  //           const looksPlanned =
  //             name.includes("plannedperiod") ||
  //             name.includes("planningperiod") ||
  //             name.includes("planneddate") ||
  //             name.includes("planningdate") ||
  //             name.includes("planned") ||
  //             name.includes("planning");
  //           if (looksPeriod && looksPlanned && v.start && v.end) return v;
  //         }
  //       }
  //       return undefined;
  //     }, [allSectionsData]);

  //     const modalPeriod = React.useMemo(() => {
  //       const s =
  //         atUTC00(livePlannedPeriod?.start) ??
  //         atUTC00(toDateOrNull(sectionPlanned?.start)) ??
  //         atUTC00(toDateOrNull(crossSectionPlanned?.start)) ??
  //         atUTC00(plannedPeriod?.start) ??
  //         null;
  //       const e =
  //         atUTC00(livePlannedPeriod?.end) ??
  //         atUTC00(toDateOrNull(sectionPlanned?.end)) ??
  //         atUTC00(toDateOrNull(crossSectionPlanned?.end)) ??
  //         atUTC00(plannedPeriod?.end) ??
  //         null;
  //       return { start: s, end: e };
  //     }, [
  //       livePlannedPeriod?.start,
  //       livePlannedPeriod?.end,
  //       sectionPlanned?.start,
  //       sectionPlanned?.end,
  //       crossSectionPlanned?.start,
  //       crossSectionPlanned?.end,
  //       plannedPeriod?.start?.getTime?.(),
  //       plannedPeriod?.end?.getTime?.(),
  //     ]);

  //     return (
  //       <div
  //         className={`col-span-1 ${
  //           isLong ? "md:col-span-2 lg:col-span-4" : ""
  //         }`}
  //       >
  //         <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
  //           <FieldIcon label={label} />
  //           <span>{label}</span>
  //         </label>
  //         {editMode ? (
  //           <>
  //             <button
  //               type="button"
  //               onClick={() => setHoursOpen(true)}
  //               className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 text-left hover:bg-slate-50 cursor-pointer"
  //               title="Click to set date-wise hours"
  //             >
  //               {estimatedTotal}
  //             </button>
  //             {hoursOpen && (
  //               <HoursEstimatorModal
  //                 key={`${modalPeriod.start?.toISOString?.() ?? "na"}_${
  //                   modalPeriod.end?.toISOString?.() ?? "na"
  //                 }`}
  //                 open
  //                 onClose={() => setHoursOpen(false)}
  //                 onSave={(byDay, totalHHMM) => {
  //                   onSaveField(sectionName, "Estimated Hours", totalHHMM);
  //                   onSaveField(
  //                     sectionName,
  //                     "Estimated Hours Breakdown",
  //                     byDay
  //                   );
  //                 }}
  //                 onCancel={() => setHoursOpen(false)}
  //                 period={modalPeriod}
  //                 initial={hoursByDay}
  //               />
  //             )}
  //           </>
  //         ) : (
  //           <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
  //             {estimatedTotal}
  //           </div>
  //         )}
  //       </div>
  //     );
  //   }

  //   if (isActual) {
  //     const actualVal =
  //       (typeof valueFromStore?.[key] === "string" && valueFromStore[key]) ||
  //       (typeof config?.duration === "string" ? config.duration : "00:00");

  //     return (
  //       <div
  //         className={`col-span-1 ${
  //           isLong ? "md:col-span-2 lg:col-span-4" : ""
  //         }`}
  //       >
  //         <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
  //           <FieldIcon label={label} />
  //           <span>{label}</span>
  //         </label>
  //         <input
  //           type="text"
  //           className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-500"
  //           value={actualVal}
  //           disabled
  //           aria-disabled
  //         />
  //       </div>
  //     );
  //   }

  //   const val =
  //     (typeof valueFromStore?.[key] === "string" && valueFromStore[key]) ||
  //     "00:00";
  //   return (
  //     <div
  //       className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
  //     >
  //       <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
  //         <FieldIcon label={label} />
  //         <span>{label}</span>
  //       </label>
  //       <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
  //         {val}
  //       </div>
  //     </div>
  //   );
  // }
  if (type === "HOURS") {
    const isEstimated = lc.includes("estimated");
    const isActual = lc.includes("actual");

    // 🔒 Respect template settings visibility
    if (isEstimated && !showEstimatedHours) return null;
    if (isActual && !showActualHours) return null;

    if (isEstimated) {
      const estimatedTotal =
        (typeof valueFromStore?.[key] === "string" && valueFromStore[key]) ||
        sumHoursMap(valueFromStore?.estimatedHoursBreakdown) ||
        "00:00";

      const [hoursOpen, setHoursOpen] = React.useState(false);

      const hoursByDay: Record<string, string> =
        (valueFromStore?.estimatedHoursBreakdown as Record<string, string>) ||
        {};

      const plannedKeyInThisSection = React.useMemo(() => {
        const sib = (siblingFields || []).find(
          (cf: any) =>
            String(cf.customFieldType || "").toUpperCase() === "PERIOD" &&
            isPlannedLabel(cf.customFieldName)
        );
        return sib ? toCamel(sib.customFieldName) : null;
      }, [siblingFields]);

      const sectionPlanned = plannedKeyInThisSection
        ? valueFromStore?.[plannedKeyInThisSection]
        : undefined;

      const crossSectionPlanned = React.useMemo(() => {
        for (const sKey of Object.keys(allSectionsData || {})) {
          const vals = allSectionsData[sKey] || {};
          for (const k of Object.keys(vals)) {
            const v = vals[k];
            const name = String(k).toLowerCase();
            const looksPeriod =
              v && typeof v === "object" && ("start" in v || "end" in v);
            const looksPlanned =
              name.includes("plannedperiod") ||
              name.includes("planningperiod") ||
              name.includes("planneddate") ||
              name.includes("planningdate") ||
              name.includes("planned") ||
              name.includes("planning");
            if (looksPeriod && looksPlanned && v.start && v.end) return v;
          }
        }
        return undefined;
      }, [allSectionsData]);

      const modalPeriod = React.useMemo(() => {
        const s =
          atUTC00(livePlannedPeriod?.start) ??
          atUTC00(toDateOrNull(sectionPlanned?.start)) ??
          atUTC00(toDateOrNull(crossSectionPlanned?.start)) ??
          atUTC00(plannedPeriod?.start) ??
          null;
        const e =
          atUTC00(livePlannedPeriod?.end) ??
          atUTC00(toDateOrNull(sectionPlanned?.end)) ??
          atUTC00(toDateOrNull(crossSectionPlanned?.end)) ??
          atUTC00(plannedPeriod?.end) ??
          null;
        return { start: s, end: e };
      }, [
        livePlannedPeriod?.start,
        livePlannedPeriod?.end,
        sectionPlanned?.start,
        sectionPlanned?.end,
        crossSectionPlanned?.start,
        crossSectionPlanned?.end,
        plannedPeriod?.start?.getTime?.(),
        plannedPeriod?.end?.getTime?.(),
      ]);

      return (
        <div
          className={`col-span-1 ${
            isLong ? "md:col-span-2 lg:col-span-4" : ""
          }`}
        >
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
            <FieldIcon label={label} />
            <span>{label}</span>
          </label>
          {editMode ? (
            <>
              {/* <button
                type="button"
                onClick={() => setHoursOpen(true)}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 text-left hover:bg-slate-50 cursor-pointer"
                title={
                  maxPerDayHHMM
                    ? `Per-day max: ${maxPerDayHHMM}`
                    : "Click to set date-wise hours"
                }
              >
                {estimatedTotal}
              </button> */}
              <button
                type="button"
                onClick={() => {
                  if (!modalPeriod.start || !modalPeriod.end) {
                    triggerErrorToast("Please set the Planned Period first.");
                    return;
                  }
                  setHoursOpen(true);
                }}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 text-left hover:bg-slate-50 cursor-pointer"
                title={
                  maxPerDayHHMM
                    ? `Per-day max: ${maxPerDayHHMM}`
                    : "Click to set date-wise hours"
                }
              >
                {estimatedTotal}
              </button>
              {hoursOpen && (
                <HoursEstimatorModal
                  key={`${modalPeriod.start?.toISOString?.() ?? "na"}_${
                    modalPeriod.end?.toISOString?.() ?? "na"
                  }`}
                  open
                  onClose={() => setHoursOpen(false)}
                  onSave={(byDay, totalHHMM) => {
                    onSaveField(sectionName, "Estimated Hours", totalHHMM);
                    onSaveField(
                      sectionName,
                      "Estimated Hours Breakdown",
                      byDay
                    );
                  }}
                  onCancel={() => setHoursOpen(false)}
                  period={modalPeriod}
                  initial={hoursByDay}
                  // enforce per-day max just like Create Task
                  maxPerDayHHMM={maxPerDayHHMM}
                />
              )}
            </>
          ) : (
            <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
              {estimatedTotal}
            </div>
          )}
        </div>
      );
    }

    if (isActual) {
      const actualVal =
        (typeof valueFromStore?.[key] === "string" && valueFromStore[key]) ||
        (typeof config?.duration === "string" ? config.duration : "00:00");

      return (
        <div
          className={`col-span-1 ${
            isLong ? "md:col-span-2 lg:col-span-4" : ""
          }`}
        >
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
            <FieldIcon label={label} />
            <span>{label}</span>
          </label>
          <input
            type="text"
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-500"
            value={actualVal}
            disabled
            aria-disabled
          />
        </div>
      );
    }

    // Fallback (if a generic HOURS field exists not matching estimated/actual)
    const val =
      (typeof valueFromStore?.[key] === "string" && valueFromStore[key]) ||
      "00:00";
    return (
      <div
        className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
      >
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>
        <div className="rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-700">
          {val}
        </div>
      </div>
    );
  }

  if (type === "NUMBER" || type === "INTEGER") {
    return (
      <div
        className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
      >
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>
        <NumberInput
          value={local}
          onChange={setLocal}
          onBlur={onBlur}
          invalid={!!err}
        />
        {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
      </div>
    );
  }

  if (type === "SINGLE_SELECT") {
    return (
      <div
        className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
      >
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>
        {lc === "priority" ? (
          <PrioritySelect
            value={String(local || "")}
            options={options}
            onChange={(v) => setLocal(v)}
            onBlur={onBlur}
            invalid={!!err}
          />
        ) : (
          <SelectInput
            value={String(local || "")}
            options={options}
            onChange={(v) => setLocal(v)}
            onBlur={onBlur}
            invalid={!!err}
          />
        )}
        {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
      </div>
    );
  }

  if (
    type === "MULTI_LINE_TEXT" ||
    lc === "description" ||
    lc === "comments" ||
    lc === "comment"
  ) {
    // special handling for Description (use RTE in edit mode, pretty viewer otherwise)
    const isDescription = lc === "description";
    const currentHtml = String(valueFromStore?.[key] ?? "");

    return (
      <div className="col-span-full">
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
          <FieldIcon label={label} />
          <span>{label}</span>
        </label>

        {/* {editMode && isDescription ? (
          // <RichTextEditor
          //   key={`desc-${sectionName}-${key}`}
          //   value={currentHtml}
          //   onChange={(cleanHtml) => {
          //     // keep local state (for immediate UI) AND pass up to drafts
          //     setLocal(cleanHtml);
          //     onSaveField(sectionName, label, cleanHtml);
          //   }}
          //   className="bg-white"
          // />

          <div
            // If the editor or its toolbar loses focus, this will capture blur and toast once
            onBlurCapture={() => {
              if (err) triggerErrorToast(err);
            }}
          >
            <RichTextEditor
              key={`desc-${sectionName}-${key}`}
              value={currentHtml}
              onChange={(cleanHtml) => {
                setLocal(cleanHtml);
                const { valid, msg } = validateField(cleanHtml, field);
                if (!valid) {
                  setErr(msg); // show inline error
                  // DO NOT toast on every keystroke to avoid spam; we toast on blur above
                  return; // ⛔ no save on invalid
                }
                setErr(undefined);
                onSaveField(sectionName, label, cleanHtml);
              }}
              // If your editor supports it, this further ensures toast on blur
              onBlur={() => {
                if (err) triggerErrorToast(err);
              }}
              className="bg-white"
            />
          </div>
        ) : isDescription ? (
          <RichTextViewer html={currentHtml} />
        ) : (
          // other long text fields (Comments, etc.) stay as simple textarea or viewer, your choice
          <TextArea
            value={local}
            onChange={setLocal}
            onBlur={onBlur}
            invalid={!!err}
            placeholder="Type here"
          />
        )} */}
        {editMode && isDescription ? (
          <div
            // If the editor or its toolbar loses focus, this will capture blur and toast once
            onBlurCapture={() => {
              if (err) triggerErrorToast(err);
            }}
          >
            <RichTextEditor
              key={`desc-${sectionName}-${key}`}
              value={currentHtml}
              onChange={(cleanHtml) => {
                setLocal(cleanHtml);
                const { valid, msg } = validateField(cleanHtml, field);
                if (!valid) {
                  setErr(msg); // show inline error while typing
                  // No toast here to avoid spam; we toast on blur above
                  return; // ⛔ do not save invalid content
                }
                setErr(undefined);
                onSaveField(sectionName, label, cleanHtml);
              }}
              className="bg-white"
            />
          </div>
        ) : isDescription ? (
          <RichTextViewer html={currentHtml} />
        ) : (
          <TextArea
            value={local}
            onChange={setLocal}
            onBlur={onBlur}
            invalid={!!err}
            placeholder="Type here"
          />
        )}

        {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
      </div>
    );
  }

  return (
    <div
      className={`col-span-1 ${isLong ? "md:col-span-2 lg:col-span-4" : ""}`}
    >
      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
        <FieldIcon label={label} />
        <span>{label}</span>
      </label>
      <TextInput
        value={local}
        onChange={setLocal}
        onBlur={onBlur}
        invalid={!!err}
        placeholder="Type here"
      />
      {err && <div className="mt-1 text-xs text-rose-600">{err}</div>}
    </div>
  );
}

export default function TaskDetails({
  task,
  templateName,
  sectionsCfg,
  sectionsData,
  loadingSections,
  onSaveField,
  metrics,
  onLogTime,
  editMode,
  attachmentIds,
  onOpenAttachmentViewer,
  onAddAttachmentInline,
  onEditAttachmentsChange,
  attachmentMetaMap,
  showEstimatedHours,
  showActualHours,
  maxPerDayHHMM,
  canEditAttachments,
  projectId,
}: Props) {
  const hasIssueDetailSection = sectionsCfg.some((sec) => {
    const name = (sec.sectionName || "").trim().toLowerCase();
    return name === "issue detail" || name === "issue details";
  });
  const [effortOpen, setEffortOpen] = React.useState(false);
  const shortTaskId = String(task?.taskId ?? task?.id ?? "");
  const [livePlannedPeriod, setLivePlannedPeriod] = React.useState<{
    start: Date | null;
    end: Date | null;
  }>({ start: null, end: null });
  // ---- Release/Sprint interdependent dropdown state (like Create) ----
  const [releases, setReleases] = React.useState<ReleaseLite[]>([]);
  const [sprints, setSprints] = React.useState<SprintLite[]>([]);
  const [selectedReleaseId, setSelectedReleaseId] = React.useState("");
  const [selectedSprintId, setSelectedSprintId] = React.useState("");
  const initializedRef = React.useRef(false);

  // ---- Total hours (fetched) ----
  const [fetchedHours, setFetchedHours] = useState<HoursDTo | null>(null);
  const [hoursLoading, setHoursLoading] = useState(false);

  const refreshTotalHours = useCallback(async () => {
    if (!shortTaskId) return;
    setHoursLoading(true);
    try {
      const res = await taskService.getTotalHours(shortTaskId);
      setFetchedHours({
        totalEstimatedHours: res?.totalEstimatedHours ?? "00:00",
        totalSpentHours: res?.totalActualHours ?? "00:00",
      });
    } catch (e) {
      // const err = e as ApiError;
      // showToast(
      //   "error",
      //   formatErrorForToast(err, "Failed to load total hours")
      // );
      throw e;
    } finally {
      setHoursLoading(false);
    }
  }, [shortTaskId]);

  useEffect(() => {
    if (!shortTaskId) return;
    refreshTotalHours();
  }, [shortTaskId, refreshTotalHours]);

  // Project period mode: "sprint" | "release" | "none"
  const [periodMode, setPeriodMode] = React.useState<
    "sprint" | "release" | "none"
  >("none");

  function normalizePeriodMode(input?: string | null) {
    const s = (input || "").trim().toLowerCase();
    if (s === "sprint") return "sprint";
    if (s === "release" || s === "realse" || s === "realease") return "release";
    return "none";
  }

  // Helper: find a string value for a field by label predicate (scan all sections)
  function findFieldValueByLabel(
    sectionsCfg: TemplateSection[],
    sectionsData: Record<string, any>,
    matcher: (label: string) => boolean
  ): string | undefined {
    for (const sec of sectionsCfg) {
      const sKey = sectionKeyFromName(sec.sectionName);
      const vals = sectionsData[sKey] || {};
      for (const f of sec.customFields || []) {
        const label = String(f.customFieldName || "");
        if (!matcher(label)) continue;
        const key = toCamel(label);
        const value = vals[key];
        if (value != null) {
          if (typeof value === "string") return value;
          // In case someone stored an object/stringified form, normalize:
          try {
            const j = typeof value === "object" ? value : JSON.parse(value);
            if (typeof j === "string") return j;
          } catch {}
        }
      }
    }
    return undefined;
  }

  React.useEffect(() => {
    if (!projectId) return;
    let cancelled = false;

    (async () => {
      // 1) Settings -> period mode
      try {
        const settings = await getProjectSettingsById(String(projectId));
        if (!cancelled) {
          setPeriodMode(normalizePeriodMode(settings?.periodDuration));
        }
      } catch {
        if (!cancelled) setPeriodMode("none");
      }

      // 2) Releases + Sprints
      try {
        const list = await getProjectReleaseSprints(String(projectId));
        if (cancelled) return;

        const rl: ReleaseLite[] = [];
        const sp: SprintLite[] = [];

        (list || []).forEach((r) => {
          const active = String(r.status || "").toUpperCase() === "ACTIVE";
          rl.push({
            id: String(r.id),
            name: r.releaseName,
            start: new Date(r.startDate),
            end: new Date(r.endDate),
            active,
          });
          (r.sprints || []).forEach((s) => {
            sp.push({
              id: String(s.id),
              name: s.name,
              start: new Date(s.startDate),
              end: new Date(s.endDate),
              releaseId: String(r.id),
              releaseName: r.releaseName,
            });
          });
        });

        setReleases(rl);
        setSprints(sp);

        // 3) Preselect IDs by matching names from existing task data
        // const existingReleaseName = findFieldValueByLabel(
        //   sectionsCfg,
        //   sectionsData,
        //   (lbl) => /(release|version)/i.test(lbl) && !/sprint/i.test(lbl)
        // );
        // const existingSprintName = findFieldValueByLabel(
        //   sectionsCfg,
        //   sectionsData,
        //   (lbl) => /sprint/i.test(lbl)
        // );

        // if (existingSprintName) {
        //   const spr = sp.find(
        //     (s) => s.name.toLowerCase() === existingSprintName.toLowerCase()
        //   );
        //   if (spr) {
        //     setSelectedSprintId(spr.id);
        //     setSelectedReleaseId(spr.releaseId);
        //   }
        // }

        const existingReleaseName = findFieldValueByLabel(
          sectionsCfg,
          sectionsData,
          (lbl) => /(release|version)/i.test(lbl) && !/sprint/i.test(lbl)
        );

        const existingSprintName = findFieldValueByLabel(
          sectionsCfg,
          sectionsData,
          (lbl) => /sprint/i.test(lbl)
        );

        if (existingReleaseName) {
          const rel = rl.find(
            (r) => r.name.toLowerCase() === existingReleaseName.toLowerCase()
          );

          if (rel) {
            setSelectedReleaseId(rel.id);

            // Resolve sprint ONLY within this release
            if (existingSprintName) {
              const spr = sp.find(
                (s) =>
                  s.releaseId === rel.id &&
                  s.name.toLowerCase() === existingSprintName.toLowerCase()
              );
              if (spr) {
                setSelectedSprintId(spr.id);
              }
            }
          }
        }
        //  Fallback only if release not stored
        else if (existingSprintName) {
          const spr = sp.find(
            (s) => s.name.toLowerCase() === existingSprintName.toLowerCase()
          );
          if (spr) {
            setSelectedSprintId(spr.id);
            setSelectedReleaseId(spr.releaseId);
          }
        } else if (existingReleaseName) {
          const rel = rl.find(
            (r) => r.name.toLowerCase() === existingReleaseName.toLowerCase()
          );
          if (rel) setSelectedReleaseId(rel.id);
        }
      } catch {
        setReleases([]);
        setSprints([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [projectId, sectionsCfg, sectionsData]);

  function getEffectivePeriod(
    which: "planned" | "actual",
    sectionsCfg: TemplateSection[],
    sectionsData: Record<string, any>,
    task: any
  ): { start: Date | null; end: Date | null } {
    for (const sec of sectionsCfg) {
      const sKey = sectionKeyFromName(sec.sectionName);
      const secVals = sectionsData[sKey] || {};
      for (const f of sec.customFields || []) {
        const isPeriod =
          String(f.customFieldType || "").toUpperCase() === "PERIOD";
        if (!isPeriod) continue;
        const nameLc = String(f.customFieldName || "");
        if (which === "planned" && !isPlannedLabel(nameLc)) continue;
        if (which === "actual" && !nameLc.toLowerCase().includes("actual"))
          continue;
        const fKey = toCamel(f.customFieldName);
        const v = secVals[fKey];
        const start = v?.start ? toDateOrNull(v.start) : null;
        const end = v?.end ? toDateOrNull(v.end) : null;
        if (start && end) return { start, end };
      }
    }
    if (which === "planned") {
      return {
        start: toDateOrNull(task?.planningStartDate),
        end: toDateOrNull(task?.planningEndDate),
      };
    }
    return {
      start: toDateOrNull(task?.actualStartDate),
      end: toDateOrNull(task?.actualEndDate),
    };
  }

  const effectivePlannedPeriod = React.useMemo(() => {
    const p = getEffectivePeriod("planned", sectionsCfg, sectionsData, task);
    return { start: atUTC00(p.start), end: atUTC00(p.end) };
  }, [
    sectionsCfg,
    sectionsData,
    task?.planningStartDate,
    task?.planningEndDate,
  ]);

  const effectiveActualPeriod = React.useMemo(() => {
    const p = getEffectivePeriod("actual", sectionsCfg, sectionsData, task);
    return { start: atUTC00(p.start), end: atUTC00(p.end) };
  }, [sectionsCfg, sectionsData, task?.actualStartDate, task?.actualEndDate]);

  if (loadingSections) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="font-semibold text-slate-900 mb-2">Issue Detail</div>
        <div className="text-sm text-slate-500">Loading sections…</div>
      </div>
    );
  }

  if (!sectionsCfg.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="font-semibold text-slate-900 mb-2">Issue Details</div>
        <div className="text-sm text-slate-500">No details available</div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      {!hasIssueDetailSection && (
        <div className="mb-2 flex items-center gap-2">
          <span className="text-slate-900 font-semibold">Issue Details</span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-50 ring-1 ring-sky-300">
            <ChartBar size={14} className="text-sky-600" />
          </span>
        </div>
      )}
      <div className="mt-1 grid grid-cols-1 gap-4">
        {sectionsCfg.map((sec, idx) => {
          const sKey = sectionKeyFromName(sec.sectionName);
          const vals = sectionsData[sKey] || {};

          return (
            <div
              key={sec.sectionId}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <span>{sec.sectionName}</span>

                  {/* SHOW ONLY FOR ISSUE DETAIL(S) */}
                  {["issue detail", "issue details"].includes(
                    String(sec.sectionName || "")
                      .trim()
                      .toLowerCase()
                  ) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (shortTaskId) setEffortOpen(true);
                      }}
                      title="View task effort"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-50 ring-1 ring-sky-300 hover:bg-sky-100"
                    >
                      <ChartBar size={14} className="text-sky-600" />
                    </button>
                  )}
                </div>

                {idx === 0 && (
                  <div className="flex items-center gap-6 text-xs md:text-sm text-slate-700">
                    {showEstimatedHours && (
                      <div>
                        <span className="text-slate-500">
                          Total Estimated Hours
                        </span>
                        :{" "}
                        <span className="font-semibold">
                          {hoursLoading
                            ? "00:00"
                            : fetchedHours?.totalEstimatedHours ??
                              metrics.totalEstimatedHours}
                        </span>
                      </div>
                    )}
                    {showActualHours && (
                      <div>
                        <span className="text-slate-500">
                          Total Spent Hours
                        </span>
                        :{" "}
                        <span className="font-semibold">
                          {hoursLoading
                            ? "00:00"
                            : fetchedHours?.totalSpentHours ??
                              metrics.totalSpentHours}
                        </span>
                      </div>
                    )}
                    {showActualHours && (
                      <a
                        className="text-sky-700 underline underline-offset-2 cursor-pointer"
                        onClick={() => onLogTime?.()}
                      >
                        Log Time
                      </a>
                    )}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(() => {
                  const active = (sec.customFields || []).filter(
                    (f: any) => f.active !== false
                  );

                  const isLong = (f: any) => {
                    const lc = String(f.customFieldName || "").toLowerCase();
                    return (
                      f.customFieldType === "MULTI_LINE_TEXT" ||
                      lc === "description" ||
                      lc === "comments" ||
                      lc === "comment"
                    );
                  };

                  const visible = active.filter((f: any) => {
                    const lc = String(f.customFieldName || "").toLowerCase();
                    return (
                      lc !== "issue name" &&
                      lc !== "task name" &&
                      lc !== "status"
                    );
                  });

                  const normal = visible.filter((f: any) => !isLong(f));
                  const long = visible.filter((f: any) => isLong(f));

                  const isIssueDetailsSection = [
                    "issue detail",
                    "issue details",
                  ].includes(
                    String(sec.sectionName || "")
                      .trim()
                      .toLowerCase()
                  );

                  if (isIssueDetailsSection) {
                    const score = (f: any) => {
                      const name = String(
                        f.customFieldName || ""
                      ).toLowerCase();
                      const type = String(
                        f.customFieldType || ""
                      ).toUpperCase();

                      // 1) Priority
                      if (name.includes("priority")) return 0;

                      // 2) Assigned To (employee lookup)
                      if (
                        type === "LOOKUP" &&
                        String(f.config?.lookupSource || "").toUpperCase() ===
                          "EMPLOYEE"
                      ) {
                        // "Assigned To" usually matches by label too, but lookup source is the key signal
                        return 1;
                      }
                      if (name.includes("assigned")) return 1.5; // fallback

                      // 3) Release Version
                      if (name.includes("release") || name.includes("version"))
                        return 2;

                      // 4) Sprint
                      if (name.includes("sprint")) return 3;

                      // 5) Planned Period
                      if (
                        type === "PERIOD" &&
                        (name.includes("planned") || name.includes("planning"))
                      )
                        return 4;

                      // 6) Estimated Hours
                      if (type === "HOURS" && name.includes("estimated"))
                        return 5;

                      // 7) Actual Period
                      if (type === "PERIOD" && name.includes("actual"))
                        return 6;

                      // 8) Actual Hours
                      if (type === "HOURS" && name.includes("actual")) return 7;

                      // Everything else after your ordered fields
                      return 999;
                    };

                    normal.sort((a, b) => score(a) - score(b));
                  }
                  // END: custom sort for Issue Detail(s)

                  return (
                    <>
                      {normal.map((f: any) => (
                        <FieldRow
                          key={String(f.id ?? f.customFieldName)}
                          sectionName={sec.sectionName}
                          field={f}
                          valueFromStore={vals}
                          onSaveField={onSaveField}
                          editMode={editMode}
                          plannedPeriod={effectivePlannedPeriod}
                          actualPeriod={effectiveActualPeriod}
                          siblingFields={sec.customFields}
                          allSectionsData={sectionsData}
                          livePlannedPeriod={livePlannedPeriod}
                          setLivePlannedPeriod={setLivePlannedPeriod}
                          showEstimatedHours={showEstimatedHours}
                          showActualHours={showActualHours}
                          maxPerDayHHMM={maxPerDayHHMM}
                          projectId={projectId}
                          releases={releases}
                          sprints={sprints}
                          selectedReleaseId={selectedReleaseId}
                          selectedSprintId={selectedSprintId}
                          setSelectedReleaseId={setSelectedReleaseId}
                          setSelectedSprintId={setSelectedSprintId}
                          periodMode={periodMode}
                        />
                      ))}

                      {/* Long fields (e.g., Description) remain full width and render after */}
                      {long.map((f: any) => (
                        <div
                          key={String(f.id ?? f.customFieldName)}
                          className="col-span-full"
                        >
                          <FieldRow
                            sectionName={sec.sectionName}
                            field={f}
                            valueFromStore={vals}
                            onSaveField={onSaveField}
                            editMode={editMode}
                            plannedPeriod={effectivePlannedPeriod}
                            actualPeriod={effectiveActualPeriod}
                            siblingFields={sec.customFields}
                            allSectionsData={sectionsData}
                            livePlannedPeriod={livePlannedPeriod}
                            setLivePlannedPeriod={setLivePlannedPeriod}
                            showEstimatedHours={showEstimatedHours}
                            showActualHours={showActualHours}
                            maxPerDayHHMM={maxPerDayHHMM}
                            projectId={projectId}
                            releases={releases}
                            sprints={sprints}
                            selectedReleaseId={selectedReleaseId}
                            selectedSprintId={selectedSprintId}
                            setSelectedReleaseId={setSelectedReleaseId}
                            setSelectedSprintId={setSelectedSprintId}
                            periodMode={periodMode}
                          />
                        </div>
                      ))}
                      {/* Inline attachments LIKE CREATE – only under Issue Detail(s) */}
                      {["issue detail", "issue details"].includes(
                        String(sec.sectionName || "")
                          .trim()
                          .toLowerCase()
                      ) && (
                        <div className="mt-4">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              className="text-sky-700 text-xs font-semibold underline underline-offset-2 cursor-pointer"
                              onClick={() => onAddAttachmentInline?.()}
                              title={
                                editMode
                                  ? "Add attachments"
                                  : "View attachments"
                              }
                            >
                              {editMode ? "Add attachments" : "Attachments"}
                            </button>
                          </div>

                          {(() => {
                            const serverIds = Array.isArray(
                              task?.attachmentFileIds
                            )
                              ? (task!.attachmentFileIds as string[])
                              : [];
                            const draftIds = Array.isArray(attachmentIds)
                              ? attachmentIds!
                              : serverIds;
                            const showIds = editMode ? draftIds : serverIds;

                            if (!showIds.length) {
                              return (
                                <div className="text-xs text-slate-500 mt-2">
                                  No attachments
                                </div>
                              );
                            }

                            return (
                              <div className="mt-2 space-y-2">
                                {showIds.map((fid) => {
                                  const displayName =
                                    attachmentMetaMap?.[fid]?.fileName || fid;
                                  const canRemove = !!(
                                    canEditAttachments && editMode
                                  );

                                  return (
                                    <div
                                      key={fid}
                                      className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-3 py-2 hover:bg-slate-50"
                                      title={displayName}
                                    >
                                      {/* Left: icon + name (click = preview) */}
                                      <button
                                        type="button"
                                        className="min-w-0 text-left flex-1 inline-flex items-center gap-2"
                                        onClick={() =>
                                          onOpenAttachmentViewer?.(fid)
                                        }
                                      >
                                        {/* SVG instead of lucide icon */}
                                        <PaperclipSvg />
                                        <span className="text-xs font-medium text-slate-800 truncate">
                                          {displayName}
                                        </span>
                                      </button>

                                      {/* Right: actions */}
                                      <div className="shrink-0 flex items-center gap-2">
                                        {/* Preview button */}
                                        <button
                                          type="button"
                                          onClick={() =>
                                            onOpenAttachmentViewer?.(fid)
                                          }
                                          className="rounded-full px-2 py-0.5 bg-white/70 hover:bg-white text-slate-700 text-[11px]"
                                          title="Preview"
                                        >
                                          Preview
                                        </button>

                                        {/* Remove (X) — only when user has edit privilege AND is in edit mode */}
                                        {canRemove && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              // Safeguard: only allow remove while editing and with a change handler
                                              if (
                                                !editMode ||
                                                !onEditAttachmentsChange
                                              )
                                                return;

                                              // use the current editable list from props (attachmentIds)
                                              const current = Array.isArray(
                                                attachmentIds
                                              )
                                                ? attachmentIds
                                                : [];
                                              const next = current.filter(
                                                (id) => id !== fid
                                              );
                                              onEditAttachmentsChange(next);
                                            }}
                                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ring-1 ring-rose-300 text-rose-700 hover:bg-rose-50"
                                            title="Remove"
                                          >
                                            <CrossSvg />
                                            Remove
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
              <TaskEffortModal
                open={effortOpen}
                onClose={() => setEffortOpen(false)}
                taskId={shortTaskId}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
