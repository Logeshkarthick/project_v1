"use client";

import React from "react";
import {
  MultiSelect,
  SingleSelect,
  Toggle,
  FieldRow,
  ErrorBanner,
  Spinner,
  UnsavedModal,
  Toast,
} from "./TimeEntriesUI";
import type { Option } from "../types/timeEntries.types";
import {
  TYPE_OF_ENTRY_OPTS,
  PAST_PERIOD_OPTS,
  FUTURE_PERIOD_OPTS,
  LEAVE_DURATION_OPTS,
  LEAVE_TYPE_FALLBACK_OPTS,
  USER_TYPE_OPTS,
  USER_ACTION_OPTS,
  cardStyle,
  cardHeaderStyle,
} from "../constants/timeEntries.constants";

interface TimeEntriesSettingsViewProps {
  // UI state
  saving: boolean;
  showModal: boolean;
  toast: { show: boolean; message: string; type: "success" | "error" };
  // Section 1
  maxHours: string;
  setMaxHours: (v: string) => void;
  maxHoursError: string;
  validateMaxHours: (v: string) => boolean;
  // Section 2
  zeroHoursEnabled: boolean;
  zeroHoursLoading: boolean;
  handleZeroHoursToggle: (v: boolean) => void;
  // Section 3
  pastEnabled: boolean;
  pastLoading: boolean;
  pastEntryTypes: Option[];
  setPastEntryTypes: (v: Option[]) => void;
  pastPeriod: Option;
  setPastPeriod: (v: Option) => void;
  handlePastToggle: (v: boolean) => void;
  // Section 4
  futureEnabled: boolean;
  futureLoading: boolean;
  futurePeriod: Option;
  setFuturePeriod: (v: Option) => void;
  handleFutureToggle: (v: boolean) => void;
  // Section 5
  leaveHolidayEnabled: boolean;
  leaveHolidayLoading: boolean;
  leaveTypeOpts: Option[];
  holidayOpts: Option[];
  leaveTypes: Option[];
  setLeaveTypes: (v: Option[]) => void;
  leaveDuration: Option[];
  setLeaveDuration: (v: Option[]) => void;
  holidays: Option[];
  setHolidays: (v: Option[]) => void;
  handleLeaveHolidayToggle: (v: boolean) => void;
  // Section 6
  templateOpts: Option[];
  selectedTemplates: Option[];
  setSelectedTemplates: (v: Option[]) => void;
  // Section 7
  statusOpts: Option[];
  restrictedStatuses: Option[];
  setRestrictedStatuses: (v: Option[]) => void;
  // Section 8
  exemptStatuses: Option[];
  setExemptStatuses: (v: Option[]) => void;
  exemptUserTypes: Option[];
  setExemptUserTypes: (v: Option[]) => void;
  exemptUserActions: Option[];
  setExemptUserActions: (v: Option[]) => void;
  // Section 9
  unlockDays: number;
  setUnlockDays: (v: number) => void;
  unlockHours: number;
  setUnlockHours: (v: number) => void;
  unlockError: string;
  // Actions
  handleSave: () => void;
  handleCancel: () => void;
  handleModalYes: () => void;
  handleModalNo: () => void;
}

