"use client";

import React, { useEffect, useState } from "react";
import CreateButton from "@/shared/components/Buttons/CreateButton";
import ViewSystemRoleDataGrid from "@/features/system-role/containers/ViewSystemRoleDataGrid";
import {
  SystemRoleActionDTO,
  SystemRolePageAccessDTO,
  systemRoleService,
} from "../services/systemRoleService";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
export default function ViewSystemRolesContainer() {
  const [totalCount, setTotalCount] = useState(0);
  const [actions, setActions] = useState<SystemRoleActionDTO | null>(null);
  const [pages, setPages] = useState<SystemRolePageAccessDTO | null>(null);
  const employeeId =
    useSelector((state: RootState) => state.auth.user?.employeeId) ?? "";
  useEffect(() => {
    systemRoleService
      .getSystemRoleActions(employeeId)
      .then(setActions)
      .catch(() => setActions(null));
  }, []);

  console.log("actions", actions);
  useEffect(() => {
    systemRoleService
      .getSystemRolePageAccess(employeeId)
      .then(setPages)
      .catch(() => setPages(null));
  }, []);

  console.log("pages", pages);
  return (
    <div className="max-w-8xl mx-auto">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h1 className="text-2xl font-bold text-black">
          System Role Configuration
        </h1>
      </div>

      <div className="flex items-center justify-between mb-6">
        <span className="text-lg font-semibold text-black">
          System Role ({totalCount})
        </span>
        {actions?.canCreateSystemRole && (
          <CreateButton path="/createSystemRole" />
        )}
      </div>
      {pages?.canViewSystemRole && (
        <ViewSystemRoleDataGrid onCountChange={setTotalCount} />
      )}
    </div>
  );
}
