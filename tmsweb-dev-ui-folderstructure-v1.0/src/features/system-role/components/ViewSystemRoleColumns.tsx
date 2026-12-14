import { Tooltip, Typography } from "@mui/material";
import { CopyIcon, EditIcon } from "lucide-react";
import ActiveInactiveButton from "@/shared/components/Buttons/ActiveInactiveButton";
import { GridColDef } from "@mui/x-data-grid";
import { useEffect, useRef, useState } from "react";
import {
  SystemRoleActionDTO,
  systemRoleService,
} from "../services/systemRoleService";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";

export const viewSystemRoleColumn = (opts: any): GridColDef[] => {
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [actions, setActions] = useState<SystemRoleActionDTO | null>(null);
  const empId =
    useSelector((state: RootState) => state.auth.user?.employeeId) ?? "";
  useEffect(() => {
    systemRoleService
      .getSystemRoleActions(empId)
      .then(setActions)
      .catch(() => setActions(null));
  }, []);

  console.log("actions", actions);
  return [
    {
      field: "systemRoleName",
      headerName: "System Role Name",
      minWidth: 200,
      flex: 1,
      renderCell: (params: any) => (
        <button
          type="button"
          className="text-blue-800 underline font-medium text-left"
          onClick={(e) => {
            e.stopPropagation();

            if (clickTimerRef.current) {
              clearTimeout(clickTimerRef.current);
              clickTimerRef.current = null;
              return;
            }

            clickTimerRef.current = setTimeout(() => {
              const systemRoleId = params.row.systemRoleId ?? params.row.id;

              if (!systemRoleId) return;

              opts.onOpenWorkforce({
                ...params.row,
                id: systemRoleId,
                name: params.row.systemRoleName,
              });

              clickTimerRef.current = null;
            }, 250);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            opts.onRename?.(params.row);
          }}
        >
          <span className="pointer-events-none">{params.value}</span>
        </button>
      ),
    },

    {
      field: "workforceCount",
      headerName: "Workforce",
      width: 130,
      renderCell: (params: any) => (
        <span>{Number(params?.row?.workforceCount ?? 0).toLocaleString()}</span>
      ),
    },

    {
      field: "reportsToSystemRoleName",
      headerName: "Approvers",
      flex: 2,
      minWidth: 280,
      sortable: false,
      renderCell: (params: any) => {
        if (!params.value) return <span>-</span>;
      },
    },

    {
      field: "createdAt",
      headerName: "Created",
      width: 200,
      renderCell: (params: any) => {
        if (!params.value) return <span>-</span>;
        const date = new Date(params.value);
        return (
          <span>
            {new Intl.DateTimeFormat("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })
              .format(date)
              .replace(/,/g, "")}
          </span>
        );
      },
    },

    {
      field: "updatedAt",
      headerName: "Last Modified",
      width: 200,
      renderCell: (params: any) => {
        const date = new Date(params.value);
        return (
          <span>
            {new Intl.DateTimeFormat("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })
              .format(date)
              .replace(/,/g, "")}
          </span>
        );
      },
    },

    {
      field: "status",
      headerName: "Status",
      width: 140,
      align: "center",
      headerAlign: "center",
      renderCell: (params: any) => (
        <>
          {actions?.canToggleSystemRole && (
            <ActiveInactiveButton
              active={params.row.active === true}
              onToggle={(newState: boolean) =>
                opts.onToggleRequest(params.row, newState)
              }
            />
          )}
        </>
      ),
    },

    {
      field: "actions",
      headerName: "Action",
      width: 140,
      align: "center",
      headerAlign: "center",
      renderCell: (params: any) => (
        <div className="flex items-center justify-center gap-2">
          {actions?.canEditSystemRole && (
            <Tooltip title="Edit">
              <button
                className="p-2 rounded hover:bg-gray-100"
                onClick={() => opts.onEdit(params.row.id)}
              >
                <EditIcon size={16} />
              </button>
            </Tooltip>
          )}

          <Tooltip title="Copy">
            <button
              className="p-2 rounded hover:bg-gray-100"
              onClick={() => opts.onCopy(params.row.id)}
            >
              <CopyIcon size={16} />
            </button>
          </Tooltip>
        </div>
      ),
    },
  ];
};
