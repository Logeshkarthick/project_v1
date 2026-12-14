"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import FormActions from "@/shared/components/Buttons/FormActions";
import ConfirmDialog from "@/shared/components/Dialogs/ConfirmDialog";
import { showToast } from "@/shared/Toast/toast";

import SystemRoleNameField from "@/features/system-role/forms/CreateSystemRole/SystemRoleNameField";
import SystemRoleSelectFields from "@/features/system-role/forms/CreateSystemRole/SystemRoleSelectFields";
import SelectInput from "@/shared/components/Inputs/SelectInput";
import SystemRolePermissionsContainer from "@/features/system-role/forms/CreateSystemRole/SystemRolePermissionsContainer";

import {
  systemRoleService,
  SystemRoleOption,
} from "@/features/system-role/services/systemRoleService";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

type SelectedPermission = {
  permissionId: string;
  permissionCategoryId?: string;
  permissionSubCategoryId?: string;
};

type Option = { label: string; value: string };

type ApproverRow = {
  reportsToRoleId: string;
  level: string;
};

const MAX_APPROVER_ROWS = 9;
const ROLE_NAME_REGEX = /^[A-Za-z0-9_]+$/;

export default function CreateSystemRoleContainer() {
  const router = useRouter();
  const employeeNumber =
    useSelector((state: RootState) => state.auth.user?.employeeId) ?? "";

  /* ===================== STATE ===================== */
  const [roleName, setRoleName] = useState("");
  const [reportsToRoleId, setReportsToRoleId] = useState("");
  const [level] = useState("L1");

  const [approverRows, setApproverRows] = useState<ApproverRow[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<
    SelectedPermission[]
  >([]);

  const [systemRoleOptions, setSystemRoleOptions] = useState<
    SystemRoleOption[]
  >([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const toastShownRef = useRef(false);

  const roleDropdownOptions: Option[] = useMemo(
    () =>
      systemRoleOptions.map((r) => ({ label: r.systemRoleName, value: r.id })),
    [systemRoleOptions],
  );
  const isDuplicateRoleName = useMemo(() => {
    const name = roleName.trim().toLowerCase();
    if (!name) return false;

    return systemRoleOptions.some(
      (r) => r.systemRoleName?.trim().toLowerCase() === name,
    );
  }, [roleName, systemRoleOptions]);

  useEffect(() => {
    loadSystemRoles();
  }, []);

  const loadSystemRoles = async () => {
    setRolesLoading(true);
    try {
      const options = await systemRoleService.getSystemRoleOptions();
      setSystemRoleOptions(options);
    } catch (err) {
      console.error("Failed to load system roles", err);
      if (!toastShownRef.current) {
        showToast("error", "Failed to load system roles");
        toastShownRef.current = true;
      }
    } finally {
      setRolesLoading(false);
    }
  };

  const getLabelByValue = (value: string) =>
    roleDropdownOptions.find((o) => o.value === value)?.label ?? "Select";

  /* ===================== 🔑 NEW: FILTER HELPERS ===================== */
  const getFilteredRoleOptions = (
    allOptions: Option[],
    blockedIds: string[],
  ): Option[] => {
    const blocked = new Set(blockedIds.filter(Boolean));
    return allOptions.filter((o) => !blocked.has(o.value));
  };

  const getSelectedRoleIdsBeforeIndex = (index: number): string[] => {
    const ids: string[] = [];

    // L1
    if (reportsToRoleId) ids.push(reportsToRoleId);

    // L2 .. currentIndex-1
    approverRows.slice(0, index).forEach((r) => {
      if (r.reportsToRoleId) ids.push(r.reportsToRoleId);
    });

    return ids;
  };

  /* ===================== ADD / REMOVE ===================== */
  const addApproverRow = () => {
    if (!reportsToRoleId || reportsToRoleId === "" || !level || level === "") {
      showToast("error", "Add the approver for L1 first");
      return;
    }
    if (approverRows.length > 0) {
      const lastRow = approverRows[approverRows.length - 1];
      if (!lastRow.reportsToRoleId || lastRow.reportsToRoleId === "") {
        showToast("error", `Add the approver for ${lastRow.level} first`);
        return;
      }
    }
    const totalLevels = 1 + approverRows.length;

    if (totalLevels >= 10) {
      showToast(
        "info",
        `You have already reached the maximum allowed limit of 10`,
      );
      return;
    }

    setApproverRows((prev) => [
      ...prev,
      { reportsToRoleId: "", level: `L${prev.length + 2}` },
    ]);
  };

  const updateApproverRow = (index: number, roleId: string) => {
    setApproverRows((prev) =>
      prev.map((row, i) =>
        i === index ? { ...row, reportsToRoleId: roleId } : row,
      ),
    );
  };

  const removeApproverRow = (index: number) => {
    setApproverRows((prev) => {
      const filtered = prev.filter((_, i) => i !== index);

      return filtered.map((row, idx) => ({
        ...row,
        level: `L${idx + 2}`,
      }));
    });
  };
  const validateContinuousLevels = (combined: ApproverRow[]): boolean => {
    const levelNumbers = combined
      .map((a) => Number(a.level.replace("L", "")))
      .sort((a, b) => a - b);

    for (let i = 0; i < levelNumbers.length; i++) {
      if (levelNumbers[i] !== i + 1) {
        showToast(
          "error",
          "Approver levels must be continuous. Please ensure there are no missing levels (e.g., L3 cannot be skipped).",
        );
        return false;
      }
    }
    return true;
  };
  /* ===================== SAVE ===================== */
  const handleSave = async () => {
    const trimmedName = roleName.trim().replace(/\s+/g, "");

    if (!trimmedName) {
      showToast("error", "System role name is required");
      return;
    }

    if (!ROLE_NAME_REGEX.test(trimmedName)) {
      showToast(
        "error",
        "System role name can contain only alphabets,numbers and underscore",
      );
      return;
    }
    if (isDuplicateRoleName) {
      showToast("error", "System role already exists");
      return;
    }
    if (selectedPermissions.length === 0) {
      showToast(
        "error",
        "At least one permission must be selected for a system role",
      );
      return;
    }
    const combinedApprovers = [
      { reportsToRoleId, level: "L1" },
      ...approverRows,
    ];

    if (combinedApprovers.some((a) => !a.reportsToRoleId)) {
      showToast("error", "Please select Reports to for all levels");
      return;
    }
    if (!validateContinuousLevels(combinedApprovers)) {
      return;
    }

    setSaving(true);
    try {
      await systemRoleService.createSystemRole({
        systemRoleName: trimmedName,
        active: true,
        employeeNumber: employeeNumber,
        reportsTo: combinedApprovers.map((a) => ({
          level: a.level.replace("L", ""),
          reportsToSystemRoleId: a.reportsToRoleId,
        })),
        permissions: selectedPermissions.map((p) => ({
          permissionId: p.permissionId,
          permissionCategoryId: p.permissionCategoryId,
          permissionSubCategoryId: p.permissionSubCategoryId,
        })),
      });

      showToast("success", `${roleName} created successfully`);
      router.push("/viewSystemRole");
    } catch (err: any) {
      showToast("error", err?.message || "Failed to create system role");
    } finally {
      setSaving(false);
    }
  };

  /* ===================== UI ===================== */
  return (
    <div className="max-w-8xl mx-auto">
      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="text-xl font-bold text-black">Create System Role</h1>
        <FormActions
          onSave={handleSave}
          onCancel={() => setCancelConfirmOpen(true)}
          disableSave={
            !roleName.trim() ||
            !reportsToRoleId ||
            saving ||
            isDuplicateRoleName
          }
        />
      </div>

      {/* ---------- MAIN ---------- */}

      <div className="mb-6 w-[320px]">
        <SystemRoleNameField
          value={roleName}
          onChange={(value: string) => {
            const filtered = value.replace(/[^A-Za-z0-9_]/g, "");
            setRoleName(filtered);
          }}
        />
        {roleName.trim() && isDuplicateRoleName && (
          <div className="text-sm text-red-600 mt-1">
            System role already exists
          </div>
        )}
      </div>

      {/*REPORTS TO + LEVEL */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4 max-w-2xl">
        <SystemRoleSelectFields
          reportsTo={reportsToRoleId}
          onReportsToChange={setReportsToRoleId}
          level="L1"
          onLevelChange={() => {}}
          reportsToOptions={roleDropdownOptions}
          levelOptions={[{ label: "L1", value: "L1" }]}
        />
      </div>

      {/* ADD APPROVER */}
      <button
        type="button"
        onClick={addApproverRow}
        className="mt-1 text-sm font-medium text-black flex items-center gap-2"
        disabled={rolesLoading}
      >
        <span className="w-5 h-5 flex items-center justify-center rounded-full border border-black text-sm leading-none shrink-0">
          +
        </span>
        <span className="underline">Add Approver</span>
      </button>

      {approverRows.length > 0 && (
        <div className="mt-4 space-y-4">
          {approverRows.map((row, idx) => {
            const filteredOptions = getFilteredRoleOptions(
              roleDropdownOptions,
              getSelectedRoleIdsBeforeIndex(idx),
            );

            return (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  <SelectInput
                    label="Reports to"
                    value={getLabelByValue(row.reportsToRoleId)}
                    options={["Select", ...filteredOptions.map((o) => o.label)]}
                    onChange={(label) => {
                      if (label === "Select") {
                        updateApproverRow(idx, "");
                        return;
                      }
                      const selected = filteredOptions.find(
                        (o) => o.label === label,
                      );
                      updateApproverRow(idx, selected?.value ?? "");
                    }}
                    required
                  />

                  <SelectInput
                    label="For the level"
                    value={row.level}
                    options={[row.level]}
                    onChange={() => {}}
                    disabled
                    required
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={addApproverRow}
                      className="px-3 py-2 text-sm rounded border border-blue-500 text-blue-700 hover:bg-blue-50"
                      disabled={false}
                    >
                      + Add
                    </button>

                    <button
                      type="button"
                      onClick={() => removeApproverRow(idx)}
                      className="px-3 py-2 text-sm rounded border border-gray-300 hover:bg-gray-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ---------- PERMISSIONS ---------- */}
      <div className="pt-6">
        <SystemRolePermissionsContainer
          selected={selectedPermissions}
          onChange={setSelectedPermissions}
        />
      </div>

      <ConfirmDialog
        open={cancelConfirmOpen}
        title="Unsaved Changes"
        message="Are you sure you want to leave this page? Changes will not be saved."
        confirmLabel="Yes"
        cancelLabel="No"
        confirmVariant="primary"
        onConfirm={() => router.push("/viewSystemRole")}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </div>
  );
}
