import React from 'react'

import ProjectRoleTemplateContainer from '@/features/project-role-template-mapping/container/ProjectRoleTemplateContainer'

const page = () => {
  return (
    <div>
      <ProjectRoleTemplateContainer />
    </div>
  )
}

export default page






// "use client";

// import React, { useEffect, useState, useMemo } from "react";

// import { useRouter } from "next/navigation";

// import {

//   Box,

//   Button,

//   Typography,

//   LinearProgress,

//   Fade,

//   Dialog,

//   DialogActions,

//   DialogContent,

//   DialogTitle,

//   Switch,

// } from "@mui/material";

// import { DataGrid, GridColDef, GridActionsCellItem } from "@mui/x-data-grid";

// import EditIcon from "@mui/icons-material/Edit";

// import ContentCopyIcon from "@mui/icons-material/ContentCopy";

// import api from "@/lib/axios";

// import { showToast } from "@/utils-components/toast";

// import { getEmployeeIdFromSession, getPermissionsByEmployeeId, toggleActivationStatus } from "@/services/projectRoleTemplateMapping/projectRoleTemplate";

// import CopyTemplateProjectRole from "@/components/projectrole-templatemapping/CopyTemplateProjectRole";

// import { BulkAddModal } from "@/components/projectrole-templatemapping/BulkaddProjectRoleTemplate";

// import AuditLog from "@/components/projectrole-templatemapping/ProjectRoleAuditLog";

// // ─── Types ─────────────────────────

// export type ProjectRoleRow = {

//   id: string;

//   projectRoleId: string;

//   projectRoleName: string;

//   projectCount: number;

//   modifiedAt: string;

//   activation: boolean;

// };

// // ─── Mapping Modal ──────────────────

// function MappingModal({ row }: { row: ProjectRoleRow }) {

//   const [open, setOpen] = useState(false);

//   const [projects, setProjects] = useState<any[]>([]);

//   const [loading, setLoading] = useState(false);

//   const fetchProjects = async () => {

//     try {

//       setLoading(true);

//       console.log("ProjectRoleId:", row.id);

//       const res = await api.get(

//         `http://localhost:8080/worklogz360/projectRole/${row.projectRoleId}/projects`

//       );

//       console.log("API response:", res);

//       setProjects(res.data || []);

//     } catch (err) {

//       console.error(err);

//       showToast("error", "Failed to load projects");

//     } finally {

//       setLoading(false);

//     }

//   };


//   const handleOpen = () => {

//     setOpen(true);

//     fetchProjects();

//   };

//   return (
//     <>
//       <Button variant="text" color="primary" onClick={handleOpen}>

//         {row.projectCount}
//       </Button>
//       <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" fullWidth>
//         <DialogTitle>Projects for {row.projectRoleName}</DialogTitle>
//         <DialogContent>

//           {loading && <Typography>Loading projects...</Typography>}

//           {!loading && projects.length === 0 && <Typography>No projects mapped</Typography>}

//           {!loading && projects.length > 0 && (
//             <Box

//               sx={{

//                 mt: 1,

//                 display: "grid",

//                 gridTemplateColumns: "repeat(4, minmax(0, 1fr))",

//                 border: "1px solid #eee",

//                 borderRadius: 1,

//                 overflow: "hidden",

//               }}
//             >

//               {projects.map((p, i) => {

//                 const col = i % 4;

//                 const rowIdx = Math.floor(i / 4);

//                 const totalRows = Math.ceil(projects.length / 4);

//                 const isLastRow = rowIdx === totalRows - 1;

//                 return (
//                   <Typography

//                     key={`${p.projectId}-${row.id}-${i}`}

//                     sx={{

//                       p: "12px 16px",

//                       fontSize: "0.8rem",

//                       borderRight: col < 3 ? "1px solid #eee" : "none",

//                       borderBottom: !isLastRow ? "1px solid #eee" : "none",

//                       whiteSpace: "nowrap",

//                       overflow: "hidden",

//                       textOverflow: "ellipsis",

//                       "&:hover": { backgroundColor: "#f5f5f5" },

//                     }}
//                   >

//                     {p.projectName}
//                   </Typography>

//                 );

//               })}
//             </Box>

//           )}
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setOpen(false)}>Close</Button>
//         </DialogActions>
//       </Dialog>
//     </>

//   );

// }

// // ─── Action Buttons ─────────────────

// function ActionButtons({ row, onCopy, permissions, router }: { row: ProjectRoleRow; onCopy: (row: ProjectRoleRow) => void; permissions: string[]; router: any; }) {

//   const normalized = (p: string) => p.replace(/\s+/g, " ").trim().toLowerCase();

//   const canEdit = permissions.some((p) => normalized(p) === normalized("Edit Project role template mapping"));

//   if (!canEdit) return null;

//   return (
//     <>
//       <GridActionsCellItem

//         icon={<EditIcon />}

//         label="Edit"

//         onClick={() => router.push(`/project-role-template-mapping/editprojectrole/${row.id}`)}

//       />
//       <GridActionsCellItem

//         icon={<ContentCopyIcon />}

