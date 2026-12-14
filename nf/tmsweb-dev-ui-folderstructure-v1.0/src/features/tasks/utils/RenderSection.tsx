import React from "react";
import { CreateTaskRenderContext, TemplateSection } from "../types/taskType";
import PrioritySelect from "./PrioritySelect";
import EmployeeLookupSelect from "./EmployeeLookupSelect";

import {
  Calendar,
  Clock,
  FileText,
  OctagonAlert,
  UserPlus,
} from "lucide-react";
import PeriodPicker from "./PeriodPicker";
import HoursEstimatorModal from "./HoursEstimatorModal";
import RichTextEditor from "./RichTextEditor";
import { sectionKeyFromName, toCamel } from "./formUtils";

function FieldIcon({ label }: { label: string }) {
  const l = (label || "").toLowerCase();

  if (l.includes("priority")) {
    return <OctagonAlert className="w-4 h-4 text-slate-500" />;
  }
  if (l.includes("assign")) {
    return <UserPlus className="w-4 h-4 text-slate-500" />;
  }
  if (l.includes("planned") || l.includes("period") || l.includes("date")) {
    return <Calendar className="w-4 h-4 text-slate-500" />;
  }
  if (
    l.includes("estimated") ||
    l.includes("actual") ||
    l.includes("hours") ||
    l.includes("time")
  ) {
    return <Clock className="w-4 h-4 text-slate-500" />;
  }
  if (l.includes("description") || l.includes("note")) {
    return <FileText className="w-4 h-4 text-slate-500" />;
  }

  // fallback: small grey dot
  // return <Circle className="w-4 h-4 text-slate-500" />;
}

