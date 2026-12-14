
"use client";

import React from "react";
import { Tooltip } from "@mui/material";
import { EditIcon } from "lucide-react";
import ActiveInactiveButton from "@/shared/components/Buttons/ActiveInactiveButton";

type Column = any;

export const SystemRoleColumns = (opts: {
  onToggleRequest: (row: any, nextState: boolean) => void;
  onEdit: (id: string) => void;
}): Column[] => [
  { field: "systemRoleName", headerName: "Role Name", flex: 1, minWidth: 220 },
  { field: "reportsToName", headerName: "Reports To", width: 180 },
  { field: "levelName", headerName: "Level", width: 120 },
  { field: "modifiedAt", headerName: "Last Modified", flex: 1, minWidth: 200 },

  {
    field: "status",
    headerName: "Status",
    filterable: false,
    align: "center",
    headerAlign: "center",
    width: 140,
    renderCell: (params: any) => (
      <ActiveInactiveButton
        active={!!params.row.active}
        onToggle={(newState: boolean) => opts.onToggleRequest(params.row, newState)}
      />
    ),
  },

  {
    field: "actions",
    headerName: "Actions",
    filterable: false,
    align: "center",
    headerAlign: "center",
    width: 140,
    renderCell: (params: any) => (
      <div className="flex items-center justify-center gap-2">
        <Tooltip title="Edit">
          <button
            type="button"
            className="p-2 rounded hover:bg-gray-100"
            onClick={() => opts.onEdit(params.row.id)}
          >
            <EditIcon size={16} className="text-black" />
          </button>
        </Tooltip>
      </div>
    ),
  },
];