//         label="Copy"

//         onClick={() => onCopy(row)}

//       />
//     </>

//   );

// }

// // ─── Activation Toggle ──────────────

// function ActivationToggle({ row, permissions }: { row: ProjectRoleRow; permissions: string[] }) {

//   const [pendingStatus, setPendingStatus] = useState<boolean | null>(null);

//   const [openConfirm, setOpenConfirm] = useState(false);

//   const canToggle = permissions.some(

//     (p) => p.replace(/\s+/g, " ").trim().toLowerCase() ===

//       "activate / deactivate project role template mapping"

//   );

//   if (!canToggle) return null;

//   const handleToggle = () => {

//     setPendingStatus(!row.activation);

//     setOpenConfirm(true);

//   };

//   const handleConfirm = async () => {

//     if (pendingStatus === null) return;

//     try {

//       await toggleActivationStatus(row.id, { activation: pendingStatus });

//       row.activation = pendingStatus;

//       showToast("success", `Project Role ${row.projectRoleName} is now ${pendingStatus ? "Active" : "Inactive"}`);

//     } catch {

//       showToast("error", "Failed to toggle activation");

//     } finally {

//       setOpenConfirm(false);

//       setPendingStatus(null);

//     }

//   };

//   return (
//     <>
//       <Switch checked={row.activation} onChange={handleToggle} color="primary" />
//       <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
//         <DialogTitle>{pendingStatus ? "Confirm Activation" : "Confirm Deactivation"}</DialogTitle>
//         <DialogContent>
//           <Typography>

//             {pendingStatus

//               ? "Are you sure you want to activate this project role mapping?"

//               : "The following workforces will be impacted. Are you sure you want to deactivate the project role mapping?"}
//           </Typography>
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setOpenConfirm(false)}>No</Button>
//           <Button color={pendingStatus ? "primary" : "error"} variant="contained" onClick={handleConfirm}>

//             Yes
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </>

//   );

// }

// // ─── Columns ─────────────────────────

// const getColumns = (onCopy: (row: ProjectRoleRow) => void, permissions: string[], router: any): GridColDef[] => [

//   { field: "projectRoleName", headerName: "Project Role Name", flex: 2 },

//   { field: "projectCount", headerName: "Mapping", flex: 1, renderCell: (params) => <MappingModal row={params.row} /> },

//   {

//     field: "modifiedAt",

//     headerName: "Modified At",

//     flex: 2,

//     renderCell: (params) => {

//       if (!params.value) return "-";

//       const date = new Date(params.value);

//       return date.toLocaleString(undefined, {

//         year: "numeric",

//         month: "short",

//         day: "numeric",

//         hour: "2-digit",

//         minute: "2-digit",

//         second: "2-digit"

//       });

//     }

//   },


//   { field: "activation", headerName: "Activation Status", flex: 1, renderCell: (params) => <ActivationToggle row={params.row} permissions={permissions} /> },

//   { field: "actions", headerName: "Actions", type: "actions", flex: 1, renderCell: (params) => <ActionButtons row={params.row} onCopy={onCopy} permissions={permissions} router={router} /> },

// ];

// // ─── Main Component ──────────────────

// export default function ProjectRoleTemplateMapping() {

//   const router = useRouter();

//   const [rows, setRows] = useState<ProjectRoleRow[]>([]);

//   const [loading, setLoading] = useState(true);

//   const [permissions, setPermissions] = useState<string[]>([]);

//   const [copyRow, setCopyRow] = useState<ProjectRoleRow | null>(null);

//   const [copyOpen, setCopyOpen] = useState(false);

//   const [bulkOpen, setBulkOpen] = useState(false);

//   const [employeeId, setEmployeeId] = useState<string | null>(null);

//   // ─── Fetch Data ─────────────────────

//   //   useEffect(() => {

//   //     const fetchData = async () => {

//   //       try {

//   //         const res = await api.get("/worklogz360/dataGrid/projectRole_TemplateMapping");

//   //        const uniqueMap = new Map();

//   // (res.data || []).forEach((item: any) => {

//   //   if (!uniqueMap.has(item.id)) {

//   //     uniqueMap.set(item.id, {

//   //       id: item.id,

//   //       projectRoleId: item.id,

//   //       projectRoleName: item.projectRoleName,

//   //       projectCount: item.projectCount,

//   //       modifiedAt: item.modifiedAt,

//   //       activation: item.activation

//   //     });

//   //   }

//   // });

//   // const formattedRows = Array.from(uniqueMap.values());



//   //         setRows(formattedRows);

//   //       } catch {

//   //         showToast("error", "Failed to fetch project role template mappings");

//   //       } finally {

//   //         setLoading(false);

//   //       }

//   //     };

//   //     useEffect(() => {
//   //       const fetchEmployeeId = async () => {
//   //         const id = await getEmployeeIdFromSession(); // your decrypt function
//   //         setEmployeeId(id);
//   //       };
//   //       fetchEmployeeId();
//   //     }, []);



//   //     const fetchPermissions = async () => {

