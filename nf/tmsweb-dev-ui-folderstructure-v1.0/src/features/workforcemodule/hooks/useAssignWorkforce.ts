"use client";
// src/features/workforce/hooks/useAssignWorkforce.ts

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { employeeService } from "../services/workforceService";
import type { OptionDto, AssignWorkforceForm } from "../types/workforce.types";

const EMPTY_FORM: AssignWorkforceForm = {
  employeeIds: [],
  projectRoleId: "",
  systemRoleId: "",
  assignmentStartDate: "",
  assignmentEndDate: "",
};

const getTodayDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

export function useAssignWorkforce() {
  const router = useRouter();

  const [employees, setEmployees] = useState<OptionDto[]>([]);
  const [projectRoles, setProjectRoles] = useState<OptionDto[]>([]);
  const [systemRoles, setSystemRoles] = useState<OptionDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [form, setForm] = useState<AssignWorkforceForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const minDate = getTodayDate();

  // Load projectId + project name from sessionStorage
  useEffect(() => {
    const id = sessionStorage.getItem("projectId");
    if (!id) return;
    setProjectId(id);
    let cancelled = false;
    (async () => {
      try {
        const proj = await employeeService.getProjectByProjectId(id);
        if (cancelled) return;
        if (proj) setProjectName(proj.projectName ?? "");
      } catch (e) {
        console.error("Project load failed", e);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Load dropdowns
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [emp, pr, sr] = await Promise.all([
          employeeService.getActiveEmployees(),
          employeeService.getActiveProjectRoles(),
          employeeService.getActiveSystemRoles(),
        ]);
        setEmployees(emp);
        setProjectRoles(pr);
        setSystemRoles(sr);
      } catch (err) {
        console.error("Dropdown load failed", err);
        setToastMessage(" Failed to load dropdown data. Please refresh.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.employeeIds.length) e.employeeIds = "Workforce is required";
    if (!form.projectRoleId) e.projectRoleId = "Project role is required";
    if (!form.systemRoleId) e.systemRoleId = "System role is required";
    if (!form.assignmentStartDate) e.assignmentStartDate = "Start date is required";
    if (!form.assignmentEndDate) e.assignmentEndDate = "End date is required";
    if (form.assignmentStartDate && new Date(form.assignmentStartDate) < new Date(minDate))
      e.assignmentStartDate = "Start date cannot be before today";
    if (form.assignmentStartDate && form.assignmentEndDate && new Date(form.assignmentEndDate) < new Date(form.assignmentStartDate))
      e.assignmentEndDate = "End date must be after start date";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const formatDateForInput = (d: string) => {
    if (!d) return "";
    const date = new Date(d);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setTouched({});
  };

  const onSave = async () => {
    setTouched({ employeeIds: true, projectRoleId: true, systemRoleId: true, assignmentStartDate: true, assignmentEndDate: true });
    if (!validate()) return;
    try {
      setSubmitting(true);
      await Promise.all(
        form.employeeIds.map((employeeId) =>
          employeeService.assign({
            employeeId,
            projectId,
            projectRoleId: form.projectRoleId,
            systemRoleId: form.systemRoleId,
            assignmentStartDate: form.assignmentStartDate,
            assignmentEndDate: form.assignmentEndDate,
            sourceSystem: "TMS",
          })
        )
      );
      setToastMessage("Workforce assigned successfully!");
      resetForm();
    } catch (err) {
      console.error("Assignment failed", err);
      setToastMessage(" Failed to assign workforce. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const onCancel = () => {
    resetForm();
    router.back();
  };

  const dismissToast = useCallback(() => setToastMessage(""), []);

  return {
    // Data
    employees, projectRoles, systemRoles,
    loading, submitting, projectId, projectName,
    form, setForm, errors, touched, setTouched,
    showConfirmModal, setShowConfirmModal,
    toastMessage, dismissToast,
    minDate, formatDateForInput,
    // Actions
    onSave, onCancel,
  };
}
