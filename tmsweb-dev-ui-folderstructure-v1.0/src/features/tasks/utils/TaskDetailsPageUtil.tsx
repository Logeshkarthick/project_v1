/* ===================== TEXT ===================== */

import { templateService } from "@/features/templates/services/templateService";
import { FieldMeta, TemplateSection } from "../types/taskType";
import React, { useState } from "react";
import axios from "axios";

export function shortText(s: string, max = 20): string {
  const msg = (s || "").replace(/\s+/g, " ").trim();
  return msg.length > max ? msg.slice(0, max - 1) + "…" : msg;
}

export function msgFromError(e: any, fallback = "Failed") {
  const raw =
    e?.response?.data?.message ||
    e?.response?.data?.error ||
    e?.response?.statusText ||
    e?.message ||
    fallback;
  return shortText(String(raw), 20);
}

/* ===================== TIME ===================== */

export function hhmmFromMinutes(total: number): string {
  const hh = Math.floor(Math.max(0, total) / 60);
  const mm = Math.max(0, total) % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function minutesFromDisplay(time: string): number {
  const s = (time || "").trim();

  if (/^\d{1,2}:\d{2}$/.test(s)) {
    const [hh, mm] = s.split(":").map(Number);
    return hh * 60 + mm;
  }

  if (/^\d{1,2}$/.test(s)) {
    return Number(s) * 60;
  }

  if (/^\d{1,2}\.\d{1,2}$/.test(s)) {
    const [hpart, mpart] = s.split(".");
    const hh = Number(hpart);
    const mm = mpart.length === 1 ? Number(mpart) * 10 : Number(mpart);
    return hh * 60 + mm;
  }

  return 0;
}

/* ===================== ATTACHMENTS ===================== */

export type AttachmentLimitCfg = {
  enabled: boolean;
  allowed: string[];
  maxPerIssue: number | null;
  maxSizePerAttachmentMB: number | null;
  totalPerProjectMB: number | null;
};

export const parseAllowedTypes = (s?: string): string[] =>
  (s || "")
    .split(/[,\s]+/)
    .map((x) => x.trim().replace(/^\./, "").toLowerCase())
    .filter(Boolean);

export const numberOrNull = (v: any): number | null => {
  const n = typeof v === "string" ? Number(v.trim()) : v;
  return typeof n === "number" && !Number.isNaN(n) ? n : null;
};

/* ===================== SECTIONS ===================== */

export function sectionKeyFromName(sectionName: string): string {
  const n = sectionName.trim().toLowerCase();
  if (n === "issue detail" || n === "issue details") return "issueDetails";
  return toCamel(sectionName);
}

export function resolveSectionKeyFromRecord(
  record: Record<string, any>,
  displaySectionName: string
): string {
  const candidate = toCamel(displaySectionName);
  const keys = Object.keys(record || {});
  if (!keys.length) return candidate;

  if (record.hasOwnProperty(candidate)) return candidate;

  const alt = candidate.endsWith("s")
    ? candidate.slice(0, -1)
    : candidate + "s";

  if (record.hasOwnProperty(alt)) return alt;

  const normalize = (s?: string) =>
    String(s ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

  const found = keys.find(
    (k) =>
      normalize(k.replace(/s$/, "")) === normalize(candidate.replace(/s$/, ""))
  );

  return found || candidate;
}

export function computeLogTimeWindow({
  periodDuration,
  planned,
  sprint,
  release,
}: {
  periodDuration?: "Sprint" | "Release" | null;
  planned?: { start?: string; end?: string };
  sprint?: { start?: string; end?: string };
  release?: { start?: string; end?: string };
}) {
  // No restriction project
  if (!periodDuration) {
    return {
      minDate: planned?.start,
      maxDate: planned?.end,
    };
  }

  // Sprint-based project
  if (periodDuration === "Sprint" && planned) {
    if (sprint) {
      return {
        minDate: planned.start,
        maxDate: [planned.end!, sprint.end!].sort()[0],
      };
    }
    return {
      minDate: planned.start,
      maxDate: planned.end,
    };
  }

  //Release-based project
  if (periodDuration === "Release" && planned) {
    if (release) {
      return {
        minDate: planned.start,
        maxDate: [planned.end!, release.end!].sort()[0],
      };
    }
    return {
      minDate: planned.start,
      maxDate: planned.end,
    };
  }

  return null;
}

export function computeParentDropdownOptions(
  baseOptions: string[],
  children: any[],
  allChildrenFinal: boolean
): string[] {
  if (!children.length) {
    // leaf: use full options
    return baseOptions;
  }
  const anyChildStarted = children.some((c) => {
    const st = String(c.taskStatus || "")
      .trim()
      .toLowerCase();
    return st !== "new";
  });

  if (!anyChildStarted) {
    // No child started -> show New + In Progress (visible) in the list,
    // but still block manual change; Log Time will flip to In Progress.
    const allow = ["New", "In Progress"];
    const allowed = baseOptions.filter((o) =>
      allow.map(normalizeStatusLabel).includes(normalizeStatusLabel(o))
    );
    return allowed.length ? allowed : allow;
  }

  if (!allChildrenFinal) {
    // Some child started but not all final -> show only In Progress (readonly)
    const allow = ["In Progress"];
    const allowed = baseOptions.filter((o) =>
      allow.map(normalizeStatusLabel).includes(normalizeStatusLabel(o))
    );
    return allowed.length ? allowed : allow;
  }

  // All children are final -> show only final options
  const finals = [
    "Completed",
    "Closed",
    "Carried and Closed",
    "Deferred",
    "On Hold",
  ];
  const allowed = baseOptions.filter((o) =>
    finals.map(normalizeStatusLabel).includes(normalizeStatusLabel(o))
  );
  // Fallback: at least Completed/Closed if custom options missing
  if (!allowed.length) return ["Completed", "Closed"];
  return allowed;
}

export function getSprintOrReleaseFromSections(sections: Record<string, any>): {
  sprint?: string;
  release?: string;
} {
  let sprint: string | undefined;
  let release: string | undefined;
  for (const secKey of Object.keys(sections || {})) {
    const sec = sections[secKey];
    if (
      !sprint &&
      sec?.sprint &&
      typeof sec.sprint === "string" &&
      sec.sprint.trim()
    ) {
      sprint = sec.sprint.trim();
    }
    if (
      !release &&
      sec?.release &&
      typeof sec.release === "string" &&
      sec.release.trim()
    ) {
      release = sec.release.trim();
    }
  }
  return { sprint, release };
}

const STATUS_ORDER = [
  "New",
  "In Progress",
  "Completed",
  "Closed",
  "Carried and Closed",
  "Deferred",
  "On Hold",
  "Blocked",
];
const ORDER_INDEX: Record<string, number> = STATUS_ORDER.reduce(
  (acc, lbl, idx) => {
    acc[normalizeStatusLabel(lbl)] = idx;
    return acc;
  },
  {} as Record<string, number>
);

export function statusRank(s: string): number {
  return ORDER_INDEX[normalizeStatusLabel(s)] ?? -1;
}

 export function InteractiveProgress({
   value,
   disabled,
   onChange,
   title,
 }: {
   value: number; // 0..100
   disabled?: boolean;
   onChange: (next: number) => void;
   title?: string;
 }) {
   const [hoverPct, setHoverPct] = useState<number | null>(null);
   const [dragging, setDragging] = useState(false);
   const barRef = React.useRef<HTMLDivElement | null>(null);

   // compute percentage based on mouse X within the bar
   const computePct = (clientX: number) => {
     const el = barRef.current;
     if (!el) return value;
     const rect = el.getBoundingClientRect();
     const x = Math.max(rect.left, Math.min(clientX, rect.right));
     const pct = Math.round(((x - rect.left) / rect.width) * 100);
     return Math.max(0, Math.min(100, pct));
   };

   const handlePointerDown = (e: React.MouseEvent) => {
     if (disabled) return;
     setDragging(true);
     const pct = computePct(e.clientX);
     onChange(pct);
     setHoverPct(pct);
   };

   const handlePointerMove = (e: React.MouseEvent) => {
     if (disabled) return;
     const pct = computePct(e.clientX);
     setHoverPct(pct);
     if (dragging) onChange(pct);
   };

   const handlePointerUpLeave = () => {
     if (disabled) return;
     setDragging(false);
     setHoverPct(null);
   };

   const handleClick = (e: React.MouseEvent) => {
     if (disabled) return;
     const pct = computePct(e.clientX);
     onChange(pct);
   };

   // Keyboard support
   const handleKeyDown = (e: React.KeyboardEvent) => {
     if (disabled) return;
     if (e.key === "ArrowLeft") {
       e.preventDefault();
       onChange(Math.max(0, value - 1));
     } else if (e.key === "ArrowRight") {
       e.preventDefault();
       onChange(Math.min(100, value + 1));
     } else if (e.key === "Home") {
       e.preventDefault();
       onChange(0);
     } else if (e.key === "End") {
       e.preventDefault();
       onChange(100);
     }
   };

   const displayPct = hoverPct ?? value;

   return (
     <div className="flex items-center gap-2">
       <div
         ref={barRef}
         className={[
           "relative w-28 h-2 rounded-full overflow-hidden",
           disabled ? "bg-slate-200" : "bg-slate-200 cursor-pointer",
         ].join(" ")}
         title={title}
         role="slider"
         aria-valuemin={0}
         aria-valuemax={100}
         aria-valuenow={value}
         tabIndex={disabled ? -1 : 0}
         onKeyDown={handleKeyDown}
         onMouseDown={handlePointerDown}
         onMouseMove={handlePointerMove}
         onMouseLeave={handlePointerUpLeave}
         onMouseUp={handlePointerUpLeave}
         onClick={handleClick}
       >
         {/* Filled value */}
         <div
           className="absolute left-0 top-0 h-2 bg-sky-600 transition-[width] duration-75"
           style={{ width: `${value}%` }}
         />

         {/* Hover preview overlay (thin) */}
         {!disabled && hoverPct !== null && (
           <div
             className="absolute left-0 top-0 h-2 bg-sky-600/40 pointer-events-none"
             style={{ width: `${displayPct}%` }}
           />
         )}

         {/* Thumb */}
         <div
           className={[
             "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3 w-3 rounded-full",
             disabled ? "bg-slate-400" : "bg-sky-600",
           ].join(" ")}
           style={{ left: `${value}%` }}
         />
       </div>

       {/* Live % (shows hover when available) */}
       <div className="text-sm text-slate-600 ml-0">{displayPct}%</div>
     </div>
   );
 }

/** cached template name fetch via templateService.getById */
export const templateNameCache = new Map<string, string>();
export async function getTemplateName(taskTypeId?: string | null): Promise<string> {
  try {
    if (!taskTypeId) return "";
    const key = String(taskTypeId);
    if (templateNameCache.has(key)) return templateNameCache.get(key)!;

    const data = await templateService.getById(key); // axios call
    const name = (data?.templateName || "").toString().trim();
    templateNameCache.set(key, name);
    return name;
  } catch (e: any) {
    if (axios.isAxiosError(e) && e.response?.status === 404) {
      templateNameCache.set(String(taskTypeId), "");
      return "";
    }
    console.warn("template name fetch failed", e);
    return "";
  }
}


export function coercePeriodDraft(
  sectionName: string,
  fieldLabel: string,
  value: any,
  sectionsCfg: TemplateSection[]
): any {
  const sec = sectionsCfg.find(
    (s) => s.sectionName.toLowerCase() === sectionName.toLowerCase()
  );

  const field = sec?.customFields?.find(
    (f: any) => f.customFieldName.toLowerCase() === fieldLabel.toLowerCase()
  );

  const type = String(field?.customFieldType || "").toUpperCase();

  if (["PERIOD", "DATE_RANGE", "RANGE"].includes(type)) {
    if (!value) return null;
    return {
      start: value.start ?? value.startDate ?? null,
      end: value.end ?? value.endDate ?? null,
    };
  }

  return value;
}

/* ===================== STATUS ===================== */

/** normalize helpers for robust comparisons */
export const normalize = (s?: string) =>
  String(s ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

// Add near your helpers
export const normalizeLabel = (s?: string) =>
  String(s ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

export function normalizeStatusLabel(s?: string) {
  return String(s ?? "")
    .toLowerCase()
    .replace(/[\s\-_]+/g, "")
    .trim();
}

export const ISSUE_NAME_FIELDS = ["issue name", "task name"].map(normalize);

export function validateCustomFieldValue(
  value: any,
  field: FieldMeta
): { valid: boolean; msg?: string } {
  const type = String(field.customFieldType || "").toUpperCase();
  const label = field.customFieldName || "Field";
  const cfg = field.config || {};
  const required = !!cfg.required;

  const isEmpty = (v: any) =>
    v === undefined || v === null || (typeof v === "string" && v.trim() === "");

  // Required
  if (required && isEmpty(value)) {
    return { valid: false, msg: `${label} is required` };
  }

  // Text types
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
      } catch {
        // ignore bad regex
      }
    }
  }

  // Numbers
  if (type === "NUMBER" || type === "INTEGER") {
    if (isEmpty(value)) {
      return {
        valid: !required,
        msg: required ? `${label} is required` : undefined,
      };
    }
    const n = Number(value);
    if (Number.isNaN(n))
      return { valid: false, msg: `${label} must be a number` };
    if (typeof cfg.min === "number" && n < cfg.min)
      return { valid: false, msg: `${label} must be ≥ ${cfg.min}` };
    if (typeof cfg.max === "number" && n > cfg.max)
      return { valid: false, msg: `${label} must be ≤ ${cfg.max}` };
  }

  // Single select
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

  // Date types (if any)
  if (type === "DATE") {
    if (required && isEmpty(value))
      return { valid: false, msg: `${label} is required` };
  }

  // Hours (HH:MM)
  if (type === "HOURS") {
    const s = String(value ?? "");
    const ok = /^(\d{1,2}):([0-5]\d)$/.test(s);
    if (required && (!s || s === "00:00")) {
      return { valid: false, msg: `${label} must be greater than 00:00` };
    }
    if (s && !ok) return { valid: false, msg: `${label} must be in HH:MM` };
  }

  // Period
  if (type === "PERIOD" || type === "DATE_RANGE" || type === "RANGE") {
    // value normalized in updateAll to: null | { start?: ISO|null, end?: ISO|null }
    if (!value && required)
      return { valid: false, msg: `${label} is required` };

    if (value && typeof value === "object") {
      const start = value.start ? new Date(value.start) : null;
      const end = value.end ? new Date(value.end) : null;
      const isValidDate = (d: Date | null) =>
        d instanceof Date && !Number.isNaN(+d);

      if (required && (!start || !end)) {
        return { valid: false, msg: `${label} is required` };
      }
      if ((start && !isValidDate(start)) || (end && !isValidDate(end))) {
        return { valid: false, msg: `${label} contains invalid date(s)` };
      }
      if ((start && !end) || (!start && end)) {
        return { valid: false, msg: `${label} requires both dates` };
      }
      if (start && end && +start > +end) {
        return { valid: false, msg: `${label} has invalid range` };
      }
    }
  }

  return { valid: true };
}

export function parseContentDispositionFilename(
  cd?: string | null
): string | null {
  if (!cd) return null;

  // RFC 5987: filename*=UTF-8''percent-encoded
  const star = cd.match(/filename\*\s*=\s*([^']*)''([^;]+)/i);
  if (star) {
    try {
      return decodeURIComponent(star[2]);
    } catch {
      return star[2];
    }
  }

  // filename="..." or filename=...
  const plain = cd.match(/filename\s*=\s*(?:"([^"]+)"|([^;]+))/i);
  if (plain) return (plain[1] || plain[2] || "").trim();

  return null;
}

export function pickStatusOption(desired: string, options: string[]): string {
  const target = normalizeStatusLabel(desired);
  return (
    options.find((o) => normalizeStatusLabel(o) === target) ||
    options.find((o) => normalizeStatusLabel(o).includes(target)) ||
    options[0] ||
    desired
  );
}

/* ===================== INTERNAL ===================== */

function toCamel(s: string) {
  return s
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(" ")
    .map((w, i) =>
      i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()
    )
    .join("");
}