export function TimeEntriesSettingsView(props: TimeEntriesSettingsViewProps) {
  const {
    saving, showModal, toast,
    maxHours, setMaxHours, maxHoursError, validateMaxHours,
    zeroHoursEnabled, zeroHoursLoading, handleZeroHoursToggle,
    pastEnabled, pastLoading, pastEntryTypes, setPastEntryTypes, pastPeriod, setPastPeriod, handlePastToggle,
    futureEnabled, futureLoading, futurePeriod, setFuturePeriod, handleFutureToggle,
    leaveHolidayEnabled, leaveHolidayLoading, leaveTypeOpts, holidayOpts,
    leaveTypes, setLeaveTypes, leaveDuration, setLeaveDuration, holidays, setHolidays, handleLeaveHolidayToggle,
    templateOpts, selectedTemplates, setSelectedTemplates,
    statusOpts, restrictedStatuses, setRestrictedStatuses,
    exemptStatuses, setExemptStatuses, exemptUserTypes, setExemptUserTypes, exemptUserActions, setExemptUserActions,
    unlockDays, setUnlockDays, unlockHours, setUnlockHours, unlockError,
    handleSave, handleCancel, handleModalYes, handleModalNo,
  } = props;

  const inlineRow: React.CSSProperties = {
    display: "flex", alignItems: "center", gap: "14px",
    marginBottom: "18px", flexWrap: "wrap",
  };
  const sectionLabel: React.CSSProperties = {
    fontSize: "13.5px", color: "#1F2937", fontWeight: 500,
  };
  const numStyle: React.CSSProperties = { color: "black", fontWeight: 700 };
  const numInput: React.CSSProperties = {
    width: "64px", padding: "5px 10px", border: "1px solid #D1D5DB",
    borderRadius: "7px", fontSize: "13px", color: "#374151",
    textAlign: "center", outline: "none", background: "#fff",
  };
  const infoIcon: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    width: "16px", height: "16px", borderRadius: "50%", background: "#E0E7FF",
    color: "#4338CA", fontSize: "10px", fontWeight: 700, cursor: "default",
    marginLeft: "6px", flexShrink: 0,
  };

  const statusFallback = statusOpts.length
    ? statusOpts
    : [
        { label: "Closed", value: "Closed" },
        { label: "Carried & Closed", value: "Carried & Closed" },
        { label: "Deferred", value: "Deferred" },
      ];

  return (
    <div style={{ fontFamily: "'Inter','Segoe UI',sans-serif", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "0 32px 100px", maxWidth: "860px" }}>

        {/* ════ 1. Maximum hours per day ════════════════════════════════════ */}
        <div style={inlineRow}>
          <span style={sectionLabel}>
            <span style={numStyle}>1.</span> Maximum allowable hours per day{" "}
            <span style={{ color: "#EF4444", fontWeight: 700 }}>*</span>
          </span>
          <input
            type="text"
            value={maxHours}
            onChange={e => { const v = e.target.value; setMaxHours(v); validateMaxHours(v); }}
            placeholder="hh:mm"
            style={{ ...numInput, width: "78px", borderColor: maxHoursError ? "#EF4444" : "#D1D5DB" }}
          />
          <span style={{ fontSize: "12px", color: "#6B7280" }}>hrs</span>
        </div>
        {maxHoursError && (
          <div style={{ marginTop: "-14px", marginBottom: "12px", fontSize: "12px", color: "#EF4444" }}>
            {maxHoursError}
          </div>
        )}

        {/* ════ 2. Zero hours ═══════════════════════════════════════════════ */}
        <div style={inlineRow}>
          <span style={sectionLabel}>
            <span style={numStyle}>2.</span> Allow time entries with <strong>0</strong> hours
          </span>
          <Toggle enabled={zeroHoursEnabled} onChange={handleZeroHoursToggle} loading={zeroHoursLoading} />
        </div>

        {/* ════ 3. Past date entries ════════════════════════════════════════ */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={sectionLabel}>
              <span style={numStyle}>3.</span> Allow time entries for past days within payroll SLA
              <span style={infoIcon} title="Past date entries allowed only within current pay cycle for unapproved entries.">i</span>
            </span>
            <Toggle enabled={pastEnabled} onChange={handlePastToggle} loading={pastLoading} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" as const }}>
            <span style={{ fontSize: "13px", color: "#374151", flexShrink: 0 }}>Past date entries allowed for</span>
            <div style={{ flex: 1, minWidth: "180px", maxWidth: "340px" }}>
              <MultiSelect values={pastEntryTypes} options={TYPE_OF_ENTRY_OPTS} onChange={setPastEntryTypes} placeholder="Select type..." />
            </div>
            <span style={{ fontSize: "13px", color: "#374151" }}>status within</span>
            <SingleSelect value={pastPeriod} options={PAST_PERIOD_OPTS} onChange={setPastPeriod} />
          </div>
        </div>

        {/* ════ 4. Future date entries ══════════════════════════════════════ */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={sectionLabel}>
              <span style={numStyle}>4.</span> Allow time entries for future date
              <span style={infoIcon} title="Future date entries allowed only within current pay cycle.">i</span>
            </span>
            <Toggle enabled={futureEnabled} onChange={handleFutureToggle} loading={futureLoading} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" as const }}>
            <span style={{ fontSize: "13px", color: "#374151", flexShrink: 0 }}>Future date entries allowed within</span>
            <SingleSelect value={futurePeriod} options={FUTURE_PERIOD_OPTS} onChange={setFuturePeriod} />
          </div>
        </div>

        {/* ════ 5. Restrict – Leaves & Holidays ════════════════════════════ */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <span style={sectionLabel}>
              <span style={numStyle}>5.</span> Restrict time entries for leaves and holidays
            </span>
            <Toggle enabled={leaveHolidayEnabled} onChange={handleLeaveHolidayToggle} loading={leaveHolidayLoading} />
          </div>
          <FieldRow label="Leave Type">
            <MultiSelect
              values={leaveTypes}
              options={leaveTypeOpts.length ? leaveTypeOpts : LEAVE_TYPE_FALLBACK_OPTS}
              onChange={setLeaveTypes}
              placeholder="Select leave types..."
              disabled={!leaveHolidayEnabled}
            />
          </FieldRow>
          <FieldRow label="Leave Duration">
            <MultiSelect values={leaveDuration} options={LEAVE_DURATION_OPTS} onChange={setLeaveDuration} disabled={!leaveHolidayEnabled} />
          </FieldRow>
          <FieldRow label="Holiday">
            <MultiSelect
              values={holidays}
              options={holidays.length > 0 && !holidays.some(o => o.value === "all") ? holidayOpts.filter(o => o.value !== "all") : holidayOpts}
              onChange={selected => {
                const last = selected[selected.length - 1];
                if (last?.value === "all") setHolidays([{ label: "All", value: "all" }]);
                else setHolidays(selected.filter(o => o.value !== "all"));
              }}
              placeholder="Select holidays..."
              disabled={!leaveHolidayEnabled}
            />
          </FieldRow>
        </div>

        {/* ════ 6. Restrict – Templates ═════════════════════════════════════ */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px", flexWrap: "wrap" as const }}>
          <span style={{ ...sectionLabel, flexShrink: 0 }}>
            <span style={numStyle}>6.</span> Restrict time entries for the following templates
          </span>
          <div style={{ flex: 1, minWidth: "180px", maxWidth: "400px" }}>
            <MultiSelect
              values={selectedTemplates}
              options={templateOpts.length ? templateOpts : [{ label: "Templates", value: "templates" }]}
              onChange={setSelectedTemplates}
              placeholder="Select templates..."
            />
          </div>
        </div>

        {/* ════ 7. Restrict – Status ════════════════════════════════════════ */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "14px", flexWrap: "wrap" as const }}>
          <span style={{ ...sectionLabel, flexShrink: 0 }}>
            <span style={numStyle}>7.</span> Restrict time entries for the following status
          </span>
          <div style={{ flex: 1, minWidth: "180px", maxWidth: "400px" }}>
            <MultiSelect values={restrictedStatuses} options={statusFallback} onChange={setRestrictedStatuses} placeholder="Select statuses..." />
          </div>
        </div>

        {/* ════ 8. Exempt – Status Exception ═══════════════════════════════ */}
        <div style={{ ...cardStyle, marginBottom: "14px" }}>
          <div style={{ ...cardHeaderStyle, marginBottom: "14px" }}>
            <span style={sectionLabel}>
              <span style={numStyle}>8.</span> Exempt time entries for the status{" "}
              <span style={{ color: "#EF4444", fontWeight: 700 }}>*</span>
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", flexWrap: "wrap" as const }}>
            <span style={{ fontSize: "13px", color: "#374151", flexShrink: 0 }}>Exempt for status</span>
            <div style={{ flex: 1, minWidth: "180px", maxWidth: "380px" }}>
              <MultiSelect values={exemptStatuses} options={statusFallback} onChange={setExemptStatuses} placeholder="Select statuses..." />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px", flexWrap: "wrap" as const }}>
            <span style={{ fontSize: "13px", color: "#374151", flexShrink: 0 }}>when the</span>
            <div style={{ flex: 1, minWidth: "140px", maxWidth: "260px" }}>
              <MultiSelect values={exemptUserTypes} options={USER_TYPE_OPTS} onChange={setExemptUserTypes} />
            </div>
            <span style={{ fontSize: "13px", color: "#374151", flexShrink: 0 }}>performs</span>
            <div style={{ flex: 1, minWidth: "180px", maxWidth: "320px" }}>
              <MultiSelect values={exemptUserActions} options={USER_ACTION_OPTS} onChange={setExemptUserActions} />
            </div>
          </div>
        </div>

        {/* ════ 9. Unlock time entry validity duration ══════════════════════ */}
        <div style={cardStyle}>
          <div style={{ ...cardHeaderStyle, marginBottom: "14px" }}>
            <span style={sectionLabel}>
              <span style={numStyle}>9.</span> Unlock time entry validity duration{" "}
              <span style={{ color: "#EF4444", fontWeight: 700 }}>*</span>
            </span>
          </div>
          {unlockError && <ErrorBanner msg={unlockError} />}
          <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" as const, marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="number" min={0} max={1} value={unlockDays}
                onChange={e => {
                  const v = Math.max(0, Math.min(1, isNaN(Number(e.target.value)) ? 0 : Number(e.target.value)));
                  setUnlockDays(v);
                  if (v === 1) setUnlockHours(0);
                }}
                style={{ ...numInput, width: "64px" }}
              />
              <span style={{ fontSize: "13px", color: "#374151" }}>Days</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="number" min={0} max={24} value={unlockHours}
                onChange={e => {
                  let v = Math.max(0, Math.min(24, isNaN(Number(e.target.value)) ? 0 : Number(e.target.value)));
                  if (unlockDays === 1) v = 0;
                  setUnlockHours(v);
                }}
                style={{ ...numInput, width: "64px" }}
              />
              <span style={{ fontSize: "13px", color: "#374151" }}>Hours</span>
            </div>
          </div>
          <p style={{ fontSize: "12px", color: "#6B7280", margin: "4px 0 0" }}>
            Applies to Timesheet unlock and Approval unlock. System auto re-locks after configured duration.
          </p>
        </div>

        {/* ════ Action Buttons ══════════════════════════════════════════════ */}
        <div style={{ display: "flex", gap: "12px", marginTop: "28px" }}>
          <button
            onClick={handleCancel}
            disabled={saving}
            style={{
              padding: "10px 32px", borderRadius: "24px",
              border: "1.5px solid #2D71A2", background: "#fff",
              color: "#2D71A2", fontSize: "13.5px", fontWeight: 500,
              cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.5 : 1,
            }}
            onMouseEnter={e => { if (!saving) (e.currentTarget as HTMLButtonElement).style.borderColor = "#9CA3AF"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#2D71A2"; }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: "10px 32px", borderRadius: "24px", border: "none",
              background: "linear-gradient(#2D71A2,#9193DE)",
              color: "#fff", fontSize: "13.5px", fontWeight: 600,
              cursor: saving ? "wait" : "pointer",
              boxShadow: "0 4px 14px rgba(79,70,229,0.35)",
              display: "flex", alignItems: "center", gap: "8px",
              opacity: saving ? 0.8 : 1,
            }}
          >
            {saving && <Spinner />}
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {showModal && <UnsavedModal onYes={handleModalYes} onNo={handleModalNo} />}
      <Toast show={toast.show} message={toast.message} type={toast.type} />
    </div>
  );
}
