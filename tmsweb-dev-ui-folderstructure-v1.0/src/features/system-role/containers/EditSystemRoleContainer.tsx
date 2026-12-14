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
import { decryptData } from "@/utils/Crypto/crypto";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

type Option = { label: string; value: string };
type ApproverRow = { reportsToRoleId: string; level: string };

const MAX_APPROVER_ROWS = 9;
const ROLE_NAME_REGEX = /^[A-Za-z0-9_]+$/;
const buildLevelOptions = (max: number): Option[] =>
  Array.from({ length: max }, (_, i) => {
    const v = `L${i + 1}`;
    return { label: v, value: v };
  });

type Props = { roleId: string };
type SelectedPermission = {
  permissionId: string;
  permissionCategoryId?: string;
  permissionSubCategoryId?: string | null;
};
export default function EditSystemRoleContainer({ roleId }: Props) {
  const router = useRouter();
  const employeeId =
    useSelector((state: RootState) => state.auth.user?.employeeId) ?? "";
  const [roleName, setRoleName] = useState("");
  const [reportsToRoleId, setReportsToRoleId] = useState("");
  const [level, setLevel] = useState("");
  const [approverRows, setApproverRows] = useState<ApproverRow[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<
    SelectedPermission[]
  >([]);
  const [systemRoleOptions, setSystemRoleOptions] = useState<
    SystemRoleOption[]
  >([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [loadingRole, setLoadingRole] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const toastShownRef = useRef(false);
  const levelOptions = useMemo(() => buildLevelOptions(10), []);
  const primaryLevelOptions = useMemo(() => {
    return [...levelOptions.filter((opt) => opt.value === "L1")];
  }, [levelOptions]);
  const roleDropdownOptions: Option[] = useMemo(
    () =>
      systemRoleOptions
        .filter((r) => String(r.id).trim() !== String(roleId).trim())
        .map((r) => ({
          label: r.systemRoleName,
          value: r.id,
        })),
    [systemRoleOptions, roleId],
  );

  const getFilteredRoleOptions = (
    allOptions: Option[],
    blockedIds: string[],
  ): Option[] => {
    const blocked = new Set(blockedIds.filter(Boolean));
    return allOptions.filter((o) => !blocked.has(o.value));
  };

  const getSelectedRoleIdsBeforeIndex = (index: number): string[] => {
    const ids: string[] = [];
    if (reportsToRoleId) ids.push(reportsToRoleId);
    approverRows.slice(0, index).forEach((r) => {
      if (r.reportsToRoleId) ids.push(r.reportsToRoleId);
    });
    return ids;
  };
  const getNextLevel = (idx: number) => `L${idx + 2}`;
  useEffect(() => {
    loadSystemRoles();
  }, []);

  useEffect(() => {
    if (systemRoleOptions.length > 0) {
      loadExistingRole();
    }
  }, [systemRoleOptions, roleId]);

  const loadSystemRoles = async () => {
    setRolesLoading(true);
    try {
      const options = await systemRoleService.getSystemRoleOptions();
      setSystemRoleOptions(options);
    } catch {
      if (!toastShownRef.current) {
        showToast("error", "Failed to load system roles");
        toastShownRef.current = true;
      }
    } finally {
      setRolesLoading(false);
    }
  };
  const validateContinuousLevels = (combined: ApproverRow[]): boolean => {
    console.log("test");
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
  const loadExistingRole = async () => {
    setLoadingRole(true);
    try {
      const data = await systemRoleService.getSystemRoleFullById(roleId);
      if (!data?.systemRole) {
        showToast("error", "Role not found");
        router.push("/viewSystemRole");
        return;
      }
      const role = data.systemRole;
      setRoleName(role.systemRoleName);
      const levels = data.reportsTo?.levels ?? [];
      if (levels.length > 0) {
        const sorted = [...levels].sort(
          (a, b) => Number(a.level) - Number(b.level),
        );
        if (sorted.length > 0) {
          setLevel(`L${sorted[0].level}`); // Ensures it starts as "L1"
          setReportsToRoleId(sorted[0].reportsToSystemRoleId);
          setApproverRows(
            sorted.slice(1).map((l) => ({
              level: `L${l.level}`,
              reportsToRoleId: l.reportsToSystemRoleId,
            })),
          );
        }
      }
      // const permissionIds = data.permissions?.map((p: any) => p.permissionId) ?? [];
      // setSelectedPermissions(permissionIds);
      const permissionObjects =
        data.permissions?.map((p: any) => ({
          permissionId: p.permissionId,
          permissionCategoryId: p.permissionCategoryId,
          permissionSubCategoryId: p.permissionSubCategoryId ?? null,
        })) ?? [];

      setSelectedPermissions(permissionObjects);
    } catch (err) {
      console.error(err);
      showToast("error", "Failed to load role details");
      router.push("/viewSystemRole");
    } finally {
      setLoadingRole(false);
    }
  };

  const addApproverRow = () => {
    if (!reportsToRoleId) {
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
        "You have already reached the maximum allowed limit of 10",
      );
      return;
    }
    setApproverRows((prev) => [
      ...prev,
      { reportsToRoleId: "", level: getNextLevel(prev.length) },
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

      return filtered.map((row, newIndex) => ({
        ...row,
        level: `L${newIndex + 2}`,
      }));
    });
  };

  const isDuplicateRoleName = useMemo(() => {
    const name = roleName.trim().toLowerCase();
    if (!name) return false;

    return systemRoleOptions.some(
      (r) => r.systemRoleName.trim().toLowerCase() === name && r.id !== roleId,
    );
  }, [roleName, systemRoleOptions, roleId]);

  const handleSave = async () => {
    const trimmedName = roleName.trim();

    /* ===================== VALIDATIONS ===================== */
    if (!trimmedName) {
      showToast("error", "System role name is required");
      return;
    }
    if (!ROLE_NAME_REGEX.test(trimmedName)) {
      showToast(
        "error",
        "System role name can contain only alphabets, numbers and underscore",
      );
      return;
    }
    if (isDuplicateRoleName) {
      showToast("error", "System role name already exists");
      return;
    }

    const combinedApprovers = [
      { reportsToRoleId, level: "L1" },
      ...approverRows,
    ];

    if (combinedApprovers.some((a) => !a.reportsToRoleId)) {
      showToast("error", "Please select Reports To for all levels");
      return;
    }

    if (!validateContinuousLevels(combinedApprovers)) {
      return;
    }
    if (selectedPermissions.length === 0) {
      showToast(
        "error",
        "At least one permission must be selected for a system role",
      );
      return;
    }

    setSaving(true);

    try {
      // 1. Perform change detection for specific toasts
      const originalData =
        await systemRoleService.getSystemRoleFullById(roleId);
      const isNameChanged =
        originalData.systemRole.systemRoleName !== trimmedName;

      const originalHierarchy = originalData.reportsTo?.levels || [];
      const isReportsChanged =
        JSON.stringify(originalHierarchy) !==
        JSON.stringify(
          combinedApprovers.map((a) => ({
            level: a.level.replace("L", ""),
            reportsToSystemRoleId: a.reportsToRoleId,
          })),
        );

      const originalPerms = originalData.permissions || [];
      const isPermissionsChanged =
        originalPerms.length !== selectedPermissions.length ||
        !selectedPermissions.every((sp) =>
          originalPerms.some((op: any) => op.permissionId === sp.permissionId),
        );

      await systemRoleService.updateSystemRole(roleId, {
        systemRoleName: trimmedName,
        active: true,
        employeeNumber: employeeId,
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

      // 3. Show specific update toasts
      if (isNameChanged) {
        showToast("success", `System role name updated for ${trimmedName}`);
      } else if (isReportsChanged) {
        showToast("success", `Approvers updated for ${trimmedName}`);
      } else if (isPermissionsChanged) {
        showToast("success", `Permissions updated for ${trimmedName}`);
      } else {
        showToast("success", `${trimmedName} updated successfully`);
      }

      router.push("/viewSystemRole");
    } catch (err: any) {
      showToast("error", "Update failed, please try again");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-8xl mx-auto">
      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="text-xl font-bold text-black">Edit System Role</h1>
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

      <div className="mt-6">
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

        {approverRows.map((row, idx) => {
          const filteredOptions = getFilteredRoleOptions(
            roleDropdownOptions,
            getSelectedRoleIdsBeforeIndex(idx),
          );

          return (
            <div
              key={idx}
              className="border border-gray-200 rounded-lg p-4 mt-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <SelectInput
                  label="Reports to"
                  value={
                    filteredOptions.find((o) => o.value === row.reportsToRoleId)
                      ?.label ?? "Select"
                  }
                  options={["Select", ...filteredOptions.map((o) => o.label)]}
                  onChange={(label) => {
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

      <div className="pt-6">
        <SystemRolePermissionsContainer
          selected={selectedPermissions}
          onChange={setSelectedPermissions}
        />
      </div>
      <ConfirmDialog
        open={cancelConfirmOpen}
        title="Unsaved Changes"
        message="Are you sure you want to leave this page? Changes you made will not be saved."
        confirmLabel="Yes"
        cancelLabel="No"
        confirmVariant="primary"
        onConfirm={() => router.push("/viewSystemRole")}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </div>
  );
}