export default function renderSection(
  sec: TemplateSection,
  ctx: CreateTaskRenderContext,
  injectAttachment = false
) {
  const {
    /* ---- session ---- */
    effectiveProjectId,
    employeeId,
    systemRoleName,

    /* ---- attachments ---- */
    newAttachments,
    setAttachmentsOpen,
    handleRemoveLocalFile,

    /* ---- releases & sprints ---- */
    releases,
    sprints,
    selectedReleaseId,
    selectedSprintId,
    onPickRelease,
    onPickSprint,
    periodMode,

    /* ---- periods ---- */
    plannedPeriod,
    actualPeriod,
    setPlannedPeriod,
    setActualPeriod,
    setPeriodBackToValues,

    /* ---- hours ---- */
    hoursModalOpen,
    setHoursModalOpen,
    hoursByDay,
    setHoursByDay,
    showEstimatedHours,
    showActualHours,
    maxPerDayHHMM,
    getDisplayHHMMTotal,

    /* ---- validation ---- */
    fieldErrors,
    fieldTouched,
    values,
    validateSingleField,
    setDescTouched,
    descTouched,
    setFieldErrors,

    /* ---- employee lookup ---- */
    assignableEmployees,
    assignableEmployeesLoading,

    /* ---- handlers ---- */
    handleChange,
    getFieldPath,
  } = ctx;

  const sKey = sectionKeyFromName(sec.sectionName);

  // Build the list once, then split into normal vs long, so we can render
  // all normal fields first (keeps 4-per-row tight) and long fields at the end.
  const activeFields = (sec.customFields || []).filter(
    (f) => f.active !== false
  );

  const isLongField = (f: any) => {
    const lc = (f.customFieldName || "").toLowerCase();
    return (
      f.customFieldType === "MULTI_LINE_TEXT" ||
      lc === "description" ||
      lc === "comments" ||
      lc === "comment"
    );
  };

  const normalFields = activeFields.filter((f) => {
    const lc = (f.customFieldName || "").toLowerCase();
    return lc !== "issue name" && lc !== "status" && !isLongField(f);
  });

  const longFields = activeFields.filter((f) => isLongField(f));

  const isIssueDetailsSection = ["issue detail", "issue details"].includes(
    String(sec.sectionName || "")
      .trim()
      .toLowerCase()
  );

  if (isIssueDetailsSection) {
    const score = (f: any) => {
      const name = String(f.customFieldName || "").toLowerCase();
      const type = String(f.customFieldType || "").toUpperCase();

      // 1) Priority
      if (name.includes("priority")) return 0;

      // 2) Assigned To — single EMPLOYEE lookup
      if (
        type === "LOOKUP" &&
        String(f?.config?.lookupSource || "").toUpperCase() === "EMPLOYEE" &&
        f?.config?.allowMultiple === false
      )
        return 1;
      if (name.includes("assigned")) return 1.5; // fallback if label differs

      // 3) Release Version
      if (name.includes("release") || name.includes("version")) return 2;

      // 4) Sprint
      if (name.includes("sprint")) return 3;

      // 5) Planned Period
      if (
        type === "PERIOD" &&
        (name.includes("planned") || name.includes("planning"))
      )
        return 4;

      // 6) Estimated Hours
      if (type === "HOURS" && name.includes("estimated")) return 5;

      // 7) Actual Period
      if (type === "PERIOD" && name.includes("actual")) return 6;

      // 8) Actual Hours
      if (type === "HOURS" && name.includes("actual")) return 7;

      // Unknowns go to the end
      return 999;
    };

    normalFields.sort((a, b) => score(a) - score(b));
  }

  return (
    <div
      key={sec.sectionId}
      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
    >
      <div className="mb-3">
        {String(sec.sectionName || "")
          .trim()
          .toLowerCase() === "issue details" ? (
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">
              {sec.sectionName}
            </span>
          </div>
        ) : (
          <div className="font-semibold text-slate-800">{sec.sectionName}</div>
        )}
      </div>

      {/* Strict 4-per-row grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* --- NORMAL (short) FIELDS FIRST --- */}
        {normalFields.map((f) => {
          const fieldName = f.customFieldName || "";
          const lc = fieldName.toLowerCase();
          const key = toCamel(fieldName);

          // [ INSERT — Release Version dropdown]
          if (
            /(release|version)/i.test(fieldName) &&
            !/sprint/i.test(fieldName)
          ) {
            const fieldCtx = { sKey, key };

            if (releases.length === 0) {
              return (
                <div key={f.id} className="col-span-1">
                  <label className="block text-xs text-slate-500 mb-1">
                    {fieldName}
                  </label>
                  <select
                    disabled
                    className="w-full rounded-md border px-3 py-2 bg-slate-100 text-slate-400"
                  >
                    <option>No releases available</option>
                  </select>
                </div>
              );
            }

            const activeReleases = releases.filter((r) => r.active);
            return (
              <div key={f.id} className="col-span-1">
                <label className="block text-xs text-slate-500 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>
                <select
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900"
                  value={selectedReleaseId}
                  onChange={(e) => onPickRelease(e.target.value, fieldCtx)}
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
                {fieldTouched[getFieldPath(sKey, key)] &&
                  fieldErrors[getFieldPath(sKey, key)] && (
                    <p className="mt-1 text-xs text-red-500">
                      {fieldErrors[getFieldPath(sKey, key)]}
                    </p>
                  )}
              </div>
            );
          }

          // [2.7 INSERT — Sprint dropdown (filters by selected release)]
          if (/sprint/i.test(fieldName)) {
            const fieldCtx = { sKey, key };

            if (sprints.length === 0) {
              return (
                <div key={f.id} className="col-span-1">
                  <label className="block text-xs text-slate-500 mb-1">
                    {fieldName}
                  </label>
                  <select
                    disabled
                    className="w-full rounded-md border px-3 py-2 bg-slate-100 text-slate-400"
                  >
                    <option>No sprints available</option>
                  </select>
                </div>
              );
            }

            const sprintsForRelease = selectedReleaseId
              ? sprints.filter((s) => s.releaseId === selectedReleaseId)
              : sprints;

            return (
              <div key={f.id} className="col-span-1">
                <label className="block text-xs text-slate-500 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>
                <select
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900"
                  value={selectedSprintId}
                  onChange={(e) => onPickSprint(e.target.value, fieldCtx)}
                >
                  <option value="" hidden>
                    Select
                  </option>
                  {sprintsForRelease.map((s) => (
                    // <option key={s.id} value={s.id}>
                    <option key={`${s.id}-${s.releaseId}`} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          // PRIORITY (SINGLE_SELECT) with dot
          if (f.customFieldType === "SINGLE_SELECT" && lc === "priority") {
            const options = Array.isArray(f.config?.options)
              ? f.config!.options
              : [];
            const val = (values[sKey]?.[key] ?? "") as string;
            return (
              <div key={f.id} className="col-span-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 mb-1">
                  <FieldIcon label="Priority" />
                  <span>Priority</span>
                </label>
                <PrioritySelect
                  label=""
                  value={val}
                  options={options}
                  onChange={(v) => handleChange(sKey, key, v, f)}
                />
              </div>
            );
          }

          // EMPLOYEE LOOKUP (single)
          if (
            f.customFieldType === "LOOKUP" &&
            String(f?.config?.lookupSource || "").toUpperCase() ===
              "EMPLOYEE" &&
            f?.config?.allowMultiple === false
          ) {
            const val = (values[sKey]?.[key] ?? "") as string;
            const lf = String(f?.config?.lookupField || "").trim();
            const displayField =
              lf === "employeeEmailId" ? "employeeEmailId" : undefined;

            return (
              <div key={f.id} className="col-span-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>
                <EmployeeLookupSelect
                  label=""
                  value={val}
                  onChange={(v) => handleChange(sKey, key, v, f)}
                  employees={assignableEmployees}
                  loading={assignableEmployeesLoading}
                  selfEmployeeId={employeeId}
                  placeholder="Select"
                  displayField={displayField}
                />
              </div>
            );
          }
          // ----- LOOKUP: RELEASE -----
          if (
            f.customFieldType === "LOOKUP" &&
            String(f?.config?.lookupSource || "").toUpperCase() === "RELEASE"
          ) {
            const fieldCtx = { sKey, key };

            const activeReleases = releases.filter((r) => r.active);

            return (
              <div key={f.id} className="col-span-1">
                <label className="block text-xs text-slate-500 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>

                <select
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={selectedReleaseId}
                  onChange={(e) => onPickRelease(e.target.value, fieldCtx)}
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
              </div>
            );
          }

          // ----- LOOKUP: SPRINT -----
          if (
            f.customFieldType === "LOOKUP" &&
            String(f?.config?.lookupSource || "").toUpperCase() === "SPRINT"
          ) {
            const fieldCtx = { sKey, key };

            const sprintsForRelease = selectedReleaseId
              ? sprints.filter((s) => s.releaseId === selectedReleaseId)
              : sprints;

            return (
              <div key={f.id} className="col-span-1">
                <label className="block text-xs text-slate-500 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>

                <select
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                  value={selectedSprintId}
                  onChange={(e) => onPickSprint(e.target.value, fieldCtx)}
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
              </div>
            );
          }

          // PERIOD fields (Planned/Actual) with selectable window control
          if (f.customFieldType === "PERIOD") {
            const isPlanned = lc.includes("planned");
            const range = isPlanned ? plannedPeriod : actualPeriod;

            function normalizeDay(d?: Date) {
              if (!d) return undefined;
              const x = new Date(d);
              x.setHours(0, 0, 0, 0);
              return x;
            }

            let minDate: Date | undefined;
            let maxDate: Date | undefined;

            // Compute allowed window based on project period mode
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
              // none -> from today onwards
              const t = new Date();
              t.setHours(0, 0, 0, 0);
              minDate = t;
              // maxDate stays undefined
            }

            return (
              <div key={f.id} className="col-span-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>
                <PeriodPicker
                  value={range}
                  onChange={(r) => {
                    if (isPlanned) {
                      setPlannedPeriod(r);
                      setPeriodBackToValues(sKey, key, r);
                    } else {
                      setActualPeriod(r); // user-chosen only
                      // setPeriodBackToValues(sKey, key, r);
                      handleChange(sKey, key, r, f);
                    }
                  }}
                  placeholder={
                    (periodMode === "sprint" || periodMode === "release") &&
                    !minDate
                      ? "Select a Sprint/Release to enable dates"
                      : "Select period"
                  }
                  // Allow in-window selection only; no auto selection
                  minDate={minDate}
                  maxDate={maxDate}
                />
              </div>
            );
          }

          // HOURS fields
          if (f.customFieldType === "HOURS") {
            const isEstimated = lc.includes("estimated");
            const isActualHours = lc.includes("actual");

            // Respect templateSettings visibility
            if (isEstimated && !showEstimatedHours) return null;
            if (isActualHours && !showActualHours) return null;

            if (isEstimated) {
              const total =
                getDisplayHHMMTotal(hoursByDay) ||
                (values[sKey]?.[key] as string) ||
                "00:00";

              return (
                <div key={f.id} className="col-span-1">
                  <label className="flex items-center gap-2 text-xs text-slate-700 mb-1">
                    <FieldIcon label={fieldName} />
                    <span>{fieldName}</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHoursModalOpen(true)}
                      className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 text-left hover:bg-slate-50 cursor-pointer"
                      title={
                        maxPerDayHHMM
                          ? `Per-day max: ${maxPerDayHHMM}`
                          : "Click to set date-wise hours"
                      }
                    >
                      {total}
                    </button>
                  </div>

                  {/* Modal */}
                  <HoursEstimatorModal
                    open={hoursModalOpen}
                    onClose={() => setHoursModalOpen(false)}
                    onSave={(byDay, totalHHMM) => {
                      setHoursByDay(byDay);
                      handleChange(sKey, key, totalHHMM); // store total in the field
                    }}
                    onCancel={() => setHoursModalOpen(false)}
                    period={plannedPeriod}
                    initial={hoursByDay}
                    maxPerDayHHMM={maxPerDayHHMM || undefined} // <-- NEW (cap per-day)
                  />
                </div>
              );
            }

            if (isActualHours) {
              const v = ((values[sKey]?.[key] as string) ||
                f?.config?.duration ||
                "00:00") as string;
              return (
                <div key={f.id} className="col-span-1">
                  <label className="flex items-center gap-2 text-xs text-slate-700 mb-1">
                    <FieldIcon label={fieldName} />
                    <span>{fieldName}</span>
                  </label>
                  <input
                    type="text"
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-slate-50 text-slate-500"
                    value={v}
                    disabled
                    aria-disabled
                  />
                </div>
              );
            }
          }

          // INTEGER fields (e.g., Story Point)
          if (f.customFieldType === "INTEGER") {
            const cfg = f.config || {};
            const min = typeof cfg.min === "number" ? cfg.min : undefined;
            const max = typeof cfg.max === "number" ? cfg.max : undefined;
            const val = values[sKey]?.[key];

            return (
              <div key={f.id} className="col-span-1">
                <label className="block text-xs text-slate-500 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>
                <input
                  type="number"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900"
                  value={val ?? ""}
                  min={min}
                  max={max}
                  onChange={(e) => {
                    const num =
                      e.target.value === "" ? "" : Number(e.target.value);
                    handleChange(sKey, key, num);
                  }}
                />
              </div>
            );
          }

          // SIMPLE single select
          if (f.customFieldType === "SINGLE_SELECT") {
            const options = Array.isArray(f.config?.options)
              ? f.config!.options
              : [];
            return (
              <div key={f.id} className="col-span-1">
                <label className="block text-xs text-slate-500 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>
                {/* <select
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900"
                    value={(values[sKey]?.[key] ?? "") as string}
                    onChange={(e) => handleChange(sKey, key, e.target.value)}
                  > */}
                <select
                  value={(values[sKey]?.[key] ?? "") as string}
                  onChange={(e) => handleChange(sKey, key, e.target.value, f)}
                  className={`w-full rounded-md px-3 py-2 text-sm border ${
                    fieldTouched[getFieldPath(sKey, key)] &&
                    fieldErrors[getFieldPath(sKey, key)]
                      ? "border-red-500"
                      : "border-slate-200"
                  }`}
                >
                  <option value="" disabled hidden>
                    Select
                  </option>
                  {options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          // DEFAULT single-line text
          return (
            <div key={f.id} className="col-span-1">
              <label className="block text-xs text-slate-500 mb-1">
                <FieldIcon label={fieldName} />
                <span>{fieldName}</span>
              </label>
              {/* <input
                  type="text"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400"
                  value={(values[sKey]?.[key] ?? "") as string}
                  onChange={(e) => handleChange(sKey, key, e.target.value)}
                  placeholder="Type here"
                /> */}
              <input
                type="text"
                value={(values[sKey]?.[key] ?? "") as string}
                onChange={(e) => handleChange(sKey, key, e.target.value, f)}
                className={`w-full rounded-md px-3 py-2 text-sm border ${
                  fieldTouched[getFieldPath(sKey, key)] &&
                  fieldErrors[getFieldPath(sKey, key)]
                    ? "border-red-500"
                    : "border-slate-200"
                }`}
                placeholder="Type here"
              />

              {/* ERROR MESSAGE */}
              {fieldTouched[getFieldPath(sKey, key)] &&
                fieldErrors[getFieldPath(sKey, key)] && (
                  <p className="mt-1 text-xs text-red-500">
                    {fieldErrors[getFieldPath(sKey, key)]}
                  </p>
                )}
            </div>
          );
        })}
        {/* --- LONG FIELDS AFTER (full row) --- */}
        {longFields.map((f) => {
          const fieldName = f.customFieldName || "";
          const lc = fieldName.toLowerCase();
          const key = toCamel(fieldName);

          // Use RichTextEditor for Description only
          if (lc === "description") {
            const html = (values[sKey]?.[key] as string) || "";
            return (
              <div key={f.id} className="col-span-full">
                <label className="flex items-center gap-2 text-xs text-slate-700 mb-1">
                  <FieldIcon label={fieldName} />
                  <span>{fieldName}</span>
                </label>

                {/* Description as Rich Text */}
                {/* <RichTextEditor
                    key={`desc-${sKey}-${key}`} // <- important to keep instance stable
                    value={html}
                    onChange={(cleanHtml) =>
                      handleChange(sKey, key, cleanHtml, f)
                    }
                    className="bg-white"
                  /> */}
                <RichTextEditor
                  key={`desc-${sKey}-${key}`}
                  value={html}
                  onChange={(cleanHtml) => {
                    handleChange(sKey, key, cleanHtml, f);
                  }}
                  onBlur={() => {
                    const path = getFieldPath(sKey, key);
                    setDescTouched((prev) => ({ ...prev, [path]: true }));

                    // run validation explicitly
                    const error = validateSingleField(f, html, {
                      releases,
                      sprints,
                      employeeIds: new Set(
                        assignableEmployees.map((e) => String(e.id))
                      ),
                    });

                    setFieldErrors((prev) => ({
                      ...prev,
                      [path]: error || "",
                    }));
                  }}
                  className="bg-white"
                />
                {descTouched[getFieldPath(sKey, key)] &&
                  fieldErrors[getFieldPath(sKey, key)] && (
                    <p className="mt-1 text-xs text-red-500">
                      {fieldErrors[getFieldPath(sKey, key)]}
                    </p>
                  )}
              </div>
            );
          }

          // Fallback: keep your old textarea for other multi-line fields
          return (
            <div key={f.id} className="col-span-full">
              <label className="flex items-center gap-2 text-xs text-slate-700 mb-1">
                <FieldIcon label={fieldName} />
                <span>{fieldName}</span>
              </label>
              <textarea
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400"
                rows={3}
                value={(values[sKey]?.[key] ?? "") as string}
                onChange={(e) => handleChange(sKey, key, e.target.value)}
                placeholder="Type here"
              />
            </div>
          );
        })}

        {injectAttachment && (
          <div className="col-span-full">
            <button
              type="button"
              className="text-blue-600 text-sm underline underline-offset-2 cursor-pointer"
              onClick={() => setAttachmentsOpen(true)}
              title="Add or preview attachments"
            >
              + Add Attachments
            </button>

            {/* Show chips for local-selected files */}
            {newAttachments.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {newAttachments.map((f, idx) => (
                  <div
                    key={`${f.name}-${idx}`}
                    className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
                    title={f.name}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3 w-3 text-slate-500"
                      aria-hidden="true"
                    >
                      <path
                        d="M16.5 6.5l-9 9a3 3 0 104.243 4.243l9-9A5 5 0 107.379 3.379l-6.5 6.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="truncate max-w-[220px]">{f.name}</span>
                    <button
                      type="button"
                      aria-label="Remove file"
                      className="ml-1 rounded-full p-1 hover:bg-slate-200 cursor-pointer"
                      onClick={() => handleRemoveLocalFile(idx)}
                      title="Remove file"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 text-slate-600"
                      >
                        <path
                          d="M18 6L6 18M6 6l12 12"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </button>
                    {/* Clicking the chip also opens the modal */}
                    <button
                      type="button"
                      className="rounded-full px-2 py-0.5 bg-white/70 hover:bg-white text-slate-700"
                      onClick={() => setAttachmentsOpen(true)}
                      title="Preview"
                    >
                      Preview
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