//   //       // replace with actual permission fetch if needed
//   //       useEffect(() => {
//   //         if (!employeeId) return; // wait until employeeId is loaded
//   //         const fetchPermissions = async () => {
//   //           try {
//   //             const perms = await getPermissionsByEmployeeId(employeeId);
//   //             setPermissions(perms || []); // set to empty array if API fails
//   //           } catch (err) {
//   //             console.error("Failed to fetch permissions", err);
//   //             setPermissions([]);
//   //           }
//   //         };
//   //         fetchPermissions();
//   //       }, [employeeId]);

//   //     };

//   //     fetchData();

//   //     fetchPermissions();

//   //   }, []);

//   useEffect(() => {

//     const initialize = async () => {

//       try {

//         // 1️⃣ Get Employee ID from session

//         const id = await getEmployeeIdFromSession();

//         setEmployeeId(id);

//         // 2️⃣ Fetch permissions if employeeId exists

//         let perms: string[] = [];

//         if (id) {

//           try {

//             perms = await getPermissionsByEmployeeId(id);

//           } catch (err) {

//             console.error("Failed to fetch permissions", err);

//           }

//         }

//         setPermissions(perms || []);

//         // 3️⃣ Fetch rows/data

//         try {

//           const res = await api.get("/worklogz360/dataGrid/projectRole_TemplateMapping");

//           const uniqueMap = new Map();

//           (res.data || []).forEach((item: any) => {

//             if (!uniqueMap.has(item.id)) {

//               uniqueMap.set(item.id, {

//                 id: item.id,

//                 projectRoleId: item.id,

//                 projectRoleName: item.projectRoleName,

//                 projectCount: item.projectCount,

//                 modifiedAt: item.modifiedAt,

//                 activation: item.activation,

//               });

//             }

//           });

//           const formattedRows = Array.from(uniqueMap.values());

//           setRows(formattedRows);

//         } catch {

//           showToast("error", "Failed to fetch project role template mappings");

//         }

//       } catch (err) {

//         console.error("Initialization failed", err);

//       } finally {

//         setLoading(false);

//       }

//     };

//     initialize();

//   }, []);


//   const handleCopy = (row: ProjectRoleRow) => {

//     setCopyRow(row);

//     setCopyOpen(true);

//   };

//   const handleCloseCopy = () => {

//     setCopyRow(null);

//     setCopyOpen(false);

//   };

//   const columns = useMemo(() => getColumns(handleCopy, permissions, router), [permissions, router]);

//   return (
//     <Box sx={{ height: 500, width: "100%" }}>

//       {loading && <LinearProgress />}
//       <Box sx={{ mb: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//         <Typography variant="h4" sx={{ color: "black", fontStyle: "normal", fontWeight: "bold" }}>Project Role Template Mapping</Typography>
//         <Box sx={{ display: "flex", gap: 2 }}>

//           {permissions.includes("Create Project role template mapping") && (
//             <Button variant="contained"
//               sx={{

//                 background: "linear-gradient(to right, #2d71a2, #9193de)",

//                 color: "#fff",

//                 borderRadius: "999px",

//                 padding: "10px 28px",

//                 fontWeight: 600,

//                 textTransform: "none",

//               }}
//               onClick={() => router.push("/project-role-template-mapping")}>CREATE</Button>

//           )}

//           {permissions.includes("Bulk add / remove templates to the project role") && (
//             <Button variant="contained"
//               sx={{

//                 background: "linear-gradient(to right, #2d71a2, #9193de)",

//                 color: "#fff",

//                 borderRadius: "999px",

//                 padding: "10px 28px",

//                 fontWeight: 600,

//                 textTransform: "none",

//               }}
//               onClick={() => setBulkOpen(true)}>BULK ADD</Button>

//           )}
//         </Box>
//       </Box>
//       <DataGrid

//         rows={rows}

//         columns={columns}

//         getRowId={(row) => row.projectRoleId || row.id}

//         loading={loading}

//         autoHeight

//         pageSizeOptions={[5, 10, 20]}

//         initialState={{
//           pagination: {
//             paginationModel: {
//               page: 0,
//               pageSize: 5
//             }
//           }
//         }}

//         disableRowSelectionOnClick

//         sx={{

//           "& .MuiDataGrid-columnHeaders": {

//             background: "linear-gradient(90deg, #dbeafe, #ccf2ff)",

//             color: "#333",

//             fontWeight: "bold"

//           },

//           "& .MuiDataGrid-columnHeaderTitle": {

//             fontWeight: 600

//           }

//         }}


//       />

//       {copyOpen && copyRow && (
//         <CopyTemplateProjectRole open={copyOpen} onClose={handleCloseCopy}

//           sourceRow={copyRow}
//           projectRoleId={copyRow.projectRoleId}
//           onSuccess={() => { }} />

//       )}

//       {bulkOpen && <BulkAddModal open={bulkOpen} onClose={() => setBulkOpen(false)} existingTemplates={rows} selectedProjectRoleIds={[]} onSave={() => setBulkOpen(false)} />}

//       {permissions.includes("View Project role template mapping audit logs") && <AuditLog />}
//     </Box>

//   );

// }
