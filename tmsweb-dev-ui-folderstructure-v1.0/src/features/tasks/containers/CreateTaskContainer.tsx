"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState /* no hooks imported here manually */,
} from "react";
import {
  AttachmentLimitCfg,
  ChildTemplate,
  CreateTaskContainerProps,
  CreateTaskRenderContext,
  ReleaseLite,
  SectionState,
  SprintLite,
  TemplateSection,
} from "../types/taskType";
import { showToast } from "@/shared/Toast/toast";
import { ApiError, formatErrorForToast } from "../services/ApiError";
import { taskService } from "../services/taskService";

import {
  DateRange,
  hhmmToMinutes,
  minutesToHHMM,
} from "@/shared/utils/datetime";
import {
  getProjectReleaseSprints,
  getProjectSettingsById,
} from "@/features/project-settings/services/ProjectSettingsService";
import { configService } from "@/features/settings/generalConfig/service/generalConfigService";
import { decryptData } from "@/utils/Crypto/crypto";
import { useRouter, useSearchParams } from "next/navigation";
import { templateService } from "@/features/templates/services/templateService";
import CreateTaskComponent from "../components/CreateTaskComponent";
import { sectionKeyFromName, toCamel } from "../utils/formUtils";

export default function CreateTaskContainer({
  projectId,
}: CreateTaskContainerProps) {
  const parseAllowedTypes = (s?: string): string[] =>
    (s || "")
      .split(/[,\s]+/)
      .map((x) => x.trim().replace(/^\./, "").toLowerCase())
      .filter(Boolean);

  const fileExt = (f: File): string =>
    f.name.includes(".") ? f.name.split(".").pop()!.toLowerCase() : "";

  // Helpers near other utils in CreateTask

  const numberOrNull = (v: any): number | null => {
    const n = typeof v === "string" ? Number(v.trim()) : v;
    return typeof n === "number" && !Number.isNaN(n) ? n : null;
  };

  const MB_BASE = 1000;
  const mbToBytes = (mb: number) => Math.floor(mb * MB_BASE * MB_BASE);

  // Sum helper (unchanged)
  const sumBytes = (files: File[]) => files.reduce((acc, f) => acc + f.size, 0);

  function extractTextFromHtml(html: string): string {
    if (!html) return "";
    // Leverage DOM to decode entities safely (client component context)
    const div = document.createElement("div");
    div.innerHTML = html;
    const text = (div.textContent || div.innerText || "").replace(
      /\u00A0/g,
      " "
    );
    return text.trim();
  }

  const router = useRouter();

  // session
  const [effectiveProjectId, setEffectiveProjectId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [templateName, setTemplateName] = useState("");

  // template-driven state
  const [sections, setSections] = useState<TemplateSection[]>([]);
  const [values, setValues] = useState<SectionState>({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // top
  const [taskName, setTaskName] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  // child templates
  const [childTemplates, setChildTemplates] = useState<ChildTemplate[]>([]);
  const [selectedChildTemplates, setSelectedChildTemplates] = useState<
    ChildTemplate[]
  >([]);
  const searchParams = useSearchParams();

  // comment
  const [comment, setComment] = useState("");

  // file input ref for clearing & triggering click
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Create-time confirm if user lacks delete permission but is creating sub-issues
  const [createWarnOpen, setCreateWarnOpen] = useState(false);
  const [creatingNow, setCreatingNow] = useState(false); // for confirm button loading

  const [systemRoleName, setSystemRoleName] = useState("");

  // Replace the previous type with the new response shape:
  const [assignableEmployees, setAssignableEmployees] = useState<
    { id: string; employeeNumber?: string; employeeName: string }[]
  >([]);

  const [assignableEmployeesLoading, setAssignableEmployeesLoading] =
    useState(false);

  const [showTplPicker, setShowTplPicker] = useState(false);

  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  // Track period values by field path so you can have multiple if needed.
  // Here we'll track the two by their labels normalized
  const [plannedPeriod, setPlannedPeriod] = useState<DateRange>({
    start: null,
    end: null,
  });
  const [actualPeriod, setActualPeriod] = useState<DateRange>({
    start: null,
    end: null,
  });
  const [actualTouched, setActualTouched] = useState(false);

  // Hours estimator modal state + per-day map for Estimated Hours
  const [hoursModalOpen, setHoursModalOpen] = useState(false);
  const [hoursByDay, setHoursByDay] = useState<Record<string, string>>({}); // ISO->"HH:MM"
  // --- Multiple attachments (local-only during Create) ---
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [newAttachments, setNewAttachments] = useState<File[]>([]);
  const [templateReloadKey, setTemplateReloadKey] = useState(0);

  const [releases, setReleases] = useState<ReleaseLite[]>([]);
  const [sprints, setSprints] = useState<SprintLite[]>([]);
  const [selectedReleaseId, setSelectedReleaseId] = useState("");
  const [selectedSprintId, setSelectedSprintId] = useState("");

  type FieldErrors = Record<string, string>;
  type FieldTouched = Record<string, boolean>;

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [fieldTouched, setFieldTouched] = useState<FieldTouched>({});

  const [issueNameError, setIssueNameError] = useState<string | null>(null);
  const [issueNameTouched, setIssueNameTouched] = useState(false);
  const [descTouched, setDescTouched] = useState<Record<string, boolean>>({});

  const [attachmentCfg, setAttachmentCfg] = useState<AttachmentLimitCfg>({
    enabled: false,
    allowed: [], // will be filled from config
    maxPerIssue: null,
    maxSizePerAttachmentMB: null,
    totalPerProjectMB: null,
  });
  // Build an accept string for <input accept>
  const acceptAttr =
    attachmentCfg.allowed.length > 0
      ? attachmentCfg.allowed.map((x) => `.${x}`).join(",")
      : undefined;
  const currentTotalMB = +(sumBytes(newAttachments) / 1_000_000).toFixed(1);

  // project period mode based on settings: "sprint" | "release" | "none"
  const [periodMode, setPeriodMode] = useState<"sprint" | "release" | "none">(
    "none"
  );

  // planned PERIOD field path lookup
  const plannedPeriodFieldPath = useMemo(() => {
    for (const sec of sections) {
      for (const f of sec.customFields) {
        const name = (f.customFieldName || "").toLowerCase();
        if (
          f.customFieldType === "PERIOD" &&
          (name.includes("planned") || name.includes("planning"))
        ) {
          return {
            sKey: sectionKeyFromName(sec.sectionName),
            key: toCamel(f.customFieldName || ""),
          };
        }
      }
    }
    return null;
  }, [sections]);
  function normalizePeriodMode(input?: string | null) {
    const s = (input || "").trim().toLowerCase();
    if (s === "sprint") return "sprint";
    if (s === "release" || s === "realse" || s === "realease") return "release";
    return "none";
  }

  const getFieldPath = (sKey: string, fieldKey: string) =>
    `${sKey}.${fieldKey}`;

  function setPlannedRangeFromDates(start?: Date, end?: Date) {
    const range: DateRange = {
      start: start ? new Date(start) : null,
      end: end ? new Date(end) : null,
    };
    setPlannedPeriod(range);
    if (plannedPeriodFieldPath) {
      setPeriodBackToValues(
        plannedPeriodFieldPath.sKey,
        plannedPeriodFieldPath.key,
        range
      );
    }
  }

  // Find the "Actual" PERIOD field path (like you did for planned)
  const actualPeriodFieldPath = useMemo(() => {
    for (const sec of sections) {
      for (const f of sec.customFields) {
        const name = (f.customFieldName || "").toLowerCase();
        if (f.customFieldType === "PERIOD" && name.includes("actual")) {
          return {
            sKey: sectionKeyFromName(sec.sectionName),
            key: toCamel(f.customFieldName || ""),
          };
        }
      }
    }
    return null;
  }, [sections]);

  function setActualRangeFromDates(start?: Date | null, end?: Date | null) {
    const range: DateRange = {
      start: start ? new Date(start) : null,
      end: end ? new Date(end) : null,
    };
    setActualPeriod(range);
    if (actualPeriodFieldPath) {
      setPeriodBackToValues(
        actualPeriodFieldPath.sKey,
        actualPeriodFieldPath.key,
        range
      );
    }
  }
  useEffect(() => {
    (async () => {
      try {
        const encrypted = sessionStorage.getItem("employeeId");
        if (!encrypted) {
          setEmployeeId("");
          return;
        }

        const decrypted = await decryptData(encrypted);

        // SIMPLE: force convert to clean string
        const clean = String(decrypted).trim();

        setEmployeeId(clean);
        setSystemRoleName(sessionStorage.getItem("systemRole") || "User");
      } catch (err) {
        console.error("Decrypt failed:", err);
        setEmployeeId("");
      }
    })();
  }, []);

  // Add new state near your other session/template state
  const [templateSettings, setTemplateSettings] = useState<{
    maximumTime?: string;
    spentTime?: boolean;
    estimatedHours?: boolean;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const cfg = await configService.getConfig();
        const ac = cfg?.attachmentLimitConfig;
        if (!cancelled && ac) {
          setAttachmentCfg({
            enabled: !!ac.attachmentLimitEnabled,
            allowed: parseAllowedTypes(ac.allowedFileTypes),
            maxPerIssue: numberOrNull(ac.maxAttachmentPerIssueAndSubIssue),
            maxSizePerAttachmentMB: numberOrNull(ac.maxFileSizePerAttachment),
            totalPerProjectMB: numberOrNull(ac.totalAttachmentSizePerProject),
          });
        }
      } catch {
        // keep defaults; backend remains final guard
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddLocalFiles = (files: File[]) => {
    if (!files?.length) return;

    const useLimits = attachmentCfg.enabled;
    const accepted: File[] = [];
    const rejected: { file: File; reason: string }[] = [];

    let remaining =
      useLimits && attachmentCfg.maxPerIssue != null
        ? Math.max(attachmentCfg.maxPerIssue - newAttachments.length, 0)
        : Infinity;

    const currentBytes = sumBytes(newAttachments);

    for (const f of files) {
      if (useLimits) {
        // Count limit
        if (remaining <= 0) {
          rejected.push({
            file: f,
            reason: `Maximum ${attachmentCfg.maxPerIssue} attachment(s) allowed`,
          });
          continue;
        }

        // Type limit
        const ext = fileExt(f);
        if (
          attachmentCfg.allowed.length > 0 &&
          !attachmentCfg.allowed.includes(ext)
        ) {
          rejected.push({
            file: f,
            reason: `File type not allowed (allowed: ${attachmentCfg.allowed
              .map((x) => x.toUpperCase())
              .join(", ")})`,
          });
          continue;
        }

        // Per-file size (INCLUSIVE)
        if (attachmentCfg.maxSizePerAttachmentMB != null) {
          const maxBytes = mbToBytes(attachmentCfg.maxSizePerAttachmentMB);
          if (f.size > maxBytes) {
            rejected.push({
              file: f,
              reason: `Exceeds ${attachmentCfg.maxSizePerAttachmentMB} MB per file`,
            });
            continue;
          }
        }

        // Total per issue (INCLUSIVE)
        if (attachmentCfg.totalPerProjectMB != null) {
          const capBytes = mbToBytes(attachmentCfg.totalPerProjectMB);
          const alreadySelectedBytes = currentBytes + sumBytes(accepted);
          const totalAfter = alreadySelectedBytes + f.size;
          if (totalAfter > capBytes) {
            rejected.push({
              file: f,
              reason: `Total attachments for this issue cannot exceed ${attachmentCfg.totalPerProjectMB} MB`,
            });
            continue;
          }
        }

        accepted.push(f);
        remaining -= 1;
      } else {
        // Limits disabled → enforce allowed types if provided
        if (attachmentCfg.allowed.length) {
          const ext = fileExt(f);
          if (!attachmentCfg.allowed.includes(ext)) {
            rejected.push({
              file: f,
              reason: `File type not allowed (allowed: ${attachmentCfg.allowed
                .map((x) => x.toUpperCase())
                .join(", ")})`,
            });
            continue;
          }
        }
        accepted.push(f);
      }
    }

    if (accepted.length) {
      setNewAttachments((prev) => [...prev, ...accepted]);
      showToast(
        "success",
        accepted.length === 1 ? "File added" : `${accepted.length} files added`
      );
    }

    if (rejected.length) {
      const uniqueReasons = Array.from(new Set(rejected.map((r) => r.reason)));
      const message =
        uniqueReasons.length === 1
          ? uniqueReasons[0]
          : uniqueReasons.join("\n");
      showToast("error", message);
    }
  };

  const handleRemoveLocalFile = (index: number) => {
    setNewAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  async function hasDeleteIssuePermission(): Promise<boolean> {
    let role = "";
    try {
      if (typeof window !== "undefined") {
        role = sessionStorage.getItem("systemRole") || "";
      }
    } catch {}
    if (!role.trim()) return false;

    try {
      const perms = await taskService.getTaskPermissions(role, "Tasks");
      return perms.some((p: any) => {
        const name = String(p?.permissionName || "").toLowerCase();
        return name.includes("delete") && name.includes("issues");
      });
    } catch (e) {
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
      return false;
    }
  }

  // NEW: fetch assignable employees when template has LOOKUP (EMPLOYEE)
  useEffect(() => {
    if (!employeeId || !systemRoleName || sections.length === 0) return;

    const hasEmployeeLookup = sections.some((sec) =>
      (sec.customFields || []).some(
        (f) =>
          f.customFieldType === "LOOKUP" &&
          f.active !== false &&
          String(f?.config?.lookupSource || "").toUpperCase() === "EMPLOYEE" &&
          f?.config?.allowMultiple === false
      )
    );
    if (!hasEmployeeLookup) return;

    let isCancelled = false;
    (async () => {
      setAssignableEmployeesLoading(true);
      try {
        const list = await taskService.getAssignableEmployees(
          systemRoleName || "User",
          employeeId || "unknown",
          effectiveProjectId
        );
        if (isCancelled) return;
        setAssignableEmployees(Array.isArray(list) ? list : []);
      } catch (e) {
        if (!isCancelled) setAssignableEmployees([]);
      } finally {
        if (!isCancelled) setAssignableEmployeesLoading(false);
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [employeeId, systemRoleName, sections]);
  //releaseversion
  useEffect(() => {
    if (!effectiveProjectId) return;
    let cancelled = false;

    (async () => {
      // 1) Project settings -> period mode
      try {
        const settings = await getProjectSettingsById(effectiveProjectId);
        if (!cancelled) {
          const mode = normalizePeriodMode(settings?.periodDuration);
          setPeriodMode(mode);
        }
      } catch (e) {
        if (!cancelled) setPeriodMode("none");
      }

      // 2) Releases + sprints
      try {
        const list = await getProjectReleaseSprints(effectiveProjectId);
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

        // Preselect using existing template values if present
        const issueDetails = sections.find(
          (x) => sectionKeyFromName(x.sectionName) === "issueDetails"
        );
        if (issueDetails) {
          for (const f of issueDetails.customFields) {
            const name = (f.customFieldName || "").toLowerCase();
            const sKey = sectionKeyFromName(issueDetails.sectionName);
            const key = toCamel(f.customFieldName || "");
            const val = String(values[sKey]?.[key] ?? "").trim();
            if (!val) continue;

            if (/release|version/i.test(name) && !/sprint/i.test(name)) {
              const rel = rl.find(
                (r) => r.name.toLowerCase() === val.toLowerCase()
              );
              if (rel) setSelectedReleaseId(rel.id);
            }
            if (/sprint/i.test(name)) {
              const spr = sp.find(
                (s) => s.name.toLowerCase() === val.toLowerCase()
              );
              if (spr) {
                setSelectedSprintId(spr.id);
                setSelectedReleaseId(spr.releaseId);
              }
            }
          }
        }
      } catch (e) {
        setReleases([]);
        setSprints([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [effectiveProjectId, sections, values]);

  //  FIX: Reset stale selections when API returns no releases/sprints
  useEffect(() => {
    // When no releases exist → clear selectedReleaseId
    if (releases.length === 0 && selectedReleaseId) {
      setSelectedReleaseId("");
    }

    // When no sprints exist → clear selectedSprintId
    if (sprints.length === 0 && selectedSprintId) {
      setSelectedSprintId("");
    }
  }, [releases, sprints]);

  // Track "we already initialized for this selection" — separate refs for planned & actual
  const lastAppliedPlannedKeyRef = useRef<string | null>(null);
  const lastAppliedActualKeyRef = useRef<string | null>(null);

  function normalizeDay(d?: Date | null) {
    if (!d) return null;
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  function isWithin(d: Date | null, min?: Date | null, max?: Date | null) {
    if (!d) return false;
    const t = +normalizeDay(d)!;
    if (min && t < +normalizeDay(min)!) return false;
    if (max && t > +normalizeDay(max)!) return false;
    return true;
  }

  /**
   * Compute the allowed window + a stable key for the current selection.
   * key is used to run initialization "once per selection".
   */
  function getAllowedWindow(
    mode: "sprint" | "release" | "none",
    selectedSprintId: string,
    selectedReleaseId: string,
    sprints: { id: string; start: Date; end: Date }[],
    releases: { id: string; start: Date; end: Date }[]
  ): { min: Date | null; max: Date | null; key: string | null } {
    if (mode === "sprint" && selectedSprintId) {
      const s = sprints.find((x) => x.id === selectedSprintId);
      if (s)
        return {
          min: normalizeDay(s.start),
          max: normalizeDay(s.end),
          key: `sprint:${s.id}`,
        };
    } else if (mode === "release" && selectedReleaseId) {
      const r = releases.find((x) => x.id === selectedReleaseId);
      if (r)
        return {
          min: normalizeDay(r.start),
          max: normalizeDay(r.end),
          key: `release:${r.id}`,
        };
    } else {
      // none -> from today onwards
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return { min: today, max: null, key: "none" };
    }
    return { min: null, max: null, key: null };
  }

  // do NOT auto fill actual period; only clear when selection/window changes and becomes invalid
  useEffect(() => {
    const { min, max, key } = getAllowedWindow(
      periodMode,
      selectedSprintId,
      selectedReleaseId,
      sprints,
      releases
    );

    // If we don't have a usable window, just reset the "last applied" key and do nothing
    if (!key || !min || (!max && periodMode !== "none")) {
      lastAppliedActualKeyRef.current = null;
      return;
    }

    // Only react when the controlling "window key" changes (sprint/release/mode changed)
    if (lastAppliedActualKeyRef.current !== key) {
      lastAppliedActualKeyRef.current = key;

      // If current actualPeriod falls outside the NEW allowed window -> clear it
      const startOk = isWithin(actualPeriod.start, min, max ?? null);
      const endOk = isWithin(actualPeriod.end, min, max ?? null);
      if (!startOk || !endOk) {
        setActualRangeFromDates(null, null); // 🧹 clear; user will pick manually
      }
    }
    // IMPORTANT: do not auto-set anything here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodMode, selectedSprintId, selectedReleaseId, sprints, releases]);

  const onPickRelease = (
    releaseId: string,
    fieldContext?: { sKey: string; key: string }
  ) => {
    setSelectedReleaseId(releaseId);

    const rel = releases.find((r) => r.id === releaseId);
    if (!rel || !fieldContext) return;

    // find the field definition for live validation
    const field = sections
      .flatMap((s) => s.customFields)
      .find((cf) => toCamel(cf.customFieldName || "") === fieldContext.key);

    // pass field for live validation
    handleChange(fieldContext.sKey, fieldContext.key, rel.name, field);

    // reset sprint if it does not belong to selected release
    const spr = sprints.find((s) => s.id === selectedSprintId);
    if (!spr || spr.releaseId !== releaseId) {
      setSelectedSprintId("");
    }
  };

  // const onPickSprint = (
  //   sprintId: string,
  //   fieldContext?: { sKey: string; key: string }
  // ) => {
  //   setSelectedSprintId(sprintId);
  //   const spr = sprints.find((s) => s.id === sprintId);
  //   if (spr) {
  //     // auto-select its release too
  //     if (spr.releaseId !== selectedReleaseId)
  //       setSelectedReleaseId(spr.releaseId);
  //     if (fieldContext)
  //       handleChange(fieldContext.sKey, fieldContext.key, spr.name);
  //   }
  // };.

  const onPickSprint = (
    sprintId: string,
    fieldContext?: { sKey: string; key: string }
  ) => {
    setSelectedSprintId(sprintId);

    const spr = sprints.find((s) => s.id === sprintId);
    if (!spr || !fieldContext) return;

    // auto-select its release
    if (spr.releaseId !== selectedReleaseId) {
      setSelectedReleaseId(spr.releaseId);
    }

    // find the field definition (needed for live validation)
    const field = sections
      .flatMap((s) => s.customFields)
      .find((cf) => toCamel(cf.customFieldName || "") === fieldContext.key);

    // call handleChange WITH field
    handleChange(fieldContext.sKey, fieldContext.key, spr.name, field);
  };

  // init session stuff
  useEffect(() => {
    // 1) projectId
    if (projectId?.trim()) setEffectiveProjectId(projectId);
    else {
      try {
        setEffectiveProjectId(sessionStorage.getItem("projectId") || "");
      } catch {}
    }

    // 2) employee + role
    try {
      // setEmployeeId(sessionStorage.getItem("employeeId") || "");
      setSystemRoleName(sessionStorage.getItem("systemRole") || "User");
    } catch {}

    // 3) templateId + templateName + templateSettings
    try {
      const tId = sessionStorage.getItem("templateId") || "";
      const tName = sessionStorage.getItem("templateName") || "";

      if (!tId) {
        showToast(
          "error",
          "Template not selected. Please choose an Issue Type first."
        );
        router.back();
        return;
      }

      setTemplateId(tId);

      // If we already have templateName cached, set it now
      setTemplateName(tName || "");

      // Always try to fetch template (name + settings) for fresh state
      templateService
        .getById(tId)
        .then((tpl: any) => {
          const resolvedName = tpl?.templateName || "Selected Type";
          setTemplateName(resolvedName);
          // Add this: wire templateSettings for show/hide & max per day
          setTemplateSettings(tpl?.templateSettings || null);

          // Keep session cache up to date
          try {
            sessionStorage.setItem("templateName", resolvedName);
          } catch {}
        })
        .catch((e) => {
          setTemplateName(tName || "Selected Type");
          //On error, clear settings so we don’t use stale settings
          setTemplateSettings(null);
          const err = e as ApiError;
          showToast("error", formatErrorForToast(err, "Update failed"));
        });
    } catch {
      setTemplateId("");
      setTemplateName("Selected Type");
      // Also clear settings here
      setTemplateSettings(null);
    }
  }, [projectId, router]);

  // load sections
  useEffect(() => {
    if (!templateId) return;
    let ignore = false;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const data = await taskService.getSectionsWithCustomFields(templateId);

        // init defaults
        const next: SectionState = {};
        data.forEach((sec) => {
          const sKey = sectionKeyFromName(sec.sectionName);
          next[sKey] = next[sKey] || {};
          sec.customFields
            .filter((f) => f.active !== false)
            .forEach((f) => {
              const key = toCamel(f.customFieldName || "");
              const cfg = f.config || {};
              const def = cfg.defaultValue ?? "";
              const lc = (f.customFieldName || "").toLowerCase();

              if (lc === "issue name") {
                setTaskName((prev) => (prev ? prev : def));
                return;
              }
              if (lc === "status") return; // hidden default

              next[sKey][key] = def;
            });
        });

        if (!ignore) {
          setSections(data);
          setValues(next);
        }
      } catch (e: any) {
        if (!ignore) {
          setErr(e?.message || "Failed to load template sections");
          // showToast("error", e?.message || "Failed to load template sections");
          const err = e as ApiError;
          showToast("error", formatErrorForToast(err, "Update failed"));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [templateId, templateReloadKey]);

  // load child templates
  useEffect(() => {
    if (!templateId) return;
    let ignore = false;
    (async () => {
      try {
        const res = await taskService.getChildTemplates(templateId);
        if (!ignore) setChildTemplates(res?.children || []);
      } catch (e) {
        if (!ignore) setChildTemplates([]);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [templateId]);

  // compute convenience values
  // const issueDetailsSec = useMemo(
  //   () =>
  //     sections.find(
  //       (s) => sectionKeyFromName(s.sectionName) === "issueDetails"
  //     ),
  //   [sections]
  // );
  const issueDetailsSec = useMemo<TemplateSection | null>(
    () =>
      sections.find(
        (s) => sectionKeyFromName(s.sectionName) === "issueDetails"
      ) ?? null,
    [sections]
  );
  const otherSections = useMemo(
    () =>
      sections.filter(
        (s) => sectionKeyFromName(s.sectionName) !== "issueDetails"
      ),
    [sections]
  );
  const commentFieldPath = useMemo(() => {
    for (const sec of sections) {
      for (const f of sec.customFields) {
        const n = (f.customFieldName || "").toLowerCase();
        if (n === "comments" || n === "comment") {
          const sKey = sectionKeyFromName(sec.sectionName);
          const key = toCamel(f.customFieldName || "");
          return { sKey, key };
        }
      }
    }
    return null;
  }, [sections]);

  const issueNameField = useMemo(() => {
    return sections
      .flatMap((s) => s.customFields)
      .find((f) => (f.customFieldName || "").toLowerCase() === "issue name");
  }, [sections]);

  const showEstimatedHours = templateSettings?.estimatedHours === true; // show only if explicit true
  const showActualHours = templateSettings?.spentTime === true; // show only if explicit true
  const maxPerDayHHMM = templateSettings?.maximumTime || null;
  const maxPerDayMinutes = maxPerDayHHMM ? hhmmToMinutes(maxPerDayHHMM) : null;

  // handlers
  // const handleChange = (sKey: string, fieldKey: string, val: any) =>
  //   setValues((prev) => ({
  //     ...prev,
  //     [sKey]: { ...(prev[sKey] || {}), [fieldKey]: val },
  //   }));

  const handleChange = (
    sKey: string,
    fieldKey: string,
    value: any,
    field?: any
  ) => {
    const path = getFieldPath(sKey, fieldKey);

    // Update value
    setValues((prev) => ({
      ...prev,
      [sKey]: { ...(prev[sKey] || {}), [fieldKey]: value },
    }));

    // Mark as touched
    setFieldTouched((prev) => ({ ...prev, [path]: true }));

    // Validate live
    if (field) {
      const error = validateSingleField(field, value, {
        releases,
        sprints,
        employeeIds: new Set(assignableEmployees.map((e) => String(e.id))),
      });

      setFieldErrors((prev) => ({
        ...prev,
        [path]: error || "",
      }));
    }
  };

  const toggleChildTemplate = (t: ChildTemplate) =>
    setSelectedChildTemplates((prev) =>
      prev.find((x) => x.templateId === t.templateId)
        ? prev.filter((x) => x.templateId !== t.templateId)
        : [...prev, t]
    );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (!f) return setAttachment(null);

    // Type check using allowed list — same as multi
    const ext = fileExt(f);
    if (attachmentCfg.allowed.length && !attachmentCfg.allowed.includes(ext)) {
      showToast(
        "error",
        `Blocked: ${f.name}. Allowed: ${attachmentCfg.allowed
          .map((x) => x.toUpperCase())
          .join(", ")}`
      );
      e.currentTarget.value = "";
      return;
    }

    // Per-file size (inclusive)
    if (attachmentCfg.enabled && attachmentCfg.maxSizePerAttachmentMB != null) {
      const maxBytes = mbToBytes(attachmentCfg.maxSizePerAttachmentMB);
      console.debug("[attach] single-file per-file check", {
        name: f.name,
        fileBytes: f.size,
        maxBytes,
      });
      if (f.size > maxBytes) {
        showToast(
          "error",
          `Blocked: ${f.name}. Max ${attachmentCfg.maxSizePerAttachmentMB} MB`
        );
        e.currentTarget.value = "";
        return;
      }
    }

    setAttachment(f);
  };

  const goToProjectIssues = () => {
    try {
      sessionStorage.setItem("nextActiveTab", "Issues");
    } catch {}
    if (effectiveProjectId?.trim()) {
      router.push(`/projects/${effectiveProjectId}`);
    } else {
      // Fallback if projectId is missing
      router.push("/projects/my-projects");
    }
  };
  function isRichTextEmpty(html: string) {
    if (!html) return true;

    const cleaned = html
      .replace(/<p><br><\/p>/g, "")
      .replace(/<p>&nbsp;<\/p>/g, "")
      .replace(/<br>/g, "")
      .replace(/&nbsp;/g, "")
      .replace(/\s+/g, "")
      .trim();

    return cleaned === "" || cleaned === "<p></p>";
  }

  const validate = (): boolean => {
    if (!effectiveProjectId?.trim()) {
      showToast("error", "Project is not selected");
      return false;
    }

    // Issue name (top)
    if (!taskName?.trim()) {
      showToast("error", "Issue Name is required");
      return false;
    }

    // Validate Issue Name constraints from template config (if any)
    const issueNameField = sections
      .flatMap((s) => s.customFields)
      .find((f) => (f.customFieldName || "").toLowerCase() === "issue name");
    if (issueNameField?.config) {
      const { minLength, maxLength, required } = issueNameField.config;
      if (required && !taskName.trim()) {
        showToast("error", "Issue Name is required");
        return false;
      }
      if (typeof minLength === "number" && taskName.length < minLength) {
        showToast(
          "error",
          `Issue Name must be at least ${minLength} characters`
        );
        return false;
      }
      if (typeof maxLength === "number" && taskName.length > maxLength) {
        showToast(
          "error",
          `Issue Name must be at most ${maxLength} characters`
        );
        return false;
      }
    }

    // Build a quick lookup for options & types
    const employeeIds = new Set(assignableEmployees.map((e) => String(e.id)));

    // Validate dynamic fields
    for (const sec of sections) {
      const sKey = sectionKeyFromName(sec.sectionName);
      for (const f of sec.customFields) {
        if (f.active === false) continue;
        const name = f.customFieldName || "";
        const lc = name.toLowerCase();
        if (lc === "issue name" || lc === "status") continue;

        const cfg = f.config || {};
        const key = toCamel(name);
        const v = values[sKey]?.[key];

        // Required
        const isMissing =
          v === undefined ||
          v === null ||
          (typeof v === "string" && !String(v).trim()) ||
          (typeof v === "object" &&
            v !== null &&
            (v.start === null || v.end === null)); // for PERIOD object

        if (cfg.required && isMissing) {
          showToast("error", `${name} is required`);
          return false;
        }

        // Type-specific checks
        switch (f.customFieldType) {
          case "SINGLE_LINE_TEXT":
            break;
          case "MULTI_LINE_TEXT": {
            const str = (v ?? "") as string;
            const min = cfg.minLength;
            const max = cfg.maxLength;

            // Special: DESCRIPTION (rich text)
            if (lc === "description") {
              // 1) required using your existing rich-text-empty check
              if (cfg.required && isRichTextEmpty(str)) {
                showToast("error", `${name} is required`);
                return false;
              }

              // 2) min/max based on visible text (strip tags/entities)
              const plain = extractTextFromHtml(str);
              if (typeof min === "number" && plain.length < min) {
                showToast(
                  "error",
                  `${name} must be at least ${min} characters`
                );
                return false;
              }
              if (typeof max === "number" && plain.length > max) {
                showToast("error", `${name} must be at most ${max} characters`);
                return false;
              }
              break;
            }

            // Normal multi-line text (non-rich)
            if (typeof min === "number" && str.length < min) {
              showToast("error", `${name} must be at least ${min} characters`);
              return false;
            }
            if (typeof max === "number" && str.length > max) {
              showToast("error", `${name} must be at most ${max} characters`);
              return false;
            }
            break;
          }

          case "SINGLE_SELECT": {
            const options = Array.isArray(cfg.options) ? cfg.options : [];
            if (v && !options.includes(v)) {
              showToast("error", `${name} is invalid`);
              return false;
            }
            break;
          }

          case "LOOKUP": {
            const source = String(cfg.lookupSource || "").toUpperCase();

            // -------- EMPLOYEE (unchanged) --------
            if (source === "EMPLOYEE" && cfg.allowMultiple === false) {
              if (v && !employeeIds.has(String(v))) {
                showToast(
                  "error",
                  `${name} is invalid (not in assignable list)`
                );
                return false;
              }
            }

            // -------- RELEASE (FIXED: validate by NAME) --------
            if (source === "RELEASE") {
              const releaseNames = new Set(
                releases.map((r) => r.name.toLowerCase())
              );

              if (cfg.required && !v) {
                showToast("error", `${name} is required`);
                return false;
              }

              if (v && !releaseNames.has(String(v).toLowerCase())) {
                showToast("error", `${name} is invalid (not a valid release)`);
                return false;
              }
            }

            // -------- SPRINT (FIXED: validate by NAME) --------
            if (source === "SPRINT") {
              const sprintNames = new Set(
                sprints.map((s) => s.name.toLowerCase())
              );

              if (cfg.required && !v) {
                showToast("error", `${name} is required`);
                return false;
              }

              if (v && !sprintNames.has(String(v).toLowerCase())) {
                showToast("error", `${name} is invalid (not a valid sprint)`);
                return false;
              }
            }

            break;
          }

          case "INTEGER": {
            if (v !== "" && v !== undefined && v !== null) {
              if (Number.isNaN(Number(v))) {
                showToast("error", `${name} must be a number`);
                return false;
              }
              const num = Number(v);
              if (typeof cfg.min === "number" && num < cfg.min) {
                showToast("error", `${name} cannot be less than ${cfg.min}`);
                return false;
              }
              if (typeof cfg.max === "number" && num > cfg.max) {
                showToast("error", `${name} cannot be greater than ${cfg.max}`);
                return false;
              }
            }
            break;
          }

          case "HOURS": {
            const isEstimated = lc.includes("estimated");
            const isActualHours = lc.includes("actual");

            // Skip hidden by settings
            if (isEstimated && !showEstimatedHours) break;
            if (isActualHours && !showActualHours) break;

            if (isEstimated && cfg.required) {
              const total =
                getDisplayHHMMTotal(hoursByDay) || (v as string) || "00:00";
              if (total === "00:00") {
                showToast("error", `${name} must be greater than 00:00`);
                return false;
              }
            }

            // Optional extra guard: verify no day exceeds max (modal already caps)
            if (isEstimated && maxPerDayMinutes !== null) {
              const violations = Object.entries(hoursByDay).filter(
                ([, hhmm]) => hhmmToMinutes(hhmm) > maxPerDayMinutes
              );
              if (violations.length > 0) {
                showToast(
                  "error",
                  `${name} per-day entry cannot exceed ${maxPerDayHHMM}`
                );
                return false;
              }
            }
            break;
          }

          case "PERIOD": {
            // Allow empty unless required
            if (v && typeof v === "object" && v.start && v.end) {
              const start = new Date(v.start);
              const end = new Date(v.end);
              if (isNaN(+start) || isNaN(+end) || start > end) {
                showToast("error", `${name} has invalid dates`);
                return false;
              }
            } else if (cfg.required) {
              showToast("error", `${name} is required`);
              return false;
            }
            break;
          }

          default:
            break;
        }
      }
    }

    return true;
  };

  function validateSingleField(
    field: any,
    value: any,
    extras: {
      releases: any[];
      sprints: any[];
      employeeIds: Set<string>;
    }
  ): string | undefined {
    const name = field.customFieldName || "";
    const cfg = field.config || {};
    const lc = name.toLowerCase();

    const isEmpty =
      value === undefined ||
      value === null ||
      (typeof value === "string" && !value.trim()) ||
      (typeof value === "object" && value?.start === null);

    // REQUIRED
    if (cfg.required && isEmpty) {
      return `${name} is required`;
    }

    // DESCRIPTION / MULTI_LINE_TEXT length validation
    if (field.customFieldType === "MULTI_LINE_TEXT") {
      const html = (value ?? "") as string;
      const plain = extractTextFromHtml(html);

      if (typeof cfg.minLength === "number" && plain.length < cfg.minLength) {
        return `${name} must be at least ${cfg.minLength} characters`;
      }

      if (typeof cfg.maxLength === "number" && plain.length > cfg.maxLength) {
        return `${name} must be at most ${cfg.maxLength} characters`;
      }
    }

    //  INTEGER validation (unchanged)
    if (field.customFieldType === "INTEGER" && value !== "") {
      if (Number.isNaN(Number(value))) return `${name} must be a number`;
      if (cfg.min != null && value < cfg.min)
        return `${name} cannot be less than ${cfg.min}`;
      if (cfg.max != null && value > cfg.max)
        return `${name} cannot be greater than ${cfg.max}`;
    }

    return undefined;
  }

  const attachmentHelperText = attachmentCfg.enabled ? (
    <>
      Allowed: {attachmentCfg.allowed.map((x) => x.toUpperCase()).join(", ")}
      {attachmentCfg.maxSizePerAttachmentMB != null && (
        <> · Max {attachmentCfg.maxSizePerAttachmentMB} MB/file</>
      )}
      {attachmentCfg.maxPerIssue != null && (
        <> · Up to {attachmentCfg.maxPerIssue} file(s)</>
      )}
      {attachmentCfg.totalPerProjectMB != null && (
        <>
          {" "}
          · Total up to {attachmentCfg.totalPerProjectMB} MB/issue (you’ve
          selected {currentTotalMB} MB)
        </>
      )}
    </>
  ) : attachmentCfg.allowed.length ? (
    <>Allowed: {attachmentCfg.allowed.map((x) => x.toUpperCase()).join(", ")}</>
  ) : null;

  function setPeriodBackToValues(
    sKey: string,
    fieldKey: string,
    range: DateRange
  ) {
    // Persist to values object as something like { start: ISO, end: ISO } or as display text.
    // If your backend expects a pair of ISO strings, do this:
    const payload =
      range.start && range.end
        ? { start: range.start.toISOString(), end: range.end.toISOString() }
        : null;

    handleChange(sKey, fieldKey, payload);
  }

  function getDisplayHHMMTotal(map: Record<string, string>) {
    const total = Object.values(map).reduce(
      (acc, v) => acc + hhmmToMinutes(v),
      0
    );
    return minutesToHHMM(total);
  }

  // Build sections payload for a template: include all active fields (except Issue Name/Status)
  // For each field, set defaultValue if defined, else null.
  const buildSectionsPayloadForTemplate = async (tplId: string) => {
    const payload: Record<string, Record<string, any>> = {};
    try {
      const data = await taskService.getSectionsWithCustomFields(tplId);
      data.forEach((sec: TemplateSection) => {
        const sKey = sectionKeyFromName(sec.sectionName);
        const fields: Record<string, any> = {};

        sec.customFields
          .filter((f) => f.active !== false)
          .forEach((f) => {
            const fieldName = f.customFieldName || "";
            const lc = fieldName.toLowerCase();
            if (lc === "issue name" || lc === "status") return; // skip

            const key = toCamel(fieldName);
            const def = f?.config?.defaultValue;

            // Use default if present; otherwise null (explicitly include the key)
            fields[key] = def !== undefined && def !== null ? def : null;

            // If you want to treat empty string default as null too, use:
            // fields[key] = (def !== undefined && def !== null && String(def).trim() !== '') ? def : null;
          });

        if (Object.keys(fields).length) {
          payload[sKey] = fields;
        }
      });
    } catch (e) {
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
    }
    return payload;
  };

  const SESSION_PARENT_KEY = "parentTaskId";

  const createNow = async () => {
    // Build sections payload from current form (unchanged logic but kept tight)
    const sectionsPayload: Record<string, Record<string, any>> = {};
    for (const sec of sections) {
      const sKey = sectionKeyFromName(sec.sectionName);
      const filtered: Record<string, any> = {};
      for (const f of sec.customFields) {
        if (f.active === false) continue;
        const lc = (f.customFieldName || "").toLowerCase();
        if (lc === "issue name" || lc === "status") continue;
        const key = toCamel(f.customFieldName || "");
        const v = values[sKey]?.[key];
        if (v !== "" && v !== undefined && v !== null) filtered[key] = v;
      }
      if (Object.keys(filtered).length) sectionsPayload[sKey] = filtered;
    }

    // Mirror comment if mapped
    if (commentFieldPath && comment.trim()) {
      const { sKey, key } = commentFieldPath;
      sectionsPayload[sKey] = {
        ...(sectionsPayload[sKey] || {}),
        [key]: comment.trim(),
      };
    }

    // Prepare planning/actual dates (split)
    const planningStartDate = plannedPeriod.start
      ? plannedPeriod.start.toISOString()
      : null;
    const planningEndDate = plannedPeriod.end
      ? plannedPeriod.end.toISOString()
      : null;
    const actualStartDate = actualPeriod.start
      ? actualPeriod.start.toISOString()
      : null;
    const actualEndDate = actualPeriod.end
      ? actualPeriod.end.toISOString()
      : null;

    // Estimated total (HH:MM). If modal used, we have it in values (estimated field) already,
    // but to be safe, recompute from hoursByDay if present.
    const computedTotal = getDisplayHHMMTotal(hoursByDay);
    // Optionally stash a breakdown into sections (adjust path as you prefer)
    const estimatedBreakdownPath = (() => {
      // Try to find an "Estimated Hours" field and put breakdown next to it
      for (const sec of sections) {
        const sKey = sectionKeyFromName(sec.sectionName);
        for (const f of sec.customFields) {
          const lc = (f.customFieldName || "").toLowerCase();
          if (f.customFieldType === "HOURS" && lc.includes("estimated")) {
            return { sKey, key: toCamel(f.customFieldName || "") };
          }
        }
      }
      return null;
    })();

    if (estimatedBreakdownPath) {
      const { sKey } = estimatedBreakdownPath;
      sectionsPayload[sKey] = {
        ...(sectionsPayload[sKey] || {}),
        // Store map (ISO -> "HH:MM") under a consistent key:
        estimatedHoursBreakdown: hoursByDay, // <-- backend can read this if needed
      };
    }

    // For metricsData.totalEstimatedHours, prefer computedTotal if not blank
    const totalEstimatedHHMM =
      computedTotal && computedTotal !== "00:00" ? computedTotal : "00:00";

    const basePayload: any = {
      projectId: effectiveProjectId,
      parentTaskId: null,
      taskTypeId: templateId,
      taskName,
      taskStatus: "New",
      sections: sectionsPayload,
      // optional original fields retained for compatibility
      planningPeriod:
        planningStartDate && planningEndDate
          ? {
              start: planningStartDate,
              end: planningEndDate,
            }
          : null,
      actualPeriod:
        actualStartDate && actualEndDate
          ? {
              start: actualStartDate,
              end: actualEndDate,
            }
          : null,

      // NEW explicit splits
      planningStartDate,
      planningEndDate,
      actualStartDate,
      actualEndDate,

      metricsData: {
        totalEstimatedHours: totalEstimatedHHMM,
        totalSpentHours: "00:00",
        progressPercent: 0,
        hasChildren: selectedChildTemplates.length > 0,
      },
      createdBy: employeeId,
    };

    const sessionParentShortId = (
      sessionStorage.getItem(SESSION_PARENT_KEY) || ""
    ).trim();

    try {
      /** ---------------- SUB-ISSUE MODE ---------------- */
      if (sessionParentShortId) {
        const childPayload = {
          ...basePayload,
          parentTaskId: sessionParentShortId,
        };

        // CHANGE: Attach files to the sub-issue being created here
        const createdChild = await taskService.createTaskMultipart(
          childPayload,
          newAttachments // <-- attach files to the sub-issue
        );
        const createdChildShortId: string | undefined = createdChild?.taskId;

        // GRAND-CHILDREN IF PICKED
        if (selectedChildTemplates.length && createdChildShortId) {
          const grandChildrenSections = await Promise.all(
            selectedChildTemplates.map((ct) =>
              buildSectionsPayloadForTemplate(ct.templateId)
            )
          );

          for (let i = 0; i < selectedChildTemplates.length; i++) {
            const ct = selectedChildTemplates[i];
            const gcSections = grandChildrenSections[i];

            const grandChildPayload = {
              projectId: effectiveProjectId,
              parentTaskId: createdChildShortId,
              taskTypeId: ct.templateId,
              taskName: "",
              taskStatus: "New",
              sections: gcSections,
              planningPeriod: null,
              actualPeriod: null,
              planningStartDate: null,
              planningEndDate: null,
              actualStartDate: null,
              actualEndDate: null,
              metricsData: {
                totalEstimatedHours: "00:00",
                totalSpentHours: "00:00",
                progressPercent: 0,
                hasChildren: false,
              },
              createdBy: employeeId,
            };

            try {
              // CHANGE: Do NOT send attachments for grand-children
              await taskService.createTaskMultipart(grandChildPayload);
            } catch (err) {
              console.warn(
                "Grandchild create failed for",
                ct.templateName,
                err
              );
              const error = err as ApiError;
              showToast("error", formatErrorForToast(error, "Update failed"));
            }
          }
        }

        // comment on created sub-issue
        if (comment.trim() && createdChildShortId) {
          try {
            await taskService.createComment({
              taskId: createdChildShortId,
              employeeId,
              message: comment.trim(),
            });
          } catch (err) {
            console.error("Failed to add comment to sub-issue:", err);
            const error = err as ApiError;
            showToast("error", formatErrorForToast(error, "Update failed"));
          }
        }

        showToast(
          "success",
          "Sub-issue " + createdChildShortId + " created successfully"
        );
        sessionStorage.removeItem("parentTaskId");
        sessionStorage.setItem("nextActiveTab", "Issues");

        // CHANGE (optional but recommended): clear the local files now that they’re uploaded
        setNewAttachments([]);

        router.push(`/projects/${effectiveProjectId}`);
        return;
      }

      // Parent with attachments (keep as-is)
      const created = await taskService.createTaskMultipart(
        basePayload,
        newAttachments // <-- parent gets the files
      );
      const parentShortId = created?.taskId;

      if (selectedChildTemplates.length && parentShortId) {
        const childSectionsPayloads = await Promise.all(
          selectedChildTemplates.map((ct) =>
            buildSectionsPayloadForTemplate(ct.templateId)
          )
        );

        for (let i = 0; i < selectedChildTemplates.length; i++) {
          const ct = selectedChildTemplates[i];
          const childSections = childSectionsPayloads[i];

          const childPayload = {
            projectId: effectiveProjectId,
            parentTaskId: parentShortId,
            taskTypeId: ct.templateId,
            taskName: "",
            taskStatus: "New",
            sections: childSections,
            planningPeriod: null,
            actualPeriod: null,
            planningStartDate: null,
            planningEndDate: null,
            actualStartDate: null,
            actualEndDate: null,
            metricsData: {
              totalEstimatedHours: "00:00",
              totalSpentHours: "00:00",
              progressPercent: 0,
              hasChildren: false,
            },
            createdBy: employeeId,
          };

          try {
            // CHANGE: Do NOT pass attachments for children
            await taskService.createTaskMultipart(childPayload);
          } catch (err) {
            console.warn("Child create failed for", ct.templateName, err);
            const error = err as ApiError;
            showToast("error", formatErrorForToast(error, "Update failed"));
          }
        }
      }

      // ... your comment creation, success toast and redirect
      // You already clear files here:
      setNewAttachments([]);

      if (comment.trim() && parentShortId) {
        try {
          await taskService.createComment({
            taskId: parentShortId,
            employeeId,
            message: comment.trim(),
          });
        } catch (err) {
          console.error("Failed to add comment:", err);
          const error = err as ApiError;
          showToast("error", formatErrorForToast(error, "Update failed"));
        }
      }

      showToast("success", "Issue #" + parentShortId + " created successfully");
      setNewAttachments([]);
      sessionStorage.setItem("nextActiveTab", "Issues");
      router.push(`/projects/${effectiveProjectId}`);
    } catch (e: any) {
      // const msg =
      //   e?.response?.data?.message ||
      //   e?.response?.statusText ||
      //   e?.message ||
      //   "Failed to create issue";
      console.error("CreateTask error:", e?.response || e);
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
      // showToast("error", msg);
    }
  };

  const onSubmit = async () => {
    if (Object.values(fieldErrors).some(Boolean)) {
      showToast("error", "Please fix validation errors");
      return;
    }

    if (!validate()) return;

    const willCreateSubIssues = selectedChildTemplates.length > 0;

    if (willCreateSubIssues) {
      const allowed = await hasDeleteIssuePermission();
      if (!allowed) {
        setCreateWarnOpen(true); // show confirm only on submit
        return;
      }
    }

    await createNow();
  };

  /**
   * OLD BEHAVIOR RESTORED
   * This was missing in your hook version.
   */
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-slate-500 text-sm">Loading template…</p>
      </div>
    );
  }

  if (err) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-red-500 text-sm">{err}</p>
      </div>
    );
  }
  const onTemplatePicked = ({
    templateId: pickedTemplateId,
    templateName: pickedTemplateName,
  }: {
    templateId: string;
    templateName: string;
  }) => {
    sessionStorage.setItem("templateId", pickedTemplateId);
    sessionStorage.setItem("templateName", pickedTemplateName);

    setTemplateId(pickedTemplateId);
    setTemplateName(pickedTemplateName);
    setTemplateReloadKey((x) => x + 1);

    setValues({});
    setSections([]);
    setChildTemplates([]);
    setSelectedChildTemplates([]);
    setAttachment(null);
    setComment("");
    setPlannedPeriod({ start: null, end: null });
    setActualPeriod({ start: null, end: null });
    setHoursByDay({});

    setShowTplPicker(false);

    showToast("success", "Task type changed into " + pickedTemplateName);
  };

  const renderCtx: CreateTaskRenderContext = {
    // REQUIRED session fields (YOU WERE MISSING THESE)
    effectiveProjectId,
    employeeId,
    systemRoleName,

    // releases / sprints
    releases,
    sprints,
    selectedReleaseId,
    selectedSprintId,
    onPickRelease,
    onPickSprint,
    periodMode,

    // periods
    plannedPeriod,
    actualPeriod,
    setPlannedPeriod,
    setActualPeriod,
    setPeriodBackToValues,

    // hours
    hoursModalOpen,
    setHoursModalOpen,
    hoursByDay,
    setHoursByDay,
    showEstimatedHours,
    showActualHours,
    maxPerDayHHMM: maxPerDayHHMM ?? undefined,
    getDisplayHHMMTotal,

    // validation
    fieldErrors,
    fieldTouched,
    values,
    validateSingleField,
    setDescTouched,
    descTouched,
    setFieldErrors,

    // employee lookup
    assignableEmployees,
    assignableEmployeesLoading,

    // handlers
    handleChange,
    getFieldPath,

    // attachments
    newAttachments,
    setAttachmentsOpen,
    handleRemoveLocalFile,
  };

  /**
   *  PASS EVERYTHING TO THE VIEW
   */
  return (
    <CreateTaskComponent
      loading={loading}
      creatingNow={creatingNow}
      templateId={templateId}
      templateName={templateName}
      effectiveProjectId={effectiveProjectId}
      showTplPicker={showTplPicker}
      onOpenTemplatePicker={() => setShowTplPicker(true)}
      onCloseTemplatePicker={() => setShowTplPicker(false)}
      onTemplatePicked={onTemplatePicked}
      taskName={taskName}
      issueNameError={issueNameError}
      issueNameTouched={issueNameTouched}
      onTaskNameChange={setTaskName}
      onTaskNameBlur={() => setIssueNameTouched(true)}
      issueNameField={issueNameField}
      setIssueNameError={setIssueNameError}
      issueDetailsSec={issueDetailsSec}
      otherSections={otherSections}
      childTemplates={childTemplates}
      selectedChildTemplates={selectedChildTemplates}
      onToggleChildTemplate={toggleChildTemplate}
      comment={comment}
      onCommentChange={setComment}
      attachmentsOpen={attachmentsOpen}
      newAttachments={newAttachments}
      onOpenAttachments={() => setAttachmentsOpen(true)}
      onCloseAttachments={() => setAttachmentsOpen(false)}
      onAddFiles={handleAddLocalFiles}
      onRemoveFile={handleRemoveLocalFile}
      acceptAttr={acceptAttr}
      attachmentHelperText={attachmentHelperText}
      createWarnOpen={createWarnOpen}
      onConfirmCreateAnyway={createNow}
      onCancelCreateAnyway={() => setCreateWarnOpen(false)}
      cancelConfirmOpen={cancelConfirmOpen}
      onConfirmCancel={goToProjectIssues}
      onCancelCancel={() => setCancelConfirmOpen(false)}
      onCancelClick={() => setCancelConfirmOpen(true)}
      onSubmit={onSubmit}
      renderCtx={renderCtx}
    />
  );
}
