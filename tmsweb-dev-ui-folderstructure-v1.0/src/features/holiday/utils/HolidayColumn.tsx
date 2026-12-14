// import { GridColDef } from "@mui/x-data-grid";

// import { Typography } from "@mui/material";

// export const holidayColumns: GridColDef[] = [
//     // {
//     //   field: "id",

//     //   headerName: "ID",

//     //   width: 80,

//     //   flex: 1,

//     //   minWidth: 100,

//     //   headerClassName: "super-app-theme--header",

//     //   cellClassName: "super-app-theme--cell",

//     //   headerAlign: "center",

//     //   renderHeader: (row) => (
//     //     <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>
//     //       {row.colDef.headerName}
//     //     </Typography>
//     //   ),

//     //   renderCell: ({ row }) => (
//     //     <Typography sx={{ fontSize: "10px" }}>{`#${row.id}`}</Typography>
//     //   ),
//     // },

//     {
//         field: "holidayDate",

//         headerName: "Holiday Date",

//         flex: 2,

//         minWidth: 150,

//         resizable: true,

//         headerClassName: "super-app-theme--header",

//         headerAlign: "center",

//         renderHeader: (row) => (
//             <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>
//                 {row.colDef.headerName}
//             </Typography>
//         ),
//     },

//     {
//         field: "holidayName",

//         headerName: "Holiday Name",

//         flex: 2,

//         minWidth: 150,

//         resizable: true,

//         headerClassName: "super-app-theme--header",

//         headerAlign: "center",

//         renderHeader: (row) => (
//             <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>
//                 {row.colDef.headerName}
//             </Typography>
//         ),
//     },
// ];



import { GridColDef } from "@mui/x-data-grid";
import { Typography } from "@mui/material";

export const holidayColumns: GridColDef[] = [
    {
        field: "holidayDate",
        headerName: "Holiday Date",
        flex: 2,
        minWidth: 150,
        resizable: true,
        headerClassName: "super-app-theme--header",
        headerAlign: "center",
        renderHeader: (row) => (
            <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>
                {row.colDef.headerName}
            </Typography>
        ),
        renderCell: (params) => {
            if (!params.value) return "-";
            const date = new Date(params.value);
            return date.toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
            });
        },
    },
    {
        field: "holidayName",
        headerName: "Holiday Name",
        flex: 2,
        minWidth: 150,
        resizable: true,
        headerClassName: "super-app-theme--header",
        headerAlign: "center",
        renderHeader: (row) => (
            <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>
                {row.colDef.headerName}
            </Typography>
        ),
    },
];
