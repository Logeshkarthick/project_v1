import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { AttachmentLimitCfg, TemplateSection } from "../types/taskType";
import { toCamel } from "../utils/formUtils";
import { ApiError, formatErrorForToast } from "../services/ApiError";
import { showToast } from "@/shared/Toast/toast";
import axios from "axios";
import { taskService } from "../services/taskService";
import { decryptData } from "@/utils/Crypto/crypto";
import { configService } from "@/features/settings/generalConfig/service/generalConfigService";
import { useTaskBreadcrumb } from "../hooks/useTaskBreadcrumb";
import {
  computeLogTimeWindow,
  computeParentDropdownOptions,
  getSprintOrReleaseFromSections,
  getTemplateName,
  ISSUE_NAME_FIELDS,
  normalize,
  numberOrNull,
  parseAllowedTypes,
  parseContentDispositionFilename,
  pickStatusOption,
  resolveSectionKeyFromRecord,
  validateCustomFieldValue,
} from "../utils/TaskDetailsPageUtil";
import { employeeService } from "@/features/employees/services/employeeService";
import { templateService } from "@/features/templates/services/templateService";
import { LogTimeEntry } from "../utils/LogTimeModal";
import TaskDetailsPageComponent from "../components/TaskDetailsPageComponent";

export default function TaskDetailsPageContainer() {
  const params = useParams<{ id: string; taskId: string }>();
  const router = useRouter();

  const [existingLogEntries, setExistingLogEntries] = useState<LogTimeEntry[]>(
    []
  ); // ADD THIS

  // ─────────────────────────────────────────────────────────────────
  // NEW: Sprint/Release date bounds for LogTimeModal
  // ─────────────────────────────────────────────────────────────────

  const [sprintData, setSprintData] = useState<{
    type: "sprint" | "release";
    name: string;
    startDate: string;
    endDate: string;
    sprintId?: string;
    releaseName?: string;
  } | null>(null);

  const [logTimeDateBounds, setLogTimeDateBounds] = useState<{
    minDate: string;
    maxDate: string;
  } | null>(null);

  /** Safe projectId (fix undefined in routes) */
  const getSafeProjectId = () => {
    try {
      const fromParams = params?.id;
      return fromParams;
    } catch {
      return "";
    }
  };

  const projectId: string = ((): string => {
    const fromRoute = typeof params?.id === "string" ? params.id : "";
    if (fromRoute) return fromRoute;
    try {
      return sessionStorage.getItem("projectId") ?? "";
    } catch {
      return "";
    }
  })();
  const taskId = params.taskId;

  const [task, setTask] = useState<any | null>(null);
  const [templateName, setTemplateName] = useState<string>("");

  const [sectionsCfg, setSectionsCfg] = useState<TemplateSection[]>([]);
  const [children, setChildren] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [tab, setTab] = useState<"comments" | "activity">("comments");

  const [loadingTask, setLoadingTask] = useState(true);
  const [loadingSections, setLoadingSections] = useState(false);
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [loadingComments, setLoadingComments] = useState(true);
  const [loadingActivity, setLoadingActivity] = useState(true);

  // ---- Edit Mode + Drafts ----
  const [editMode, setEditMode] = useState(false);
  const [headerDraft, setHeaderDraft] = useState<string>("");
  const [headerErr, setHeaderErr] = useState<string | undefined>(undefined);
  const [draftSections, setDraftSections] = useState<Record<string, any>>({});
  const draftSectionsRef = React.useRef<Record<string, any>>({});
  useEffect(() => {
    draftSectionsRef.current = draftSections;
  }, [draftSections]);
  const lastPeriodHashRef = React.useRef<Record<string, string>>({});
  const [localStatus, setLocalStatus] = useState<string>("New");
  const [localProgress, setLocalProgress] = useState<number>(0);

  const [hierarchyOpen, setHierarchyOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  // attachments
  const [preselectExistingId, setPreselectExistingId] = useState<
    string | undefined
  >(undefined);
  const [attachmentsKeepIds, setAttachmentsKeepIds] = useState<string[]>([]);

  // open modal with a specific file preselected (inline tile click)
  function openAttachmentViewer(fid?: string) {
    setPreselectExistingId(fid);
    setAttachmentsOpen(true);
  }
  // INSERT: modal open state
  const [logTimeOpen, setLogTimeOpen] = useState(false);

  // CHANGE: add this state along with other confirm states
  const [confirmWarnBlockingChild, setConfirmWarnBlockingChild] =
    useState(false);
  // Confirm: "also set progress to 100%"
  const [confirmSetProgress100, setConfirmSetProgress100] = useState(false);
  // Confirm dialog state for status changes
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmCfg, setConfirmCfg] = useState<{
    title: string;
    message: React.ReactNode;
    nextStatus: string;
  } | null>(null);

  const [perms, setPerms] = useState<{ edit: boolean; delete: boolean }>({
    edit: false,
    delete: false,
  });

  const [templateSettings, setTemplateSettings] = useState<{
    maximumTime?: string;
    spentTime?: boolean;
    estimatedHours?: boolean;
  } | null>(null);
  // Cache of fileId -> { fileName?, contentType? }
  // const [attachmentMetaMap, setAttachmentMetaMap] = useState<
  //   Record<string, { fileName?: string; contentType?: string }>
  // >({});
  const [attachmentMetaMap, setAttachmentMetaMap] = useState<
    Record<
      string,
      { fileName?: string; contentType?: string; byteSize?: number }
    >
  >({});

  const [attachmentCfg, setAttachmentCfg] = useState<AttachmentLimitCfg>({
    enabled: false,
    allowed: [],
    maxPerIssue: null,
    maxSizePerAttachmentMB: null,
    totalPerProjectMB: null,
  });

  // Build an accept string for <input accept> just like Create Task
  const acceptAttr =
    attachmentCfg.allowed.length > 0
      ? attachmentCfg.allowed.map((x) => `.${x}`).join(",")
      : undefined;
  // Current total MB for existing attachments (decimal MB, 1 MB = 1,000,000 bytes)
  const currentTotalMBForExisting = React.useMemo(() => {
    let bytes = 0;
    // Use the ids you show now (server list in view)
    const ids = Array.isArray(task?.attachmentFileIds)
      ? task.attachmentFileIds
      : [];
    for (let i = 0; i < ids.length; i = i + 1) {
      const fid = ids[i];
      const sz = attachmentMetaMap[fid]?.byteSize;
      if (typeof sz === "number") bytes = bytes + sz;
    }
    const mb = bytes / 1000000; // decimal MB
    return Number(mb.toFixed(1));
  }, [task?.attachmentFileIds, attachmentMetaMap]);
  const manageAttachHelperText = attachmentCfg.enabled ? (
    <>
      Allowed: {attachmentCfg.allowed.map((x) => x.toUpperCase()).join(", ")}
      {attachmentCfg.maxSizePerAttachmentMB != null && (
        <> · Max {attachmentCfg.maxSizePerAttachmentMB} MB/file</>
      )}
      {attachmentCfg.maxPerIssue != null && (
        <> · Up to {attachmentCfg.maxPerIssue} file(s)</>
      )}
      {attachmentCfg.totalPerProjectMB != null && (
        <> · Total up to {attachmentCfg.totalPerProjectMB} MB/issue</>
      )}
    </>
  ) : attachmentCfg.allowed.length ? (
    <>Allowed: {attachmentCfg.allowed.map((x) => x.toUpperCase()).join(", ")}</>
  ) : null;
  // Sub-issue final statuses (your rule)
  // CHANGE: include "completed" everywhere it's considered final
  const FINAL_CHILD_STATUSES = new Set([
    "closed",
    "carried and closed",
    "on hold",
    "deferred",
    "completed", // added
  ]);

  const closingTargets = new Set([
    "closed",
    "carried and closed",
    "deferred",
    "completed", // added (can trigger close confirmation)
  ]);

  const allowedChildStatusesWhenClosingParent = new Set([
    "closed",
    "carried and closed",
    "on hold",
    "deferred",
    "completed", //  added (children allowed when closing parent)
  ]);

  // True if ALL sub-issues are final
  const allChildrenFinal = useMemo(() => {
    if (!children.length) return false;
    return children.every((c) =>
      FINAL_CHILD_STATUSES.has(
        String(c.taskStatus || "")
          .trim()
          .toLowerCase()
      )
    );
  }, [children]);

  // Parent status display (derived):
  // - If no children: null (we'll use localStatus in the select)
  // - If any child not final: "In Progress"
  // - If all final: "Closed"  (adjust to your preferred label if needed)
  // CHANGE: derive parent label. If all children final, show "Completed" if any child completed, else "Closed".
  const rollupStatus = useMemo(() => {
    if (!children.length) return null;
    if (!allChildrenFinal) return "In Progress";
    const anyCompleted = children.some(
      (c) =>
        String(c.taskStatus || "")
          .trim()
          .toLowerCase() === "completed"
    );
    return anyCompleted ? "Completed" : "Closed";
  }, [children, allChildrenFinal]);
  // What we want to display before snapping to a real option
  const rawDisplayStatus = useMemo(() => {
    if (children.length > 0) {
      return rollupStatus ?? "New"; // parent shows roll-up
    }
    return localStatus; // leaf shows local editable
  }, [children.length, rollupStatus, localStatus]);

  function InteractiveProgress({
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

  function getStatusFieldPath(sectionsCfg: TemplateSection[] | undefined) {
    if (!sectionsCfg) return null;
    for (const sec of sectionsCfg) {
      const field = (sec.customFields || []).find(
        (f: any) => (f.customFieldName || "").trim().toLowerCase() === "status"
      );
      if (field) {
        return {
          sectionName: sec.sectionName,
          fieldLabel: field.customFieldName,
          sKey: toCamel(sec.sectionName),
          fKey: toCamel(field.customFieldName),
        };
      }
    }
    return null;
  }

  // Gather status options from custom field "Status"; fallback to defaults
  const statusOptions: string[] = useMemo(() => {
    for (const sec of sectionsCfg) {
      const f = (sec.customFields || []).find(
        (cf: any) =>
          (cf.customFieldName || "").trim().toLowerCase() === "status"
      );
      if (
        f?.config?.options &&
        Array.isArray(f.config.options) &&
        f.config.options.length
      ) {
        return [...f.config.options];
      }
    }
    return [
      "New",
      "In Progress",
      "Completed",
      "Closed",
      "Carried and Closed",
      "Deferred",
      "On Hold",
      "Blocked",
    ];
  }, [sectionsCfg]);

  // Dynamic options rendered in the dropdown (parent vs leaf)
  const dropdownOptions: string[] = useMemo(() => {
    return computeParentDropdownOptions(
      statusOptions,
      children,
      allChildrenFinal
    );
  }, [statusOptions, children, allChildrenFinal]);

  // Snap to exact option from statusOptions to avoid browser fallback to "New"
  // Snap to exact option from *dropdownOptions* to avoid fallback to "New"
  const selectDisplayValue = useMemo(() => {
    return pickStatusOption(rawDisplayStatus, dropdownOptions);
  }, [rawDisplayStatus, dropdownOptions]);

  async function applyStatusChange(
    next: string,
    forceProgress100: boolean = false
  ) {
    if (!task) return;
    try {
      const canonical = pickStatusOption(next, statusOptions); // <-- normalize

      const statusPath = getStatusFieldPath(sectionsCfg);
      const mergedSections = (() => {
        if (!statusPath) return undefined; // no status custom field defined
        const currentSections = task?.sections || {};
        const currSec = currentSections[statusPath.sKey] || {};
        return {
          ...currentSections,
          [statusPath.sKey]: {
            ...currSec,
            [statusPath.fKey]: canonical, // <-- use canonical
          },
        };
      })();

      const plannedPeriod = mergedSections.issueDetails?.plannedPeriod;

      if (
        projectSettings?.periodDuration === "Sprint" &&
        sprintData &&
        plannedPeriod
      ) {
        if (
          plannedPeriod.start < sprintData.startDate ||
          plannedPeriod.end > sprintData.endDate
        ) {
          showToast("error", "Planned period must be within Sprint dates");
          return;
        }
      }

      if (
        projectSettings?.periodDuration === "Release" &&
        sprintData &&
        plannedPeriod
      ) {
        if (
          plannedPeriod.start < sprintData.startDate ||
          plannedPeriod.end > sprintData.endDate
        ) {
          showToast("error", "Planned period must be within Release dates");
          return;
        }
      }

      const extraMetrics =
        forceProgress100 && !hasChildren
          ? {
              metricsData: {
                ...(task?.metricsData || {}),
                progressPercent: 100,
              },
            }
          : undefined;

      const updated = await taskService.updateTaskPartial({
        taskId: task.taskId,
        taskStatus: canonical, // <-- use canonical
        ...(mergedSections ? { sections: mergedSections } : {}),
        ...(extraMetrics || {}),
      });

      setTask(updated);

      if (!hasChildren) {
        setLocalStatus(canonical);
        if (forceProgress100) setLocalProgress(100);
      }

      try {
        setLoadingActivity(true);
        const act = await taskService.getActivityLogsByTaskId(taskId);
        const sorted = (act || []).sort(
          (a: any, b: any) =>
            new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
        );
        setActivity(sorted);
      } catch (e) {
        const err = e as ApiError;
        showToast("error", formatErrorForToast(err, "Update failed"));
      } finally {
        setLoadingActivity(false);
      }

      showToast("success", "Status changed to " + canonical);
    } catch (e: any) {
      // const msg =
      //   e?.response?.data?.message ||
      //   e?.response?.data?.error ||
      //   e?.response?.statusText ||
      //   e?.message ||
      //   "Update not successful.";
      // console.warn("Status update failed", e);
      // showToast("error", msg);
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
    }
  }
  const lastAppliedRef = React.useRef<string | null>(null);
  useEffect(() => {
    if (!task) return;
    if (!children.length) return;

    const desiredRaw = rollupStatus ?? "In Progress";
    const desiredCanonical = pickStatusOption(desiredRaw, statusOptions);
    const current = String(task.taskStatus || "").trim();
    if (current === desiredCanonical) return;

    const sig = `${task.taskId}:${current}->${desiredCanonical}`;
    if (lastAppliedRef.current === sig) return; // prevent loop
    lastAppliedRef.current = sig;

    (async () => {
      await applyStatusChange(desiredCanonical, false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children, rollupStatus, statusOptions, task?.taskId, task?.taskStatus]);

  function requestStatusChange(next: string) {
    if (!task) return;

    const curr = String(task?.taskStatus || "New");
    if (curr === next) return;

    const nextLc = next.toLowerCase();

    // If parent closure candidate AND children exist with any not in allowed set, show confirm
    const hasBlockingChild =
      children.length > 0 &&
      children.some(
        (c) =>
          !allowedChildStatusesWhenClosingParent.has(
            String(c.taskStatus || "").toLowerCase()
          )
      );

    // Generic closing confirmation
    if (closingTargets.has(nextLc)) {
      // default tick "set progress=100%" only when there are NO children (leaf)
      const defaultSet100 = !hasChildren;
      setConfirmSetProgress100(defaultSet100);
      setConfirmWarnBlockingChild(hasBlockingChild);

      setConfirmCfg({
        title: "Confirm status change",
        nextStatus: next,
        message: "", // will render dynamically in ConfirmDialog below
      });
      setConfirmOpen(true);
      return;
    }

    // No confirmation needed; apply directly
    applyStatusChange(next);
  }
  // CHANGE: derive parent status from children and persist
  // useEffect(() => {
  //   if (!task) return;
  //   if (!children.length) return; // only for parents

  //   // Use rollupStatus as the desired label (Completed if any child completed, else Closed)
  //   const desiredRaw = rollupStatus ?? "In Progress";
  //   const desiredCanonical = pickStatusOption(desiredRaw, statusOptions);

  //   const current = String(task.taskStatus || "").trim();

  //   if (current !== desiredCanonical) {
  //     // progress is computed for parents; don't force 100
  //     applyStatusChange(desiredCanonical, false);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [children, rollupStatus, statusOptions]);

  useEffect(() => {
    // persist projectId (for future routes)
    try {
      if (projectId) sessionStorage.setItem("projectId", projectId);
    } catch {}
  }, [projectId]);

  const hasChildren =
    task?.metricsData?.hasChildren === true || children.length > 0;

  // Progress: if there are children, compute by closed ratio; else use local.
  // CHANGE: compute progress based on children that are "closed" or "completed"
  const childComputedProgress = useMemo(() => {
    if (!children.length) return null;
    const finalCount = children.filter((c) => {
      const s = String(c.taskStatus || "").toLowerCase();
      return s === "closed" || s === "completed";
    }).length;
    const pct = children.length ? (finalCount / children.length) * 100 : 0;
    return Math.round(pct);
  }, [children]);

  const progress = hasChildren ? childComputedProgress ?? 0 : localProgress;

  const childRollupStatus = useMemo(() => {
    if (!children.length) return null;
    const statuses = children.map((c) => (c.taskStatus || "").toLowerCase());
    const allDone =
      statuses.length > 0 &&
      statuses.every((s) => ["done", "closed", "completed"].includes(s));
    if (allDone) return "Done";
    const anyInProgress = statuses.some(
      (s) => s.includes("progress") || s === "blocked" || s === "hold"
    );
    if (anyInProgress) return "In Progress";
    return "New";
  }, [children]);

  const showEstimatedHours = templateSettings?.estimatedHours === true; // show only if true
  const showActualHours = templateSettings?.spentTime === true; // show only if true
  const maxPerDayHHMM = templateSettings?.maximumTime || undefined; // e.g., "04:00"

  const sectionsData = task?.sections || {};
  const metrics = task?.metricsData || {};
  const projectName = useMemo(() => {
    try {
      return sessionStorage.getItem("projectName") || "";
    } catch {
      return "";
    }
  }, []);

  const onIncreaseProgress = () =>
    setLocalProgress((p) => Math.min(100, p + 1));

  // ─────────────────────────────────────────────────────────────────
  // NEW: Fetch sprint/release bounds from the API
  // ─────────────────────────────────────────────────────────────────
  async function fetchLogTimeBounds(): Promise<{
    minDate: string;
    maxDate: string;
  } | null> {
    try {
      const { sprint, release } = getSprintOrReleaseFromSections(
        task?.sections || {}
      );

      // Fetch all release+sprint data for this project
      const res = await axios.get(
        `/worklogz360/projects/getAllProjectReleaseSprint/${projectId}`,
        { withCredentials: true }
      );
      const releases: any[] = Array.isArray(res.data) ? res.data : [];

      // Priority 1: match by sprint name
      if (sprint) {
        for (const rel of releases) {
          const matchedSprint = (rel.sprints || []).find(
            (s: any) =>
              String(s.name || "")
                .trim()
                .toLowerCase() === sprint!.trim().toLowerCase()
          );
          if (matchedSprint) {
            return {
              minDate: matchedSprint.startDate.split("T")[0], // "YYYY-MM-DD"
              maxDate: matchedSprint.endDate.split("T")[0],
            };
          }
        }
      }

      // Priority 2: match by release name
      if (release) {
        const matchedRelease = releases.find(
          (r: any) =>
            String(r.releaseName || "")
              .trim()
              .toLowerCase() === release!.trim().toLowerCase()
        );
        if (matchedRelease) {
          return {
            minDate: matchedRelease.startDate.split("T")[0],
            maxDate: matchedRelease.endDate.split("T")[0],
          };
        }
      }

      // Priority 3: fallback to first active release
      const active = releases.find((r) => r.status === "ACTIVE") || releases[0];
      if (active) {
        return {
          minDate: active.startDate.split("T")[0],
          maxDate: active.endDate.split("T")[0],
        };
      }

      return null;
    } catch (e) {
      console.warn("Failed to fetch release/sprint bounds", e);
      return null;
    }
  }

  const [projectSettings, setProjectSettings] = useState<any>(null);

  useEffect(() => {
    if (!projectId) return;

    axios
      .get(`/worklogz360/settings/getProjectSettingsById/${projectId}`)
      .then((res) => setProjectSettings(res.data))
      .catch(() => setProjectSettings(null));
  }, [projectId]);

  // Add this useEffect to fetch sprint/release data based on task's sprint/release values
  // useEffect(() => {
  //   if (!task || !sectionsCfg.length) return;

  //   const fetchSprintData = async () => {
  //     try {
  //       // Get the sprint and release values from task sections
  //       let sprintValue = "";
  //       let releaseValue = "";

  //       // Look through sections to find sprint and release values
  //       for (const sec of Object.values(task.sections || {})) {
  //         const section = sec as any;
  //         if (section.sprint) sprintValue = section.sprint;
  //         if (section.release) releaseValue = section.release;
  //       }

  //       // If no sprint or release found, don't fetch
  //       if (!sprintValue && !releaseValue) {
  //         setSprintData(null);
  //         return;
  //       }

  //       // Fetch sprint/release data from the API
  //       const projectId = getSafeProjectId();
  //       if (!projectId) return;

  //       const response = await axios.get(
  //         `http://localhost:8080/worklogz360/projects/getAllProjectReleaseSprint/${projectId}`
  //       );
  //       const releases = response.data;

  //       if (!releases || !releases.length) {
  //         setSprintData(null);
  //         return;
  //       }

  //       // First check if sprint is present
  //       if (sprintValue) {
  //         // Find the release that contains this sprint
  //         for (const release of releases) {
  //           const sprints = release.sprints || [];
  //           const matchingSprint = sprints.find(
  //             (s: any) => s.name === sprintValue
  //           );
  //           if (matchingSprint) {
  //             setSprintData({
  //               type: "sprint",
  //               name: matchingSprint.name,
  //               startDate: matchingSprint.startDate,
  //               endDate: matchingSprint.endDate,
  //               sprintId: matchingSprint.id,
  //               releaseName: release.releaseName,
  //             });
  //             return;
  //           }
  //         }
  //       }

  //       // If sprint not found or not present, check release
  //       if (releaseValue) {
  //         const matchingRelease = releases.find(
  //           (r: any) => r.releaseName === releaseValue
  //         );
  //         if (matchingRelease) {
  //           setSprintData({
  //             type: "release",
  //             name: matchingRelease.releaseName,
  //             startDate: matchingRelease.startDate,
  //             endDate: matchingRelease.endDate,
  //             releaseName: matchingRelease.releaseName,
  //           });
  //           return;
  //         }
  //       }

  //       // No matching sprint or release found
  //       setSprintData(null);
  //     } catch (error) {
  //       console.warn("Failed to fetch sprint/release data:", error);
  //       setSprintData(null);
  //     }
  //   };

  //   fetchSprintData();
  // }, [task, sectionsCfg, getSafeProjectId]);

  useEffect(() => {
    if (!task?.projectId || !sectionsCfg.length) return;

    const fetchSprintData = async () => {
      try {
        let sprintValue = "";
        let releaseValue = "";

        // Extract sprint & release from task sections
        for (const sec of Object.values(task.sections || {})) {
          const section = sec as any;
          if (section.sprint) sprintValue = section.sprint;
          if (section.release) releaseValue = section.release;
        }

        // Nothing to fetch
        if (!sprintValue && !releaseValue) {
          setSprintData(null);
          return;
        }

        const projectId = task.projectId;

        const response = await fetch(
          `http://localhost:8080/worklogz360/projects/getAllProjectReleaseSprint/${projectId}`
        );

        if (!response.ok) {
          setSprintData(null);
          return;
        }

        const releases = await response.json();
        if (!Array.isArray(releases)) {
          setSprintData(null);
          return;
        }

        // Prefer sprint
        if (sprintValue) {
          for (const release of releases) {
            const sprints = release.sprints || [];
            const match = sprints.find((s: any) => s.name === sprintValue);
            if (match) {
              setSprintData({
                type: "sprint",
                name: match.name,
                startDate: match.startDate,
                endDate: match.endDate,
                sprintId: match.id,
                releaseName: release.releaseName,
              });
              return;
            }
          }
        }

        // Fallback to release
        if (releaseValue) {
          const match = releases.find(
            (r: any) => r.releaseName === releaseValue
          );
          if (match) {
            setSprintData({
              type: "release",
              name: match.releaseName,
              startDate: match.startDate,
              endDate: match.endDate,
              releaseName: match.releaseName,
            });
            return;
          }
        }

        setSprintData(null);
      } catch {
        setSprintData(null);
      }
    };

    fetchSprintData();
  }, [task?.projectId, sectionsCfg.length]);

  async function handleLogTime() {
    // Fetch existing log time entries for this task + employee
    try {
      let currentEmployeeId = "";
      // try {
      //   currentEmployeeId = sessionStorage.getItem("employeeId") || "";
      // } catch {}
      const encryptedEmployeeId = sessionStorage.getItem("employeeId") || "";
      currentEmployeeId = encryptedEmployeeId
        ? await decryptData(encryptedEmployeeId)
        : "unknown";

      if (taskId && currentEmployeeId) {
        const logs = await taskService.getLogTimeByTaskAndEmployeeId(
          taskId,
          currentEmployeeId
        );

        // Convert backend response -> LogTimeEntry[]
        // Backend gives: { logDate: "YYYY-MM-DD", logTime: "HH:MM", minutes: 180, id: "..." }
        const mapped: LogTimeEntry[] = (logs || []).map((log: any) => ({
          id: log.id, // carry id so we can identify saved rows
          date: log.logDate, // "YYYY-MM-DD"
          time: log.logTime, // "HH:MM" — modal already handles this format
          minutes: log.minutes,
          note: log.note ?? "",
          isSaved: true, // flag to distinguish from new rows
        }));

        setExistingLogEntries(mapped);
      } else {
        setExistingLogEntries([]);
      }
    } catch (e) {
      // console.warn("Failed to load log times", e);
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
      setExistingLogEntries([]);
    }

    // ─────────────────────────────────────────────────────────────────
    // NEW: Compute sprint/release date bounds before opening modal
    // ─────────────────────────────────────────────────────────────────
    const planned = getPlannedPeriod(task?.sections);

    const sprint =
      sprintData?.type === "sprint"
        ? {
            start: sprintData.startDate.slice(0, 10),
            end: sprintData.endDate.slice(0, 10),
          }
        : undefined;

    const release =
      sprintData?.type === "release"
        ? {
            start: sprintData.startDate.slice(0, 10),
            end: sprintData.endDate.slice(0, 10),
          }
        : undefined;

    const window = computeLogTimeWindow({
      periodDuration: projectSettings?.periodDuration,
      planned,
      sprint,
      release,
    });

    if (!window) {
      showToast(
        "info",
        "Log time is not allowed for the current configuration"
      );
      return;
    }

    setLogTimeDateBounds(window);
    setLogTimeOpen(true);
  }
  /** ---------- load all ---------- */
  useEffect(() => {
    let ignore = false;

    setLoadingTask(true);
    setLoadingChildren(true);
    setLoadingComments(true);
    setLoadingActivity(true);
    setLoadingSections(false);
    setSectionsCfg([]);

    (async () => {
      // Task
      let t: any | null = null;
      try {
        t = await taskService.getTaskEntityByShortId(taskId);
        if (!ignore) setTask(t || null);
        const ids = Array.isArray(t?.attachmentFileIds)
          ? [...t.attachmentFileIds]
          : [];
        setAttachmentsKeepIds(ids);
      } catch (e) {
        console.warn("Task load error:", e);
        const err = e as ApiError;
        showToast("error", formatErrorForToast(err, "Update failed"));
        if (!ignore) setTask(null);
      } finally {
        if (!ignore) setLoadingTask(false);
      }

      // Template Settings (maximumTime/estimatedHours/spentTime)
      try {
        if (t?.taskTypeId) {
          const tpl = await templateService.getById(String(t.taskTypeId));
          setTemplateSettings(tpl?.templateSettings || null);
        } else {
          setTemplateSettings(null);
        }
      } catch {
        setTemplateSettings(null);
      }

      // Template name
      try {
        const name = await getTemplateName(t?.taskTypeId);
        if (!ignore) setTemplateName(name);
      } catch (e) {
        console.warn("Template name error", e);
      }

      // Sections cfg
      if (t?.taskTypeId) {
        setLoadingSections(true);
        try {
          const cfg = await taskService.getSectionsWithCustomFields(
            t.taskTypeId
          );
          if (!ignore) setSectionsCfg(cfg || []);
        } catch (e) {
          if (!ignore) setSectionsCfg([]);
        } finally {
          if (!ignore) setLoadingSections(false);
        }
      }

      // Children
      try {
        const subs = await taskService.getChildrenByParentShortId(taskId);
        if (!ignore) setChildren(subs || []);
      } catch (e: any) {
        // 404 = no children; treat as empty list
        if (axios.isAxiosError(e) && e.response?.status === 404) {
          if (!ignore) setChildren([]);
        } else {
          console.warn("Children load error:", e);
          if (!ignore) setChildren([]);
        }
      } finally {
        if (!ignore) setLoadingChildren(false);
      }

      // Comments
      try {
        const comm = await taskService.getCommentsByTaskId(taskId);
        if (!ignore) setComments(comm || []);
      } catch (e: any) {
        if (axios.isAxiosError(e) && e.response?.status === 404) {
          if (!ignore) setComments([]);
        } else {
          console.warn("Comments load error:", e);
          if (!ignore) setComments([]);
        }
      } finally {
        if (!ignore) setLoadingComments(false);
      }

      // Activity (LATEST FIRST)
      try {
        const act = await taskService.getActivityLogsByTaskId(taskId);
        const sorted = (act || []).sort(
          (a: any, b: any) =>
            new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
        );
        if (!ignore) setActivity(sorted);
      } catch (e: any) {
        if (axios.isAxiosError(e) && e.response?.status === 404) {
          if (!ignore) setActivity([]);
        } else {
          console.warn("Activity load error:", e);
          if (!ignore) setActivity([]);
        }
      } finally {
        if (!ignore) setLoadingActivity(false);
      }
      // --- Fetch actions (canEdit/canDelete) after task is loaded ---
      try {
        let employeeId = "";
        let systemRoleName = "User";
        try {
          // employeeId = sessionStorage.getItem("employeeId") || "";
          const encryptedEmployeeId =
            sessionStorage.getItem("employeeId") || "";
          employeeId = encryptedEmployeeId
            ? await decryptData(encryptedEmployeeId)
            : "unknown";

          systemRoleName = sessionStorage.getItem("systemRole") || "User";
        } catch {}

        if (!ignore && taskId && employeeId) {
          const actions = await taskService.getTaskActions(
            taskId,
            employeeId,
            systemRoleName
          );
          setPerms({ edit: !!actions.canEdit, delete: !!actions.canDelete });
        } else {
          setPerms({ edit: false, delete: false });
        }
      } catch (e: any) {
        console.warn("Actions load error:", e);
        setPerms({ edit: false, delete: false });
        // const err = e as ApiError;
        // showToast("error", formatErrorForToast(err, "Update failed"));
        // Optional: showToast("error", msgFromError(e, "Actions failed"));
      }

      // Initialize local status & progress (when no children)
      if (!ignore && t) {
        const hadChildren = t?.metricsData?.hasChildren === true;
        if (!hadChildren) {
          const statusFromCustom = (() => {
            for (const sec of Object.keys(t.sections || {})) {
              const val = t.sections[sec]?.status;
              if (typeof val === "string" && val.trim()) return val;
            }
            return t.taskStatus ?? "New";
          })();
          setLocalStatus(statusFromCustom);
          setLocalProgress(Number(t?.metricsData?.progressPercent ?? 0));
        } else {
          // If has children, don't allow editing these fields
          setLocalStatus(t?.taskStatus ?? "New");
          setLocalProgress(Number(t?.metricsData?.progressPercent ?? 0));
        }
        // reset edit mode/drafts on task change
        setEditMode(false);
        setHeaderErr(undefined);
        setHeaderDraft(
          (() => {
            const fromSections = (() => {
              for (const sec of Object.values(t?.sections || {})) {
                const v = sec as any;
                const name = v?.issueName || v?.taskName || "";
                if (typeof name === "string" && name.trim()) return name;
              }
              return "";
            })();
            const fallback = (t?.taskName || "").trim();
            return fromSections || fallback || "(Untitled)";
          })()
        );
        setDraftSections({});
      }
    })();

    return () => {
      ignore = true;
    };
  }, [taskId]);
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
        // Fallback: keep defaults; backend remains the final guard
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  React.useEffect(() => {
    if (!editMode) {
      const ids = Array.isArray(task?.attachmentFileIds)
        ? [...task.attachmentFileIds]
        : [];
      setAttachmentsKeepIds(ids);
    }
  }, [task?.attachmentFileIds, editMode]);

  // NEW: Breadcrumbs for current task
  const {
    crumbs,
    loading: crumbsLoading,
    reload: reloadBreadcrumbs,
  } = useTaskBreadcrumb(taskId);

  /** prefer Issue Name (custom field) for header title */
  const headerTitle = useMemo(() => {
    // const fromSections = (() => {
    //   for (const sec of Object.values(task?.sections || {})) {
    //     const v = sec as any;
    //     const name = v?.issueName || v?.taskName || "";
    //     if (typeof name === "string" && name.trim()) return name;
    //   }
    //   return "";
    // })();
    // const fallback = (task?.taskName || "").trim();
    // return fromSections || fallback || "(Untitled)";
    const fromSections = (() => {
      for (const sec of Object.values(task?.sections || {})) {
        const v = sec as any;
        const name = v?.issueName || v?.taskName || "";
        if (typeof name === "string" && name.trim()) return name;
      }
      return "";
    })();
    const fallback = (task?.taskName || "").trim();
    return fromSections || fallback || "(Untitled)";
  }, [task]);

  const showTemplate =
    templateName && templateName.trim() ? templateName.trim() : "Issue";

  /** Locate Issue/Task name field (custom field meta) */
  const nameFieldMeta = useMemo(() => {
    const preference = ISSUE_NAME_FIELDS;
    let found: {
      sectionName: string;
      fieldLabel: string;
      config: any;
    } | null = null;

    for (const desired of preference) {
      for (const sec of sectionsCfg || []) {
        const match = (sec.customFields || []).find(
          (f: any) =>
            normalize(f?.customFieldName) === desired && f?.active !== false
        );
        if (match) {
          found = {
            sectionName: sec.sectionName,
            fieldLabel: match.customFieldName,
            config: match.config || {},
          };
          return found;
        }
      }
    }
    return found;
  }, [sectionsCfg]);

  /** ---- Edit button: enter edit mode & build drafts ---- */
  function enterEditMode() {
    if (!task) return;
    setEditMode(true);
    setHeaderErr(undefined);
    setHeaderDraft(headerTitle);
    // deep copy sections for local edits/merges
    setDraftSections(JSON.parse(JSON.stringify(task.sections || {})));
    setAttachmentsKeepIds(
      Array.isArray(task.attachmentFileIds) ? [...task.attachmentFileIds] : []
    );

    // local status/progress already stored in state
  }
  const serverAttachmentIds = Array.isArray(task?.attachmentFileIds)
    ? (task!.attachmentFileIds as string[])
    : [];
  const showAttachmentIds = editMode ? attachmentsKeepIds : serverAttachmentIds;

  useEffect(() => {
    if (!taskId) return;
    if (!showAttachmentIds.length) return;

    let cancelled = false;

    (async () => {
      const updates: Record<
        string,
        { fileName?: string; contentType?: string; byteSize?: number }
      > = {};

      for (const fid of showAttachmentIds) {
        // Skip if we already have metadata
        if (
          attachmentMetaMap[fid]?.fileName ||
          attachmentMetaMap[fid]?.contentType
        )
          continue;

        try {
          const url = taskService.getAttachmentUrl(String(taskId), fid);

          // SAME AS MODAL: GET blob + read headers
          const res = await axios.get(url, {
            responseType: "blob",
            withCredentials: true,
          });

          // Axios normalizes header keys to lowercase
          const filenameHeader =
            res.headers["Filename"] ||
            res.headers["x-filename"] ||
            parseContentDispositionFilename(
              res.headers["content-disposition"]
            ) ||
            null;

          if (!cancelled && filenameHeader) {
            updates[fid] = {
              fileName: filenameHeader,
              contentType:
                res.headers["content-type"] || res.data?.type || undefined,

              // THIS IS REQUIRED FOR TOTAL SIZE VALIDATION
              byteSize:
                Number(res.headers["content-length"]) ||
                res.data?.size ||
                undefined,
            };
          } else if (!cancelled) {
            // Even if no filename, cache content type if helpful
            const contentType =
              res.headers["content-type"] || res.data?.type || undefined;
            if (contentType) updates[fid] = { contentType };
          }
        } catch (e) {
          const err = e as ApiError;
          showToast("error", formatErrorForToast(err, "Update failed"));
        }
      }

      if (!cancelled && Object.keys(updates).length) {
        setAttachmentMetaMap((prev) => ({ ...prev, ...updates }));
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    taskId,
    editMode,
    showAttachmentIds.join("|"), // rerun when ids set changes
    // do not include attachmentMetaMap to avoid loops
  ]);

  /** ---- Cancel button: discard drafts ---- */
  function cancelEditMode() {
    if (!task) return;
    setEditMode(false);
    setHeaderErr(undefined);
    setHeaderDraft(headerTitle);
    setDraftSections({});
    setAttachmentsKeepIds(
      Array.isArray(task.attachmentFileIds) ? [...task.attachmentFileIds] : []
    );

    // Reset to server values for status/progress if needed
    const hadChildren = task?.metricsData?.hasChildren === true;
    if (!hadChildren) {
      const statusFromCustom = (() => {
        for (const sec of Object.keys(task.sections || {})) {
          const val = task.sections[sec]?.status;
          if (typeof val === "string" && val.trim()) return val;
        }
        return task.taskStatus ?? "New";
      })();
      setLocalStatus(statusFromCustom);
      setLocalProgress(Number(task?.metricsData?.progressPercent ?? 0));
    } else {
      setLocalStatus(task?.taskStatus ?? "New");
      setLocalProgress(Number(task?.metricsData?.progressPercent ?? 0));
    }
  }

  /** ---- Validate header name per custom config ---- */
  function validateHeaderName(value: string): {
    valid: boolean;
    msg?: string;
  } {
    const cfg = nameFieldMeta?.config || {};
    const required = !!cfg.required;
    const isEmpty = (v: any) =>
      v === undefined ||
      v === null ||
      (typeof v === "string" && v.trim() === "");

    if (required && isEmpty(value))
      return { valid: false, msg: "Name is required" };

    const s = String(value ?? "");
    if (typeof cfg.minLength === "number" && s.length < cfg.minLength)
      return {
        valid: false,
        msg: `Must be at least ${cfg.minLength} characters`,
      };
    if (typeof cfg.maxLength === "number" && s.length > cfg.maxLength)
      return {
        valid: false,
        msg: `Must be at most ${cfg.maxLength} characters`,
      };
    if (cfg.pattern) {
      try {
        const re = new RegExp(cfg.pattern);
        if (!re.test(s)) return { valid: false, msg: "Invalid format" };
      } catch {
        /* ignore bad pattern */
      }
    }
    return { valid: true };
  }

  /** ---- Capture field drafts coming from TaskDetails (NO SAVE) ---- */

  const captureDraftField = async (
    sectionName: string,
    fieldLabel: string,
    newValue: any
  ) => {
    if (!editMode) return;

    // Resolve section key from drafts (preferred) or server
    const base = Object.keys(draftSections || {}).length
      ? draftSections
      : task?.sections || {};
    let sKey =
      resolveSectionKeyFromRecord(base, sectionName) || toCamel(sectionName);
    if (sKey === "issueDetail") sKey = "issueDetails"; // normalize

    const fKey = toCamel(fieldLabel);

    // Prevent LOOKUP fields from being overwritten with empty string
    if ((fKey === "release" || fKey === "sprint") && newValue === "") {
      return;
    }

    // Identify period by shape or metadata
    const isPeriodShape =
      newValue &&
      typeof newValue === "object" &&
      ("start" in newValue ||
        "end" in newValue ||
        "startDate" in newValue ||
        "endDate" in newValue);

    let isPeriodMeta = false;
    try {
      const secMeta = (sectionsCfg || []).find(
        (s) =>
          (s.sectionName || "").trim().toLowerCase() ===
          sectionName.trim().toLowerCase()
      );
      const fieldMeta = secMeta?.customFields?.find(
        (f: any) =>
          (f.customFieldName || "").trim().toLowerCase() ===
          fieldLabel.trim().toLowerCase()
      );
      isPeriodMeta = ["PERIOD", "DATE_RANGE", "RANGE"].includes(
        String(fieldMeta?.customFieldType || "").toUpperCase()
      );
    } catch {}

    const toISO = (val: any): string | null => {
      if (!val) return null;
      if (val instanceof Date) return val.toISOString();
      if (typeof val === "string") {
        const d = new Date(val);
        return Number.isNaN(+d) ? null : d.toISOString();
      }
      if (typeof val?.toDate === "function") {
        const d = val.toDate();
        return d instanceof Date && !isNaN(d.getTime())
          ? d.toISOString()
          : null;
      }
      if (typeof val?.toISOString === "function") {
        try {
          const iso = val.toISOString();
          const d = new Date(iso);
          return isNaN(d.getTime()) ? null : iso;
        } catch {
          return null;
        }
      }
      return null;
    };

    // --- Guard against spurious null overwrites for PERIOD fields ---
    if (isPeriodMeta || isPeriodShape) {
      const prev = draftSectionsRef.current?.[sKey]?.[fKey];
      const prevHasValue =
        prev &&
        typeof prev === "object" &&
        (prev.start != null || prev.end != null);
      const isIncomingEmpty =
        !newValue ||
        (typeof newValue === "object" &&
          newValue !== null &&
          newValue.start == null &&
          newValue.end == null &&
          newValue.startDate == null &&
          newValue.endDate == null);

      if (isIncomingEmpty && prevHasValue) {
        // ignore UI blur/close empties that overwrite a good value
        return;
      }
    }

    // Normalize (period -> { start: ISO, end: ISO })
    let actualValue = newValue;
    if (isPeriodMeta || isPeriodShape) {
      if (!newValue) {
        actualValue = null;
      } else {
        const start = newValue.start ?? newValue.startDate ?? null;
        const end = newValue.end ?? newValue.endDate ?? null;
        const startISO = toISO(start);
        const endISO = toISO(end);
        actualValue =
          startISO == null && endISO == null
            ? null
            : { start: startISO, end: endISO };
      }
    }

    // ===== DEDUPE =====
    const key = `${sKey}.${fKey}`;
    if (isPeriodMeta || isPeriodShape) {
      // dedupe ONLY for period values, using start|end hash
      const hash =
        actualValue === null
          ? "__NULL__"
          : `${actualValue?.start ?? ""}|${actualValue?.end ?? ""}`;
      if (lastPeriodHashRef.current[key] === hash) {
        return; // skip same period write
      }
      lastPeriodHashRef.current[key] = hash;
    } else {
      // non-period: compare with previous value safely
      const prev = draftSectionsRef.current?.[sKey]?.[fKey];
      const same =
        (typeof prev === "string" ||
          typeof prev === "number" ||
          typeof prev === "boolean") &&
        prev === actualValue
          ? true
          : JSON.stringify(prev) === JSON.stringify(actualValue);
      if (same) {
        return; // nothing changed for non-period
      }
    }
    // ===================

    const next = {
      ...draftSectionsRef.current,
      [sKey]: {
        ...(draftSectionsRef.current[sKey] || {}),
        [fKey]: actualValue,
      },
    };

    draftSectionsRef.current = next;
    setDraftSections(next);

    // small trace (optional)
    // console.log(`[captureDraftField] ${sKey}.${fKey} =`, actualValue);
  };

  function toDateOnly(val: any): string | null {
    if (!val) return null;

    // Date
    if (val instanceof Date) return val.toISOString().slice(0, 10);

    // String (YYYY-MM-DD or ISO)
    if (typeof val === "string") {
      // Fast path for YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
    }

    // Dayjs/Luxon/Moment-like
    if (typeof val?.toDate === "function") {
      const d = val.toDate();
      return d instanceof Date && !isNaN(d.getTime())
        ? d.toISOString().slice(0, 10)
        : null;
    }

    // Objects that implement toJSON/toISOString
    if (typeof val?.toJSON === "function") {
      const d = new Date(val.toJSON());
      return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
    }
    if (typeof val?.toISOString === "function") {
      try {
        const d = new Date(val.toISOString());
        return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
      } catch {
        return null;
      }
    }

    return null;
  }
  // function validateMergedSectionsOrToast(
  //   mergedSections: Record<string, any>
  // ): boolean {
  //   try {
  //     for (const sec of sectionsCfg || []) {
  //       const sKey =
  //         resolveSectionKeyFromRecord(mergedSections, sec.sectionName) ||
  //         toCamel(sec.sectionName);

  //       const vals = mergedSections[sKey] || {};
  //       for (const f of sec.customFields || []) {
  //         if (f?.active === false) continue; // ignore inactive fields

  //         const fKey = toCamel(f.customFieldName);
  //         const val = vals[fKey];
  //         const { valid, msg } = validateCustomFieldValue(val, f);

  //         if (!valid) {
  //           // One toast is enough; prevent update
  //           showToast(
  //             "error",
  //             `Blocked: ${f.customFieldName}. ${msg || "Invalid value"}`
  //           );
  //           return false;
  //         }
  //       }
  //     }
  //     return true;
  //   } catch (e) {
  //     console.warn("Validation walk failed", e);
  //     // Fail safe: block update if we cannot validate
  //     showToast("error", "Blocked: Invalid data");
  //     return false;
  //   }
  // }
  function validateMergedSectionsOrToast(
    mergedSections: Record<string, any>
  ): boolean {
    try {
      for (const sec of sectionsCfg || []) {
        const sKey =
          resolveSectionKeyFromRecord(mergedSections, sec.sectionName) ||
          toCamel(sec.sectionName);

        const vals = mergedSections[sKey] || {};

        for (const f of sec.customFields || []) {
          if (f?.active === false) continue;

          const fieldName = (f.customFieldName || "").toLowerCase();

          // SKIP identity fields – they are validated at top level
          if (
            fieldName === "issue name" ||
            fieldName === "task name" ||
            fieldName === "status"
          ) {
            continue;
          }

          const fKey = toCamel(f.customFieldName);
          const val = vals[fKey];

          const { valid, msg } = validateCustomFieldValue(val, f);
          if (!valid) {
            showToast(
              "error",
              `Blocked: ${f.customFieldName}. ${msg || "Invalid value"}`
            );
            return false;
          }
        }
      }
      return true;
    } catch (e) {
      showToast("error", "Blocked: Invalid data");
      return false;
    }
  }

  async function updateAll() {
    try {
      if (!task) return;

      // 1) Header validation (unchanged)
      if (nameFieldMeta) {
        const { valid, msg } = validateHeaderName(headerDraft.trim());
        if (!valid) {
          setHeaderErr(msg);
          showToast(
            "error",
            `Blocked: ${nameFieldMeta.fieldLabel || "Name"}. ${msg}`
          );
          return;
        }
      }

      // 2) Start-of-call debug
      console.groupCollapsed("🔎 updateAll(): START");
      console.log("server.issueDetails:", task?.sections?.issueDetails || null);
      console.log(
        "drafts.issueDetails:",
        draftSectionsRef.current?.issueDetails || null
      );
      console.groupEnd();

      // 3) Deep-merge sections (server + drafts) per section key
      const serverSections = task.sections || {};
      const drafts = draftSectionsRef.current || {};

      const mergedSections: Record<string, any> = {};
      // bring server first
      for (const sKey of Object.keys(serverSections)) {
        mergedSections[sKey] = { ...(serverSections[sKey] || {}) };
      }
      // overlay drafts without wiping entire section
      for (const sKey of Object.keys(drafts)) {
        mergedSections[sKey] = {
          ...(mergedSections[sKey] || {}),
          ...(drafts[sKey] || {}),
        };
      }
      // normalize singular -> plural for issue details
      if (mergedSections.issueDetail && !mergedSections.issueDetails) {
        mergedSections.issueDetails = {
          ...(mergedSections.issueDetails || {}),
          ...(mergedSections.issueDetail || {}),
        };
        delete mergedSections.issueDetail;
      }

      // FORCE Release & Sprint into issueDetails
      const issueDraft = drafts.issueDetails || drafts.issueDetail || {};

      mergedSections.issueDetails = {
        ...(mergedSections.issueDetails || {}),
      };

      // Only copy if non-empty
      if (issueDraft.release !== undefined && issueDraft.release !== "") {
        mergedSections.issueDetails.release = issueDraft.release;
      }

      if (issueDraft.sprint !== undefined && issueDraft.sprint !== "") {
        mergedSections.issueDetails.sprint = issueDraft.sprint;
      }

      // 3.a) Safety injection: if drafts had the period, force-copy into merged
      {
        const di = drafts?.issueDetails || drafts?.issueDetail || {};
        if (di?.plannedPeriod) {
          mergedSections.issueDetails = {
            ...(mergedSections.issueDetails || {}),
          };
          mergedSections.issueDetails.plannedPeriod = di.plannedPeriod;
        }
        if (di?.actualPeriod) {
          mergedSections.issueDetails = {
            ...(mergedSections.issueDetails || {}),
          };
          mergedSections.issueDetails.actualPeriod = di.actualPeriod;
        }
      }

      // 4) Clean protected fields in Issue Details (optional per your codebase)
      if (mergedSections.issueDetails) {
        delete mergedSections.issueDetails.issueName;
        delete mergedSections.issueDetails.status;
        delete mergedSections.issueDetails.taskStatus;
        delete mergedSections.issueDetails.taskName;
      }

      console.groupCollapsed("🔧 MERGED (before PERIOD normalize)");
      console.log("merged.issueDetails:", mergedSections?.issueDetails || null);
      console.groupEnd();

      // 5) Normalize all PERIOD fields defined in template to {start: ISO, end: ISO}
      const toISO = (val: any): string | null => {
        if (!val) return null;
        if (val instanceof Date) return val.toISOString();
        if (typeof val === "string") {
          const d = new Date(val);
          return Number.isNaN(+d) ? null : d.toISOString();
        }
        if (typeof val?.toDate === "function") {
          const d = val.toDate();
          return d instanceof Date && !isNaN(d.getTime())
            ? d.toISOString()
            : null;
        }
        if (typeof val?.toISOString === "function") {
          try {
            const iso = val.toISOString();
            const d = new Date(iso);
            return isNaN(d.getTime()) ? null : iso;
          } catch {
            return null;
          }
        }
        return null;
      };

      for (const sec of sectionsCfg || []) {
        const sKey =
          resolveSectionKeyFromRecord(mergedSections, sec.sectionName) ||
          toCamel(sec.sectionName);
        if (!mergedSections[sKey]) continue;

        for (const f of sec.customFields || []) {
          const type = String(f.customFieldType || "").toUpperCase();
          if (!["PERIOD", "DATE_RANGE", "RANGE"].includes(type)) continue;

          const fKey = toCamel(f.customFieldName);
          const raw = mergedSections[sKey][fKey];

          // treat ""/null as cleared
          if (raw === "" || raw == null) {
            mergedSections[sKey][fKey] = null;
            continue;
          }
          if (typeof raw !== "object") continue;

          const startISO = toISO(raw.start ?? raw.startDate ?? null);
          const endISO = toISO(raw.end ?? raw.endDate ?? null);

          // keep object if at least one side exists; null only if both are missing
          mergedSections[sKey][fKey] =
            startISO == null && endISO == null
              ? null
              : { start: startISO, end: endISO };
        }
      }

      // 5.b) Ensure the custom "Issue Name"/"Task Name" field mirrors the header
      // if (nameFieldMeta) {
      //   const sKey =
      //     resolveSectionKeyFromRecord(
      //       mergedSections,
      //       nameFieldMeta.sectionName
      //     ) || toCamel(nameFieldMeta.sectionName);
      //   const fKey = toCamel(nameFieldMeta.fieldLabel);

      //   mergedSections[sKey] = { ...(mergedSections[sKey] || {}) };
      //   mergedSections[sKey][fKey] = headerDraft.trim();
      // }
      const ok = validateMergedSectionsOrToast(mergedSections);
      if (!ok) {
        // stop the update entirely
        return;
      }

      console.groupCollapsed("MERGED (after PERIOD normalize)");
      console.log("merged.issueDetails:", mergedSections?.issueDetails || null);
      console.groupEnd();

      // 6) Build payload (NO top-level planned/actual)
      const payload: any = {
        taskId: task.taskId,
        taskName: headerDraft.trim(),
        sections: mergedSections,
      };
      if (!nameFieldMeta) payload.taskName = headerDraft.trim();

      // 7) Metrics (your logic)
      if (!hasChildren) {
        payload.taskStatus = localStatus;
        payload.metricsData = {
          ...(task.metricsData || {}),
          progressPercent: localProgress,
        };
      } else {
        payload.metricsData = { ...(task.metricsData || {}) };
      }

      // 8) Total Estimated Hours sync (unchanged)
      try {
        let updatedEstimatedHHMM: string | null = null;
        outer: for (const sec of sectionsCfg || []) {
          const sKey =
            resolveSectionKeyFromRecord(mergedSections, sec.sectionName) ||
            toCamel(sec.sectionName);
          for (const f of sec.customFields || []) {
            const isHours =
              String(f.customFieldType || "").toUpperCase() === "HOURS";
            const isEstimated = String(f.customFieldName || "")
              .toLowerCase()
              .includes("estimated");
            if (!isHours || !isEstimated) continue;
            const fKey = toCamel(f.customFieldName);
            const v = mergedSections?.[sKey]?.[fKey];
            if (typeof v === "string" && v.trim()) {
              updatedEstimatedHHMM = v.trim();
              break outer;
            }
          }
        }
        if (updatedEstimatedHHMM) {
          payload.metricsData = {
            ...(payload.metricsData || {}),
            totalEstimatedHours: updatedEstimatedHHMM,
          };
        }
      } catch {}

      // 9) Attachments
      payload.attachmentFileIds = [...attachmentsKeepIds];

      // 10) Final payload debug — you MUST see {start, end} here
      console.groupCollapsed("📦 ABOUT TO SEND PAYLOAD");
      console.log(
        "payload.sections.issueDetails:",
        payload?.sections?.issueDetails || null
      );
      console.groupEnd();

      // 11) Save
      const updated = await taskService.updateTaskPartial(payload);

      // 12) UI
      setTask(updated);
      setEditMode(false);
      setDraftSections({});
      draftSectionsRef.current = {};
      setHeaderErr(undefined);
      showToast("success", "Issue #" + taskId + " updated successfully");
    } catch (e: any) {
      // const msg =
      //   e?.response?.data?.message ||
      //   e?.response?.statusText ||
      //   e?.message ||
      //   "Failed to update. Try again.";
      // console.warn("Update failed", e);
      // showToast("error", msg);
      const err = e as ApiError;
      showToast("error", formatErrorForToast(err, "Update failed"));
    }
  }

  /** ---- UI helpers for status/progress in edit mode ---- */
  const canEditProgress = editMode && !hasChildren;
  const canEditStatus = editMode && !hasChildren;

  /** ---- Attachments (Placeholder Modal) ---- */
  function openAttachments() {
    setAttachmentsOpen(true);
  }
  async function onViewAttachment(id: string) {
    showToast("info", "Open viewer (wire GridFS here)");
  }
  async function onRemoveAttachment(id: string) {
    showToast("info", "Remove attachment (implement API)");
  }
  async function onSaveAttachment(file?: File) {
    showToast("info", "Attach file (implement API)");
  }

  const [project, setProject] = useState<any>(null);

  // INSERT: pretty "Project & Issue" line for the modal
  const issuePath = useMemo(() => {
    // Try org code from session (if you store it); else fallback to project.projectName
    let orgOrProject = "";
    try {
      orgOrProject = sessionStorage.getItem("orgCode") || "";
    } catch {}

    if (!orgOrProject) {
      orgOrProject = project?.projectName || getSafeProjectId() || "Project";
    }

    const left = `${orgOrProject} | ${showTemplate}`;
    return `${left} #${taskId} - ${headerTitle}`;
  }, [project, showTemplate, taskId, headerTitle]);

  useEffect(() => {
    if (projectId) {
      employeeService.getProjectByProjectId(projectId).then(setProject);
    }
  }, [projectId]);

  return (
    <div>
      <TaskDetailsPageComponent
        router={router}
        projectId={projectId}
        taskId={taskId}
        project={project}
        task={task}
        templateName={templateName}
        sectionsCfg={sectionsCfg}
        sectionsData={editMode ? draftSections : sectionsData}
        children={children}
        comments={comments}
        activity={activity}
        loadingTask={loadingTask}
        loadingSections={loadingSections}
        loadingChildren={loadingChildren}
        loadingComments={loadingComments}
        loadingActivity={loadingActivity}
        crumbs={crumbs}
        crumbsLoading={crumbsLoading}
        editMode={editMode}
        headerTitle={headerTitle}
        headerDraft={headerDraft}
        headerErr={headerErr}
        canEditProgress={canEditProgress}
        canEditStatus={canEditStatus}
        progress={progress}
        selectDisplayValue={selectDisplayValue}
        dropdownOptions={dropdownOptions}
        hasChildren={hasChildren}
        allChildrenFinal={allChildrenFinal}
        perms={perms}
        setHeaderDraft={setHeaderDraft}
        enterEditMode={enterEditMode}
        cancelEditMode={cancelEditMode}
        updateAll={updateAll}
        requestStatusChange={requestStatusChange}
        handleLogTime={handleLogTime}
        captureDraftField={captureDraftField}
        hierarchyOpen={hierarchyOpen}
        setHierarchyOpen={setHierarchyOpen}
        attachmentsKeepIds={attachmentsKeepIds}
        attachmentMetaMap={attachmentMetaMap}
        acceptAttr={acceptAttr}
        manageAttachHelperText={manageAttachHelperText}
        attachmentCfg={attachmentCfg}
        attachmentsOpen={attachmentsOpen}
        setAttachmentsOpen={setAttachmentsOpen}
        setPreselectExistingId={setPreselectExistingId}
        setAttachmentMetaMap={setAttachmentMetaMap}
        openAttachmentViewer={openAttachmentViewer}
        confirmOpen={confirmOpen}
        confirmCfg={confirmCfg}
        confirmWarnBlockingChild={confirmWarnBlockingChild}
        confirmSetProgress100={confirmSetProgress100}
        setConfirmSetProgress100={setConfirmSetProgress100}
        setConfirmOpen={setConfirmOpen}
        setConfirmCfg={setConfirmCfg}
        applyStatusChange={applyStatusChange}
        logTimeOpen={logTimeOpen}
        setLogTimeOpen={setLogTimeOpen}
        existingLogEntries={existingLogEntries}
        sprintData={sprintData}
        logTimeDateBounds={logTimeDateBounds}
        issuePath={issuePath}
        setLoadingActivity={setLoadingActivity}
        setActivity={setActivity}
        onIncreaseProgress={() => setLocalProgress((p) => Math.min(100, p + 1))}
        onDecreaseProgress={() => setLocalProgress((p) => Math.max(0, p - 1))}
        onProgressChange={setLocalProgress}
        getSafeProjectId={getSafeProjectId}
        draftSections={draftSections}
        metrics={metrics}
        setHeaderErr={setHeaderErr}
        showEstimatedHours={showEstimatedHours}
        showActualHours={showActualHours}
        maxPerDayHHMM={maxPerDayHHMM}
        setAttachmentsKeepIds={setAttachmentsKeepIds}
        tab={tab}
        setTab={setTab}
        reloadChildren={async () => {
          setLoadingChildren(true);
          try {
            setChildren(
              (await taskService.getChildrenByParentShortId(taskId)) || []
            );
          } finally {
            setLoadingChildren(false);
          }
        }}
        reloadComments={async () => {
          setLoadingComments(true);
          try {
            setComments((await taskService.getCommentsByTaskId(taskId)) || []);
          } finally {
            setLoadingComments(false);
          }
        }}
        reloadActivity={async () => {
          setLoadingActivity(true);
          try {
            const act = await taskService.getActivityLogsByTaskId(taskId);
            setActivity(
              (act || []).sort(
                (a: any, b: any) =>
                  new Date(b.occurredAt).getTime() -
                  new Date(a.occurredAt).getTime()
              )
            );
          } finally {
            setLoadingActivity(false);
          }
        }}
        reloadBreadcrumbs={reloadBreadcrumbs}
        preselectExistingId={preselectExistingId}
      />
    </div>
  );
}
