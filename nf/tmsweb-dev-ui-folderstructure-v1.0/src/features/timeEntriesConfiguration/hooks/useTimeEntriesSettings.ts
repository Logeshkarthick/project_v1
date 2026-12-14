"use client";

import { useState, useCallback, useEffect } from "react";
import {
  timeEntriesService,
  TemplateResponseDTO,
  LeaveTypeDto,
  HolidayDto,
} from "../services/TimeEntriesService ";
import type { Option } from "../types/timeEntries.types";
import {
  PAST_PERIOD_OPTS,
  FUTURE_PERIOD_OPTS,
  ADMIN_ID,
  REGION_CODE,
} from "../constants/timeEntries.constants";
import {
  mapPeriodToUiOption,
  isHHMMValidWithin24,
  fromUserTypeEnum,
  fromActionEnum,
  toPastCanonical,
  toFutureCanonical,
  toUserTypeEnum,
  toActionEnum,
} from "../constants/timeEntries.helpers";

export function useTimeEntriesSettings() {
  // ── UI state ──────────────────────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success" as "success" | "error",
  });

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(t => ({ ...t, show: false })), 3500);
  };

  // ── Section 1: Max hours ──────────────────────────────────────────────────
  const [maxHours, setMaxHours] = useState("08:00");
  const [maxHoursError, setMaxHoursError] = useState("");

  // ── Section 2: Zero hours ─────────────────────────────────────────────────
  const [zeroHoursEnabled, setZeroHoursEnabled] = useState(false);
  const [zeroHoursLoading, setZeroHoursLoading] = useState(false);

  // ── Section 3: Past date ──────────────────────────────────────────────────
  const [pastEnabled, setPastEnabled] = useState(false);
  const [pastLoading, setPastLoading] = useState(false);
  const [pastEntryTypes, setPastEntryTypes] = useState<Option[]>([]);
  const [pastPeriod, setPastPeriod] = useState<Option>(PAST_PERIOD_OPTS[0]);
  const [pastDateConfigId, setPastDateConfigId] = useState<string | null>(null);

  // ── Section 4: Future date ────────────────────────────────────────────────
  const [futureEnabled, setFutureEnabled] = useState(false);
  const [futureLoading, setFutureLoading] = useState(false);
  const [futurePeriod, setFuturePeriod] = useState<Option>(FUTURE_PERIOD_OPTS[0]);
  const [futureDateConfigId, setFutureDateConfigId] = useState<string | null>(null);

  // ── Section 5: Leave & Holidays ───────────────────────────────────────────
  const [leaveHolidayEnabled, setLeaveHolidayEnabled] = useState(false);
  const [leaveHolidayLoading, setLeaveHolidayLoading] = useState(false);
  const [leaveTypeOpts, setLeaveTypeOpts] = useState<Option[]>([]);
  const [holidayOpts, setHolidayOpts] = useState<Option[]>([{ label: "All", value: "all" }]);
  const [leaveTypes, setLeaveTypes] = useState<Option[]>([]);
  const [leaveDuration, setLeaveDuration] = useState<Option[]>([{ label: "Full day", value: "full" }]);
  const [holidays, setHolidays] = useState<Option[]>([{ label: "All", value: "all" }]);

  // ── Section 6: Templates ─────────────────────────────────────────────────
  const [templateOpts, setTemplateOpts] = useState<Option[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<Option[]>([]);
  const [allActiveTemplateIds, setAllActiveTemplateIds] = useState<string[]>([]);

  // ── Section 7: Restricted statuses ───────────────────────────────────────
  const [statusOpts, setStatusOpts] = useState<Option[]>([]);
  const [restrictedStatuses, setRestrictedStatuses] = useState<Option[]>([
    { label: "Closed", value: "Closed" },
  ]);

  // ── Section 8: Exempt statuses ────────────────────────────────────────────
  const [exemptStatuses, setExemptStatuses] = useState<Option[]>([
    { label: "Closed", value: "Closed" },
    { label: "Deferred", value: "Deferred" },
  ]);
  const [exemptUserTypes, setExemptUserTypes] = useState<Option[]>([
    { label: "Approver", value: "Approver" },
  ]);
  const [exemptUserActions, setExemptUserActions] = useState<Option[]>([
    { label: "Reject", value: "Reject" },
    { label: "Unapprove", value: "Unapprove" },
  ]);

  // ── Section 9: Unlock config ──────────────────────────────────────────────
  const [unlockDays, setUnlockDays] = useState(1);
  const [unlockHours, setUnlockHours] = useState(0);
  const [unlockError, setUnlockError] = useState("");

  // ── Fetch all ─────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setPageLoading(true);
    try {
      const [cfgResult, statusMasterResult, templatesResult, leaveTypesResult, holidaysResult] =
        await Promise.allSettled([
          timeEntriesService.getFullConfig(),
          timeEntriesService.getStatusMaster(),
          timeEntriesService.getAllTemplates(),
          timeEntriesService.getAvailableLeaveTypes(),
          timeEntriesService.getAvailableHolidays(),
        ]);

      if (statusMasterResult.status === "fulfilled") {
        const all = statusMasterResult.value as string[];
        setStatusOpts(all.map(s => ({ label: s, value: s })));
      }

      if (templatesResult.status === "fulfilled") {
        const all = templatesResult.value as TemplateResponseDTO[];
        const active = all.filter(t => t.active);
        setTemplateOpts(active.map(t => ({ label: t.templateName, value: t.id })));
        setAllActiveTemplateIds(active.map(t => t.id));
      }

      if (leaveTypesResult.status === "fulfilled") {
        const ltData = leaveTypesResult.value as LeaveTypeDto[];
        setLeaveTypeOpts(ltData.map(lt => ({ label: lt.leaveType, value: lt.leaveType })));
      }

      if (holidaysResult.status === "fulfilled") {
        const hData = holidaysResult.value as HolidayDto[];
        setHolidayOpts([
          { label: "All", value: "all" },
          ...hData.map(h => ({ label: h.holidayName, value: h.id })),
        ]);
      }

      if (cfgResult.status === "fulfilled") {
        const cfg = cfgResult.value;

        if (cfg.maxHoursDisplay) setMaxHours(cfg.maxHoursDisplay);
        setZeroHoursEnabled(cfg.zeroHoursEnabled ?? false);

        setPastEnabled(cfg.pastDateEnabled ?? false);
        if (cfg.allowedEntryTypes?.length)
          setPastEntryTypes(cfg.allowedEntryTypes.map((v: string) => ({ label: v, value: v })));
        if (cfg.pastPeriodType)
          setPastPeriod(mapPeriodToUiOption(cfg.pastPeriodType, PAST_PERIOD_OPTS, PAST_PERIOD_OPTS[0]));

        setFutureEnabled(cfg.futureDateEnabled ?? false);
        if (cfg.futurePeriodType)
          setFuturePeriod(mapPeriodToUiOption(cfg.futurePeriodType, FUTURE_PERIOD_OPTS, FUTURE_PERIOD_OPTS[0]));

        setLeaveHolidayEnabled(cfg.leaveHolidayEnabled ?? false);
        if (cfg.leaveTypes?.length)
          setLeaveTypes(cfg.leaveTypes.map((lt: string) => ({ label: lt, value: lt })));
        if (cfg.leaveDurations?.length)
          setLeaveDuration(cfg.leaveDurations.map((ld: string) => ({ label: ld, value: ld })));
        if (cfg.holidayIds?.includes("ALL")) {
          setHolidays([{ label: "All", value: "all" }]);
        } else if (cfg.holidayIds?.length) {
          const hData = holidaysResult.status === "fulfilled" ? (holidaysResult.value as HolidayDto[]) : [];
          setHolidays(cfg.holidayIds.map((id: string) => {
            const h = hData.find(x => x.id === id);
            return h ? { label: h.holidayName, value: h.id } : { label: id, value: id };
          }));
        }

        if (cfg.restrictedTemplateIds?.length) {
          const allTemplates = templatesResult.status === "fulfilled" ? (templatesResult.value as TemplateResponseDTO[]) : [];
          setSelectedTemplates(cfg.restrictedTemplateIds.map((id: string) => {
            const t = allTemplates.find(x => x.id === id);
            return { label: t?.templateName ?? id, value: id };
          }));
        }

        if (cfg.restrictedStatuses?.length)
          setRestrictedStatuses(cfg.restrictedStatuses.map((s: string) => ({ label: s, value: s })));

        const g0 = cfg.groups?.[0];
        if (g0) {
          if (g0.userTypes?.length) setExemptUserTypes([fromUserTypeEnum(g0.userTypes[0])]);
          if (g0.exemptedStatuses?.length)
            setExemptStatuses(g0.exemptedStatuses.map((s: string) => ({ label: s, value: s })));
          if (g0.userActions?.length)
            setExemptUserActions(g0.userActions.map((a: string) => fromActionEnum(a)));
        }

        setUnlockDays(cfg.unlockValidityDays ?? 1);
        setUnlockHours(cfg.unlockValidityHours ?? 0);
      }
    } catch {
      // silent
    } finally {
      setPageLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Toggle handlers ───────────────────────────────────────────────────────
  const handleZeroHoursToggle = async (val: boolean) => {
    setZeroHoursLoading(true);
    try {
      await timeEntriesService.saveZeroHoursConfig({ enabled: val }, ADMIN_ID);
      setZeroHoursEnabled(val);
      showToast(`Zero hour entries ${val ? "enabled" : "disabled"}.`);
    } catch {
      showToast("Failed to update zero-hours setting.", "error");
    } finally {
      setZeroHoursLoading(false);
    }
  };

  const handlePastToggle = async (val: boolean) => {
    setPastLoading(true);
    try {
      if (pastDateConfigId) {
        await timeEntriesService.togglePastDateConfig(pastDateConfigId, val, ADMIN_ID);
      } else {
        const res = await timeEntriesService.createPastDateConfig({
          regionCodes: [REGION_CODE],
          enabled: val,
          allowedEntryTypes: pastEntryTypes.map(o => o.value),
          periodType: toPastCanonical(pastPeriod.value),
          updatedBy: ADMIN_ID,
        });
        setPastDateConfigId(res.id);
      }
      setPastEnabled(val);
      showToast(`Past date entries ${val ? "enabled" : "disabled"}.`);
    } catch {
      showToast("Failed to update past date setting.", "error");
    } finally {
      setPastLoading(false);
    }
  };

  const handleFutureToggle = async (val: boolean) => {
    setFutureLoading(true);
    try {
      if (futureDateConfigId) {
        await timeEntriesService.toggleFutureDateById(futureDateConfigId, val, ADMIN_ID);
      } else {
        const res = await timeEntriesService.createFutureDateConfig({
          regionCodes: [REGION_CODE],
          enabled: val,
          periodType: toFutureCanonical(futurePeriod.value),
          updatedBy: ADMIN_ID,
        });
        setFutureDateConfigId(res.id);
      }
      setFutureEnabled(val);
      showToast(`Future date entries ${val ? "enabled" : "disabled"}.`);
    } catch {
      showToast("Failed to update future date setting.", "error");
    } finally {
      setFutureLoading(false);
    }
  };

  const handleLeaveHolidayToggle = async (val: boolean) => {
    setLeaveHolidayLoading(true);
    try {
      await timeEntriesService.toggleLeaveHoliday(val, ADMIN_ID);
      setLeaveHolidayEnabled(val);
      showToast(`Leave/Holiday restriction ${val ? "enabled" : "disabled"}.`);
    } catch {
      showToast("Failed to update leave/holiday setting.", "error");
    } finally {
      setLeaveHolidayLoading(false);
    }
  };

  // ── Validation ────────────────────────────────────────────────────────────
  const validateMaxHours = (v: string): boolean => {
    const result = isHHMMValidWithin24(v);
    if (!result.ok) { setMaxHoursError(result.msg); return false; }
    setMaxHoursError("");
    return true;
  };

  const validateUnlock = (): boolean => {
    
  const totalHours = unlockDays * 24 + unlockHours;

    if (unlockDays < 0 || unlockDays > 3) { setUnlockError("Days can only be 0 or 3."); return false; }
    if (unlockHours < 0 || unlockHours > 72) { setUnlockError("Hours must be between 0 and 72."); return false; }

    if (totalHours === 0) {
      setUnlockError("Duration cannot be 0 hours.");
      return false;
    }
  
    if (totalHours > 72) {
      setUnlockError("Maximum unlock duration is 3 days (72 hours).");
      return false;
    }
      setUnlockError("");
    return true;
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!validateMaxHours(maxHours)) return;
    if (!validateUnlock()) return;
    setSaving(true);
    try {
      const isAllHolidays = holidays.some(o => o.value === "all");
      await timeEntriesService.saveFullConfig({
        maxHoursDisplay: maxHours,
        maxHoursActive: true,
        zeroHoursEnabled,
        pastDateEnabled: pastEnabled,
        allowedEntryTypes: pastEntryTypes.map(o => o.value),
        pastPeriodType: toPastCanonical(pastPeriod.value),
        regionCodes: [REGION_CODE],
        futureDateEnabled: futureEnabled,
        futurePeriodType: toFutureCanonical(futurePeriod.value),
        leaveHolidayEnabled,
        leaveTypes: leaveTypes.map(o => o.value),
        leaveDurations: leaveDuration.map(o => o.label),
        holidayIds: isAllHolidays ? ["All"] : holidays.map(o => o.value),
        allTemplatesByDefault: false,
        restrictedTemplateIds: selectedTemplates.map(o => o.value),
        restrictedStatuses: restrictedStatuses.map(s => s.value),
        groups: [{
          userTypes: exemptUserTypes.map(u => toUserTypeEnum(u.value)),
          exemptedStatuses: exemptStatuses.map(s => s.value),
          userActions: exemptUserActions.map(a => toActionEnum(a.value)),
        }],
        unlockValidityDays: unlockDays,
        unlockValidityHours: unlockHours,
      });
      await fetchAll();
      showToast("Configuration saved successfully.");
    } catch {
      showToast("Failed to save configuration. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  // ── Cancel ────────────────────────────────────────────────────────────────
  const handleCancel = () => setShowModal(true);
  const handleModalYes = () => { setShowModal(false); fetchAll(); };
  const handleModalNo = () => setShowModal(false);

  return {
    // UI state
    pageLoading, saving, showModal, toast,
    // Section 1
    maxHours, setMaxHours, maxHoursError, validateMaxHours,
    // Section 2
    zeroHoursEnabled, zeroHoursLoading, handleZeroHoursToggle,
    // Section 3
    pastEnabled, pastLoading, pastEntryTypes, setPastEntryTypes, pastPeriod, setPastPeriod, handlePastToggle,
    // Section 4
    futureEnabled, futureLoading, futurePeriod, setFuturePeriod, handleFutureToggle,
    // Section 5
    leaveHolidayEnabled, leaveHolidayLoading, leaveTypeOpts, holidayOpts,
    leaveTypes, setLeaveTypes, leaveDuration, setLeaveDuration, holidays, setHolidays, handleLeaveHolidayToggle,
    // Section 6
    templateOpts, selectedTemplates, setSelectedTemplates,
    // Section 7
    statusOpts, restrictedStatuses, setRestrictedStatuses,
    // Section 8
    exemptStatuses, setExemptStatuses, exemptUserTypes, setExemptUserTypes, exemptUserActions, setExemptUserActions,
    // Section 9
    unlockDays, setUnlockDays, unlockHours, setUnlockHours, unlockError,
    // Actions
    handleSave, handleCancel, handleModalYes, handleModalNo,
  };
}
