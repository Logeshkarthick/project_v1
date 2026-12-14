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

type Option = { label: string; value: string };
type ApproverRow = { reportsToRoleId: string; level: string };
type SelectedPermission = {
  permissionId: string;
  permissionCategoryId?: string;
  permissionSubCategoryId?: string | null;
};

const ROLE_NAME_REGEX = /^[A-Za-z0-9_]+$/;
const buildLevelOptions = (max: number): Option[] =>
  Array.from({ length: max }, (_, i) => ({
    label: `L${i + 1}`,
    value: `L${i + 1}`,
  }));

export default function CopySystemRoleContainer({
  roleId,
}: {
  roleId: string;
}) {
  const router = useRouter();

  const employeeId =
    useSelector((state: RootState) => state.auth.user?.employeeId) ?? "";

  /* ---------------- STATE ---------------- */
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const levelOptions = useMemo(() => buildLevelOptions(10), []);
  const primaryLevelOptions = useMemo(
    () => levelOptions.filter((opt) => opt.value === "L1"),
    [levelOptions],
  );

  /* ---------------- DATA LOADING ---------------- */
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const options = await systemRoleService.getSystemRoleOptions();
        setSystemRoleOptions(options);
      } catch {
        showToast("error", "Failed to load system roles");
      }
    };
    loadOptions();
  }, []);
  useEffect(() => {
    if (systemRoleOptions.length === 0) return;

    const loadRole = async () => {
      try {
        const data = await systemRoleService.getSystemRoleFullById(roleId);

        if (data?.systemRole) {
          const role = data.systemRole;
          setRoleName(`${role.systemRoleName}_Copy`);

          const levels = data.reportsTo?.levels ?? [];
          if (levels.length > 0) {
            const sorted = [...levels].sort(
              (a, b) => Number(a.level) - Number(b.level),
            );
            setLevel(`L${sorted[0].level}`);
            setReportsToRoleId(sorted[0].reportsToSystemRoleId);
            setApproverRows(
              sorted.slice(1).map((l) => ({
                level: `L${l.level}`,
                reportsToRoleId: l.reportsToSystemRoleId,
              })),
            );
          }

          setSelectedPermissions(
            data.permissions?.map((p: any) => ({
              permissionId: p.permissionId,
              permissionCategoryId: p.permissionCategoryId,
              permissionSubCategoryId: p.permissionSubCategoryId ?? null,
            })) ?? [],
          );
        }
      } catch {
        showToast("error", "Failed to load source role details");
      } finally {
        setLoading(false);
      }
    };

    loadRole();
  }, [roleId, systemRoleOptions]);

  /* ---------------- HELPERS ---------------- */
  const roleDropdownOptions: Option[] = useMemo(
    () =>
      systemRoleOptions.map((r) => ({
        label: r.systemRoleName,
        value: r.id,
      })),
    [systemRoleOptions],
  );

  const isDuplicateRoleName = useMemo(() => {
    const name = roleName.trim().toLowerCase();

    return systemRoleOptions.some(
      (r) => r.systemRoleName.trim().toLowerCase() === name,
    );
  }, [roleName, systemRoleOptions]);

  const addApproverRow = () => {
    if (!reportsToRoleId || !level) {
      showToast("error", "Add the approver for L1 first");
      return;
    }

    if (approverRows.length > 0) {
      const lastRow = approverRows[approverRows.length - 1];
      if (!lastRow.reportsToRoleId) {
        showToast("error", `Add the approver for ${lastRow.level} first`);
        return;
      }
    }

    if (approverRows.length >= 9) {
      showToast(
        "info",
        "You have already reached the maximum allowed limit of 10",
      );
      return;
    }

    const nextLvl = `L${approverRows.length + 2}`;
    setApproverRows([...approverRows, { reportsToRoleId: "", level: nextLvl }]);
  };
  const getSelectedRoleIdsBeforeIndex = (index: number): string[] => {
    const ids: string[] = [];
    if (reportsToRoleId) ids.push(reportsToRoleId);

    approverRows.slice(0, index).forEach((r) => {
      if (r.reportsToRoleId) ids.push(r.reportsToRoleId);
    });

    return ids;
  };

  const getFilteredRoleOptions = (
    allOptions: Option[],
    blockedIds: string[],
  ): Option[] => {
    const blocked = new Set(blockedIds.filter(Boolean));
    return allOptions.filter((o) => !blocked.has(o.value));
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
  /* ---------------- SAVE LOGIC ---------------- */
  const handleSave = async () => {
    const trimmedName = roleName.trim();
    if (!trimmedName || !ROLE_NAME_REGEX.test(trimmedName)) {
      return showToast("error", "Invalid System Role Name");
    }
    if (isDuplicateRoleName) {
      return showToast("error", "System role name already exists");
    }

    const combinedApprovers = [
      { reportsToRoleId, level: "L1" },
      ...approverRows,
    ];

    if (combinedApprovers.some((a) => !a.reportsToRoleId)) {
      showToast(
        "error",
        "Please select Reports to and Level for all approvers",
      );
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
      const newClonedRole = await systemRoleService.copyRole(
        roleId,
        employeeId,
      );
      const newId = newClonedRole.id || newClonedRole._id;
      await systemRoleService.updateSystemRole(newId, {
        systemRoleName: trimmedName,
        active: true,
        employeeId,
        reportsTo: [
          {
            reportsToSystemRoleId: reportsToRoleId,
            level: level.replace("L", ""),
          },
          ...approverRows.map((a) => ({
            level: a.level.replace("L", ""),
            reportsToSystemRoleId: a.reportsToRoleId,
          })),
        ],
        permissions: selectedPermissions,
      });

      showToast("success", `${trimmedName} has been copied successfully`);
      router.push("/viewSystemRole");
    } catch (err) {
      showToast("error", "Role creation failed, try again");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10">Loading source data...</div>;

  return (
    <div className="max-w-8xl mx-auto">
      <div className="flex items-center justify-between border-b-3 border-gray-200 pb-4 mb-6">
        <h1 className="text-xl font-bold text-black">Copy System Role</h1>
        <FormActions
          onSave={handleSave}
          onCancel={() => setCancelConfirmOpen(true)}
          disableSave={saving}
        />
      </div>
      <div className="mb-6 w-[320px]">
        <SystemRoleNameField value={roleName} onChange={setRoleName} />
      </div>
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
                    const val =
                      filteredOptions.find((o) => o.label === label)?.value ??
                      "";
                    setApproverRows((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, reportsToRoleId: val } : r,
                      ),
                    );
                  }}
                />

                <SelectInput
                  label="Level"
                  value={row.level}
                  options={[row.level]}
                  disabled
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
                    onClick={() =>
                      setApproverRows((prev) => {
                        const filtered = prev.filter((_, i) => i !== idx);
                        return filtered.map((row, newIndex) => ({
                          ...row,
                          level: `L${newIndex + 2}`,
                        }));
                      })
                    }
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
        title="Cancel Copying"
        message="Are you sure you want to discard this copy?"
        onConfirm={() => router.push("/viewSystemRole")}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </div>
  );
}
