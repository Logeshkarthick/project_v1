"use client";

import { GridColDef, GridActionsCellItem } from "@mui/x-data-grid";
import Tooltip from "@mui/material/Tooltip";
import { CopyIcon, Edit2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { JSX } from "react";
import ActiveInactiveButton from "@/shared/components/Buttons/ActiveInactiveButton";

export const TemplatesColumns = (
  onToggleRequest: (row: any, nextState: boolean) => void,
  onEdit: (id: string) => void,
  router: ReturnType<typeof useRouter>,
  canCreate: boolean,
  canEdit: boolean,
  canToggle: boolean
): GridColDef[] => [
  {
    field: "templateName",
    headerName: "Name",
    flex: 2,
    minWidth: 120,
    editable: canEdit, // ✅ only editable if allowed
    renderCell: (params) => (
      <Link
        href={`/templates/viewDetailedTemplate/${params.row.id}`}
        style={{ cursor: "pointer", color: "black" }}
      >
        {params.value}
      </Link>
    ),
  },

  {
    field: "active",
    headerName: "Status",
    headerClassName: "super-app-theme--header",
    filterable: false,
    flex: 1,
    align: "center",
    headerAlign: "center",
    resizable: false,
    renderCell: (params: any) => (
      <ActiveInactiveButton
        active={!!params.row.active}
        onToggle={(newState) => {
          if (!canToggle) {
            // block toggle if not allowed
            return;
          }
          onToggleRequest(params.row, newState);
        }}
      />
    ),
  },

  { field: "modifiedAt", headerName: "Last Modified", flex: 1 },

  {
    field: "actions",
    headerName: "Actions",
    type: "actions",
    filterable: false,
    flex: 1,
    align: "center",
    headerAlign: "center",
    headerClassName: "super-app-theme--header",
    getActions: (params) => {
      const actions: JSX.Element[] = [];

      // ✅ Edit only if allowed
      if (canEdit) {
        actions.push(
          <Tooltip title="Edit" key="edit">
            <GridActionsCellItem
              icon={<Edit2Icon size={16} className="text-black" />}
              label="Edit"
              onClick={() => onEdit(params.row.id)}
            />
          </Tooltip>
        );
      }

      // ✅ Copy always available
      actions.push(
        <Tooltip title="Copy" key="copy">
          <GridActionsCellItem
            icon={<CopyIcon size={16} className="text-black" />}
            label="Copy"
            onClick={() =>
              router.push(`/templates/createTemplate?copyFrom=${params.row.id}`)
            }
          />
        </Tooltip>
      );

      return actions;
    },
  },
];
