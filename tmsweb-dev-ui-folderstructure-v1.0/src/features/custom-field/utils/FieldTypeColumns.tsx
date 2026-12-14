import ActiveInactiveButton from "@/shared/components/Buttons/ActiveInactiveButton";
import { formatUsingServiceConfig } from "@/shared/utils/general_config/settingtime";
import { GridColDef } from "@mui/x-data-grid";
import React from "react";

export const FieldTypeColumns: GridColDef[] = [

  { field: "id", headerName: "Field Type", minWidth: 200 },
  { field: "label", headerName: "Label", },
  {
    field: "modifiedAt",
    headerName: "Last Modified",
    flex: 1,
    renderCell: (params) => {
      const [formatted, setFormatted] = React.useState<string>("");
      React.useEffect(() => {
        if (params.value) {
          formatUsingServiceConfig(params.value, true)
            .then(setFormatted)
            .catch(() => setFormatted("-"));
        }
      }, [params.value]);

      return <span>{formatted}</span>;
    },
  },
  {
    field: "active",
    headerName: "Status",
    width:160,
    sortable: false,
    renderCell: (params) => (
      <ActiveInactiveButton active={params.value} />
    ),
  }
];