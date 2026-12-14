import { GridActionsCellItem, GridColDef } from "@mui/x-data-grid";
import Tooltip from "@mui/material/Tooltip";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import { Typography } from "@mui/material";

export const userColumns: GridColDef[] = [
  {
    field: "id",
    headerName: "ID",
    width: 80,
    flex: 1,
    resizable: true,
    minWidth: 100,
    headerClassName: "super-app-theme--header",
    cellClassName: "super-app-theme--cell",
    headerAlign: "center",
    renderHeader: (row) => (
      <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>
        {row.colDef.headerName}
      </Typography>
    ),
    renderCell: ({ row }) => (
      <Typography sx={{ fontSize: "10px" }}>{`#${row.id}`}</Typography>
    ),
  },
  {
    field: "userName",
    headerName: "Name",
    resizable: true,
    flex: 2,
    minWidth: 120,
    headerClassName: "super-app-theme--header",
    headerAlign: "center",
  },
  {
    field: "userEmail",
    headerName: "Email",
    resizable: true,
    flex: 2,
    minWidth: 120,
    headerClassName: "super-app-theme--header",
    headerAlign: "center",
  },
  {
    field: "userMobile",
    headerName: "Mobile",
    flex: 2,
    resizable: true,
    minWidth: 120,
    headerClassName: "super-app-theme--header",
    headerAlign: "center",
  },
  {
    field: "userAge",
    headerName: "Age",
    type: "number",
    flex: 1,
    resizable: true,
    minWidth: 100,
    headerClassName: "super-app-theme--header",
    headerAlign: "center",
  },
  {
    field: "createdDate",
    headerName: "Created",
    resizable: true,
    flex: 2,
    minWidth: 120,
    headerClassName: "super-app-theme--header",
    headerAlign: "center",
  },
  {
    field: "role",
    headerName: "Role",
    resizable: true,
    flex: 2,
    minWidth: 120,
    headerClassName: "super-app-theme--header",
    headerAlign: "center",
  },

  {
    field: "Status",
    headerName: "Status",
    headerClassName: "super-app-theme--header",
    filterable: false,
    flex: 1.5,
    minWidth: 150,
    align: "center",
    headerAlign: "center",
    resizable: true,
    renderCell: (row) => (
      <FormControlLabel
        control={<Switch defaultChecked />}
        onClick={() => console.log("active-toggle: ", row.id)}
        label="ACTIVE"
      />
    ),
  },

  {
    field: "actions",
    headerName: "Actions",
    type: "actions",
    filterable: false,
    resizable: true,
    flex: 2,
    minWidth: 150,
    align: "center",
    headerAlign: "center",
    headerClassName: "super-app-theme--header",
    renderCell: (row) => [
      <Tooltip title="Edit" key="edit">
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Edit"
          onClick={() => console.log("Edit-Button-Clicked: ", row.id)}
        />
      </Tooltip>,
      <Tooltip title="Delete" key="delete">
        <GridActionsCellItem
          icon={<DeleteIcon />}
          label="Delete"
          onClick={() => console.log("Delete-Button-Clicked: ", row.field)}
        />
      </Tooltip>,
      <Tooltip title="View" key="view">
        <GridActionsCellItem
          icon={<VisibilityIcon />}
          label="View"
          onClick={() => console.log("View-Button-Clicked: ", row.row)}
        />
      </Tooltip>,
    ],
  },
];
