import {
  GridActionsCellItem,
  GridActionsCellItemProps,
  GridActionsColDef,
  GridColDef,
  GridRowParams,
} from "@mui/x-data-grid";
import { CopyIcon, PencilIcon } from "lucide-react";
import ActiveInactiveButton from "@/shared/components/Buttons/ActiveInactiveButton";
import React from "react";
import { formatUsingServiceConfig } from "@/shared/utils/general_config/settingtime";

export const CustomFieldColumns = (
  router: any,
  onToggleRequest: (row: any, nextState: boolean) => void,
  canEdit: boolean,
  canCreate: boolean
): GridColDef[] => {
  const baseColumns: GridColDef[] = [
    {
      field: "customFieldName",
      headerName: "Custom Field Name",
      width: 200,
      editable: true,
      renderCell: (params) => {
        return (
          <span
            onClick={() => router.push(`/custom-field/${params.row.id}`)}
            className="cursor-pointer text-[#2d71a2] underline"
          >
            {params.value}
          </span>
        );
      },
    },
    { field: "customFieldType", headerName: "Field Type", width: 200 },
    {
      field: "mappedTemplateCounts",
      headerName: "Templates",
      width: 180,
      valueFormatter: (params) => {
        const n = Number(params ?? 0);
        return `${n} ${n === 1 ? "Template" : "Templates"}`;
      },
    },
    {
      field: "createdAt",
      headerName: "Created on",
      flex: 1,
      // renderCell: (params) => {
      //   const [formatted, setFormatted] = React.useState<string>("");

      //   React.useEffect(() => {
      //     if (params.value) {
      //       formatUsingServiceConfig(params.value, true)
      //         .then(setFormatted)
      //         .catch(() => setFormatted("-"));
      //     }
      //   }, [params.value]);

      //   return <span>{formatted}</span>;
      // },
    },
    {
      field: "modifiedAt",
      headerName: "Last Modified",
      flex: 1,
      // renderCell: (params) => {
      //   const [formatted, setFormatted] = React.useState<string>("");

      //   React.useEffect(() => {
      //     if (params.value) {
      //       formatUsingServiceConfig(params.value, true)
      //         .then(setFormatted)
      //         .catch(() => setFormatted("-"));
      //     }
      //   }, [params.value]);

      //   return <span>{formatted}</span>;
      // },
    },
    {
      field: "Status",
      headerName: "Status",
      headerClassName: "super-app-theme--header",
      filterable: false,
      flex: 1,
      align: "center",
      headerAlign: "center",
      resizable: false,
      sortable: false,
      renderCell: (params) => (
        <ActiveInactiveButton
          active={params.row.active}
          onToggle={(newState) => onToggleRequest(params.row, newState)}
        />
      ),
    },
  ];

  // ✅ If both permissions are false, don't show Actions column at all
  if (!canEdit && !canCreate) return baseColumns;

  // ✅ Use GridActionsColDef to avoid TS errors

  const actionsColumn: GridActionsColDef = {
    field: "actions",
    headerName: "Actions",
    type: "actions",
    filterable: false,
    flex: 1,
    align: "center",
    headerAlign: "center",
    sortable: false,
    headerClassName: "super-app-theme--header",
    getActions: (params: GridRowParams): readonly React.ReactElement<GridActionsCellItemProps>[] => {
      const actions: React.ReactElement<GridActionsCellItemProps>[] = [];

      if (canEdit) {
        actions.push(
          <GridActionsCellItem
            key="edit"
            icon={<PencilIcon size={16} className="text-black" />}
            label="Edit"
            onClick={() => router.push(`/custom-field/editCustomField/${params.id}`)}
          />
        );
      }

      if (canCreate) {
        actions.push(
          <GridActionsCellItem
            key="copy"
            icon={<CopyIcon size={16} className="text-black" />}
            label="Copy"
            onClick={() =>
              router.push(`/custom-field/createCustomField?copyFrom=${(params.row as any).id}`)
            }
          />
        );
      }

      return actions;
    },
  };


  return [...baseColumns, actionsColumn];
};