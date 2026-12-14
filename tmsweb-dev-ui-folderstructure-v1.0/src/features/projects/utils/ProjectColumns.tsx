import { GridColDef } from "@mui/x-data-grid";
import ActiveInactiveIndicator from "@/shared/components/Buttons/ActiveInactiveIndicator";

const normalizeStatus = (v: unknown) => {
  if (v === null || v === undefined) return "";
  if (typeof v === "string") return v.trim().toLowerCase();

  if (typeof v === "object") {
    const anyV = v as any;
    const candidate =
      anyV?.status ??
      anyV?.name ??
      anyV?.value ??
      "";
    return String(candidate).trim().toLowerCase();
  }

  return String(v).trim().toLowerCase();
};

export const ProjectColumns = (): GridColDef[] => [
  {
    field: "projectName",
    headerName: "Project Name",
    flex: 1,
  },
  {
    field: "projectCode",
    headerName: "Project Code",
    width: 160,
  },
  {
    field: "accountName",
    headerName: "Account",
    flex: 1,
  },
  {
    field: "status",
    headerName: "Status",
    width: 160, 
    sortable: false,
    renderCell: (params) => {
      const isActive =
        String(params.row?.status).toLowerCase() === "active";

      return <ActiveInactiveIndicator active={isActive} />;
    }
  },
];