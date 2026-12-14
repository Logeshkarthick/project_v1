"use client";

import { useEffect, useState } from "react";
import { templateService } from "@/features/templates/services/templateService";
import { decryptData } from "@/utils/Crypto/crypto";
import ViewAllTemplateComponent from "@/features/templates/components/ViewAllTemplateComponent";

const ViewAllTemplateContainer = () => {
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState<number>(0);

  const [canCreate, setCanCreate] = useState<boolean>(false);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [canToggle, setCanToggle] = useState<boolean>(false);

  useEffect(() => {
    loadTemplateCounts();
    checkPermissions();
  }, []);

  const loadTemplateCounts = async () => {
    try {
      const res = await templateService.getTemplateCounts();
      setCount(res.templateCount);
    } catch (err) {
      console.error("Failed to load template counts", err);
    } finally {
      setLoading(false);
    }
  };

  const checkPermissions = async () => {
    try {
      const encryptedEmployeeId = sessionStorage.getItem("employeeId");
      if (!encryptedEmployeeId) return;

      const employeeId = await decryptData(encryptedEmployeeId);
      if (!employeeId) return;

      const [allowedCreate, allowedEdit, allowedToggle] =
        await Promise.all([
          templateService.getTemplateCreatePermission(employeeId),
          templateService.getTemplateEditPermission(employeeId),
          templateService.getTemplateTogglePermission(employeeId),
        ]);

      setCanCreate(allowedCreate);
      setCanEdit(allowedEdit);
      setCanToggle(allowedToggle);
    } catch (err) {
      console.error("Failed to check template permissions", err);
    }
  };

  return (
    <ViewAllTemplateComponent
      loading={loading}
      count={count}
      canCreate={canCreate}
      canEdit={canEdit}
      canToggle={canToggle}
    />
  );
};

export default ViewAllTemplateContainer;