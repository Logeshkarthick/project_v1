"use client";
// src/features/workforce/hooks/useModifyWorkforce.ts

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { employeeService } from "../services/workforceService";
import { systemRoleService } from "../services/systemRoleService";
import { ApproverLevel, type ApproverData, type BackendApprover } from "../types/workforce.types";
import type { OptionDto } from "../types/workforce.types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const isApproverLevel = (v: string): v is ApproverLevel =>
  (Object.values(ApproverLevel) as string[]).includes(v);

export const toApproverLevel = (v: string): ApproverLevel => {
  if (v === "1") return ApproverLevel.L1;
  if (v === "2") return ApproverLevel.L2;
  if (isApproverLevel(v)) return v as ApproverLevel;
  const upper = `L${v}`.toUpperCase();
  if (isApproverLevel(upper)) return upper as ApproverLevel;
  throw new Error(`Invalid approver level: ${v}`);
};

export function useModifyWorkforce() {
  const router = useRouter();

  // ── Session data ──────────────────────────────────────────────────────────
  const [workforceId, setWorkforceId] = useState("");
  const [workforceName, setWorkforceName] = useState("");
  const [workforceNumber, setWorkforceNumber] = useState("");
  const [mappingId, setMappingId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectRoleId, setProjectRoleId] = useState("");
  const [systemRoleId, setSystemRoleId] = useState("");
  const [assignmentStartDate, setAssignmentStartDate] = useState("");
  const [assignmentEndDate, setAssignmentEndDate] = useState("");
  const [sourceSystem, setSourceSystem] = useState("");

  // ── Dropdown data ─────────────────────────────────────────────────────────
  const [approvers, setApprovers] = useState<ApproverData[]>([]);
  const [projectRoles, setProjectRoles] = useState<OptionDto[]>([]);
  const [systemRoles, setSystemRoles] = useState<OptionDto[]>([]);
  const [employees, setEmployees] = useState<{ id: string; name: string; systemRoleName?: string }[]>([]);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const dismissToast = useCallback(() => setToast(null), []);
  const isRMO = (sourceSystem || "").toUpperCase() === "RMO";

  const minToday = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();

  // ── Read sessionStorage ───────────────────────────────────────────────────
  useEffect(() => {
    try {
      setWorkforceId(sessionStorage.getItem("modify.workforceId") || "");
      setWorkforceName(sessionStorage.getItem("modify.workforceName") || "");
      setWorkforceNumber(sessionStorage.getItem("modify.workforceNumber") || "");
      setMappingId(sessionStorage.getItem("modify.mappingId") || "");
      setProjectId(sessionStorage.getItem("modify.projectId") || "");
      setProjectRoleId(sessionStorage.getItem("modify.projectRoleId") || "");
      setSystemRoleId(sessionStorage.getItem("modify.systemRoleId") || "");
      setAssignmentStartDate(sessionStorage.getItem("modify.assignmentStartDate") || "");
      setAssignmentEndDate(sessionStorage.getItem("modify.assignmentEndDate") || "");
      setSourceSystem(sessionStorage.getItem("modify.sourceSystem") || "");
    } catch {}
  }, []);

  // ── Load project name ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!projectId) return;
    let cancelled = false;
    (async () => {
      try {
        const proj = await employeeService.getProjectByProjectId(projectId);
        if (cancelled) return;
        if (proj) setProjectName(proj.projectName ?? "");
      } catch (e) {
        console.error("Project load failed", e);
      }
    })();
    return () => { cancelled = true; };
  }, [projectId]);

  // ── Load dropdowns ────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [roles, sysRoles, emps] = await Promise.all([
          employeeService.getActiveProjectRoles(),
          employeeService.getActiveSystemRoles(),
          employeeService.getActiveEmployees(),
        ]);
        setProjectRoles(roles);
        setSystemRoles(sysRoles);
        setEmployees(emps);
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
        setError("Failed to load dropdown data");
      }
    };
    fetchDropdowns();
  }, []);

  // ── Fallback approver rows ────────────────────────────────────────────────
  const fallbackApproverRows: ApproverData[] = useMemo(() => {
    return (Object.values(ApproverLevel) as ApproverLevel[]).map((lvl) => ({
      level: lvl,
      systemRoleId: "",
      systemRoleName: "",
      primaryEmployeeId: "",
      secondaryEmployeeId: "",
      eligibleEmployees: employees || [],
    }));
  }, [employees]);

  // ── Load approver hierarchy ───────────────────────────────────────────────
  useEffect(() => {
    if (!systemRoleId) return;
    const loadReportsTo = async () => {
      try {
        const res = await systemRoleService.getReportsToBySystemRoleId(systemRoleId);
        if (!res?.levels) return;
        const mapped: ApproverData[] = res.levels.map((lvl: any) => ({
          level: toApproverLevel(lvl.level),
          systemRoleId: lvl.reportsToSystemRoleId,
          systemRoleName: lvl.reportsToSystemRoleName,
          primaryEmployeeId: "",
          primaryEmployeeName: "",
          secondaryEmployeeId: "",
          secondaryEmployeeName: "",
          eligibleEmployees: employees || [],
        }));
        setApprovers(mapped);
      } catch (err) {
        console.error("Failed to load reportsTo hierarchy", err);
      }
    };
    loadReportsTo();
  }, [systemRoleId]);

  // ── Reload + merge approver data ──────────────────────────────────────────
  const reloadApprovers = async () => {
    try {
      const data = await employeeService.getAllProjectsByEmployeeId(workforceId);
      const records = Array.isArray(data) ? data : [data];
      const record = records.find((r: any) => r.mapping?.projectId === projectId || r.projectId === projectId) || records[0];
      if (!record) return;

      const approverList: BackendApprover[] = record.approvers || [];
      const normalizeLevel = (val: any): string => {
        if (!val) return "";
        return "L" + String(val).toUpperCase().replace(/[^0-9]/g, "");
      };

      setApprovers((prev) =>
        prev.map((row) => {
          const rowLevel = normalizeLevel(row.level);
          const match = approverList.find((a) => normalizeLevel(a.level) === rowLevel);
          return {
            ...row,
            approverId: match?.approverId ?? undefined,
            primaryEmployeeId: match?.primaryEmployeeId ?? row.primaryEmployeeId ?? "",
            primaryEmployeeName: match?.primaryEmployeeName ?? row.primaryEmployeeName ?? "",
            secondaryEmployeeId: match?.secondaryEmployeeId ?? row.secondaryEmployeeId ?? "",
            secondaryEmployeeName: match?.secondaryEmployeeName ?? row.secondaryEmployeeName ?? "",
          };
        })
      );
    } catch (err) {
      console.error("Failed to reload approvers:", err);
    }
  };

  useEffect(() => {
    if (!workforceId || !projectId) return;
    reloadApprovers();
  }, [workforceId, projectId]);

  // ── Validation ────────────────────────────────────────────────────────────
  const validate = (): boolean => {
    if (isRMO) return true;
    const errs: Record<string, string> = {};
    if (!mappingId) errs.mappingId = "Missing mappingId";
    if (!projectRoleId) errs.projectRoleId = "Project role is required";
    if (!systemRoleId) errs.systemRoleId = "System role is required";
    if (!assignmentStartDate) errs.assignmentStartDate = "Start date is required";
    if (!assignmentEndDate) errs.assignmentEndDate = "End date is required";
    if (assignmentStartDate && assignmentStartDate < minToday)
      errs.assignmentStartDate = "Start date cannot be before today";
    if (assignmentStartDate && assignmentEndDate && assignmentEndDate < assignmentStartDate)
      errs.assignmentEndDate = "End date must be after start date";
    setError(Object.values(errs)[0] || null);
    return Object.keys(errs).length === 0;
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!validate()) return;
    try {
      setLoading(true);
      setError(null);

      if (!isRMO) {
        await employeeService.updateAssignedWorkforce({
          mappingId, projectRoleId, systemRoleId, assignmentStartDate, assignmentEndDate,
        });
      }

      const selected = approvers.filter((a) => a.primaryEmployeeId || a.secondaryEmployeeId);
      let successMsg = isRMO ? "Approvers updated successfully" : "Workforce updated successfully";

      if (projectId && selected.length > 0) {
        for (const a of selected) {
          await employeeService.updateApprover({
            approverId: a.approverId || null,
            employeeId: workforceId,
            projectId,
            systemRoleId,
            reportsToSystemRoleId: a.systemRoleId,
            level: a.level,
            primaryEmployeeId: a.primaryEmployeeId || null,
            secondaryEmployeeId: a.secondaryEmployeeId || null,
          });
        }
        await new Promise((resolve) => setTimeout(resolve, 300));
        await reloadApprovers();
        if (!isRMO) successMsg = "Workforce and approvers updated successfully";
      }

      setToast({ message: successMsg, type: "success" });
      setTimeout(() => { router.push(`/projects/${projectId}?refresh=${Date.now()}`); }, 1500);
    } catch (err: any) {
      console.error(err);
      setToast({ message: err?.message || "Failed to save", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleApproverChange = (index: number, field: keyof ApproverData, value: string) => {
    const updated = [...approvers];
    updated[index] = { ...updated[index], [field]: value };
    if (field === "primaryEmployeeId") {
      const emp = employees.find((e) => e.id === value);
      updated[index].primaryEmployeeName = emp?.name ?? "";
    }
    if (field === "secondaryEmployeeId") {
      const emp = employees.find((e) => e.id === value);
      updated[index].secondaryEmployeeName = emp?.name ?? "";
    }
    setApprovers(updated);
  };

  const handleCancelClick = () => setShowConfirmModal(true);
  const handleConfirmLeave = () => { setShowConfirmModal(false); router.back(); };
  const handleStay = () => setShowConfirmModal(false);

  return {
    // Session/form state
    workforceId, workforceName, workforceNumber,
    mappingId, projectId, projectName,
    projectRoleId, setProjectRoleId,
    systemRoleId, setSystemRoleId,
    assignmentStartDate, setAssignmentStartDate,
    assignmentEndDate, setAssignmentEndDate,
    sourceSystem, isRMO, minToday,
    // Dropdown data
    approvers, projectRoles, systemRoles, employees,
    // UI state
    loading, error, toast, showConfirmModal,
    dismissToast,
    // Actions
    handleSave, handleApproverChange,
    handleCancelClick, handleConfirmLeave, handleStay,
  };
}
