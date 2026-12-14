"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { customFieldService } from "@/features/custom-field/services/customFieldService";
import ViewAllCustomFieldsComponent from "@/features/custom-field/components/ViewAllCustomFieldComponent";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { GridColDef } from "@mui/x-data-grid";
import { GridConfig } from "@/features/custom-field/types/viewAllCustomField.types";

const ViewAllCustomFieldsContainer = () => {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState<number>(0);
  const [canCreate, setCanCreate] = useState(false);
  const [canEdit, setCanEdit] = useState(false);
  const [canToggle, setCanToggle] = useState(false);
  const [canViewAudit, setCanViewAudit] = useState(false);
  const [gridConfig, setGridConfig] = useState<GridConfig | null>(null);

  const handleConfigReady = useCallback((cfg: GridConfig) => {
    setGridConfig(cfg);
  }, []);

  const filterCategories = useMemo<GridColDef[]>(() => {
    const cols = gridConfig?.columns ?? [];
    return cols.filter(
      (c) =>
        !["id", "active", "Actions", "Status"].includes(
          c.headerName as string,
        ),
    );
  }, [gridConfig]);

  const employeeId = useSelector((state: RootState) => {
    const raw = (state as any).auth?.user?.employeeId;
    if (!raw) return null;
    if (typeof raw === "object" && raw.employeeId) return raw.employeeId;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw)?.employeeId ?? raw;
      } catch {
        return raw;
      }
    }
    return null;
  });

  useEffect(() => {
    loadCustomFieldCounts();
    checkPermissions();
  }, []);

  const loadCustomFieldCounts = async () => {
    try {
      const res = await customFieldService.getCustomFieldCounts();
      const data = await res.json();
      setCount(data.customFieldCount);
    } catch (err) {
      console.error("Failed to load custom field counts", err);
    } finally {
      setLoading(false);
    }
  };

  const checkPermissions = async () => {
    try {
      if (!employeeId) return;

      const [create, edit, toggle, audit] = await Promise.all([
        customFieldService.getCustomFieldCreatePermission(employeeId),
        customFieldService.getCustomFieldEditPermission(employeeId),
        customFieldService.getCustomFieldTogglePermission(employeeId),
        customFieldService.getCustomFieldAuditPermission(employeeId),
      ]);

      setCanCreate(create);
      setCanEdit(edit);
      setCanToggle(toggle);
      setCanViewAudit(audit);
    } catch (err) {
      console.error("Failed to check permissions", err);
    }
  };

  return (
    <ViewAllCustomFieldsComponent
      loading={loading}
      count={count}
      canCreate={canCreate}
      canEdit={canEdit}
      canToggle={canToggle}
      canViewAudit={canViewAudit}
      gridConfig={gridConfig}
      filterCategories={filterCategories}
      onBack={() => router.back()}
      onConfigReady={handleConfigReady}
    />
  );
};

export default ViewAllCustomFieldsContainer;