
"use client";

import React from "react";

import { GridColDef, GridActionsCellItem } from "@mui/x-data-grid";

import { useRouter } from "next/navigation";

import EditIcon from "@mui/icons-material/Edit";

import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import Switch from "@mui/material/Switch";

import {

    Button,

    Dialog,

    DialogActions,

    DialogContent,

    DialogTitle,

    Typography,

    Box

} from "@mui/material";

import { showToast } from "@/shared/Toast/toast";

import { toggleActivationStatus } from "@/features/project-role-template-mapping/services/ProjectRoleTemplateServices";

import api from "@/shared/lib/axios"; // axios instance


/* =======================

   Types

======================= */

export type ProjectRoleRow = {

    id: string;

    templateId: string;

    projectRoleId: string;

    projectRoleName: string;

    projectCount: number;

    hierarchyId: string | null;

    createdAt: string;

    modifiedAt: string;

    activation: boolean;

};

/* =======================

   Mapping Modal

======================= */

function MappingModal({ row }: { row: ProjectRoleRow }) {

    const [open, setOpen] = React.useState(false);

    const [projects, setProjects] = React.useState<any[]>([]);

    const [loading, setLoading] = React.useState(false);

    const fetchProjects = async () => {

        try {

            setLoading(true);

            const response = await api.get(

                `/worklogz360/projectRole/${row.projectRoleId}/projects`

            );

            setProjects(response.data || []);

        } catch (error) {

            console.error("Failed to fetch projects", error);

            showToast("error", "Failed to load projects");

        } finally {

            setLoading(false);

        }

    };

    const handleOpen = () => {

        setOpen(true);

        fetchProjects();

    };

    return (
        <>
            <Button variant="text" color="primary" onClick={handleOpen}>

                {row.projectCount}
            </Button>
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" fullWidth>
                <DialogTitle>Projects for {row.projectRoleName}</DialogTitle>
                <DialogContent>

                    {loading && (
                        <Typography>Loading projects...</Typography>

                    )}

                    {!loading && projects.length === 0 && (
                        <Typography>No projects mapped</Typography>

                    )}

                    {!loading && projects.length > 0 && (
                        <div style={{ marginTop: 10 }}>
                            <Box

                                sx={{

                                    display: "grid",

                                    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",

                                    border: "1px solid #eee",

                                    borderRadius: 1,

                                    overflow: "hidden",

                                }}
                            >

                                {projects.map((project, index) => {

                                    const col = index % 4;

                                    const totalRows = Math.ceil(projects.length / 4);

                                    const row = Math.floor(index / 4);

                                    const isLastRow = row === totalRows - 1;

                                    return (
                                        <Typography

                                            key={`${project.projectId}-${index}`}

                                            sx={{

                                                padding: "12px 16px",

                                                fontSize: "0.8rem",

                                                borderRight: col < 3 ? "1px solid #eee" : "none",

                                                borderBottom: !isLastRow ? "1px solid #eee" : "none",

                                                whiteSpace: "nowrap",

                                                overflow: "hidden",

                                                textOverflow: "ellipsis",

                                                "&:hover": { backgroundColor: "#f5f5f5" },

                                            }}
                                        >

                                            {project.projectName}
                                        </Typography>

                                    );

                                })}
                            </Box>
                        </div>


                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </>

    );

}

/* =======================

   Action Buttons

======================= */

type ActionButtonsProps = {

    row: ProjectRoleRow;

    onCopy: (row: ProjectRoleRow) => void;

    permissions: string[];

};

function ActionButtons({ row, onCopy, permissions }: ActionButtonsProps) {

    const router = useRouter();

    const normalized = (p: string) =>

        p.replace(/\s+/g, " ").trim().toLowerCase();

    const canEdit = (permissions || []).some(

        (p) => normalized(p) === normalized("Edit Project role template mapping")

    );

    if (!canEdit) return null;

    return (
        <>
            <GridActionsCellItem

                icon={<EditIcon />}

                label="Edit"

                onClick={() => {

                    const projectRoleId = row.projectRoleId;

                    if (!projectRoleId) {

                        showToast("error", "Project Role ID missing");

                        return;

                    }

                    router.push(

                        `/projectRoleTemplateMapping/editprojectrole/${projectRoleId}`

                    );

                }}

            />
            <GridActionsCellItem

                icon={<ContentCopyIcon />}

                label="Copy"

                onClick={() => onCopy(row)}

            />
        </>

    );

}

/* =======================

   Activation Toggle

======================= */

type ActivationToggleProps = {

    row: ProjectRoleRow;

    id: string;

    api: any;

    permissions: string[];

};

function ActivationToggle({ row, api, permissions }: ActivationToggleProps) {

    const mappingId = row.id;

    const normalized = (p: string) =>

        p.replace(/\s+/g, " ").trim().toLowerCase();

    const canToggle = (permissions || []).some(

        (p) =>

            normalized(p) ===

            normalized("Activate / Deactivate Project role template mapping")

    );

    const [openConfirm, setOpenConfirm] = React.useState(false);

    const [pendingStatus, setPendingStatus] = React.useState<boolean | null>(null);

    const handleToggle = () => {

        if (!mappingId) {

            showToast("error", "Missing mapping ID");

            return;

        }

        setPendingStatus(!row.activation);

        setOpenConfirm(true);

    };

    const updateActivation = async (status: boolean) => {

        try {

            await toggleActivationStatus(mappingId, { activation: status });

            api.updateRows([{ id: mappingId, activation: status }]);

            showToast(

                "success",

                `Project Role ${row.projectRoleName} is now ${status ? "Active" : "Inactive"

                }`

            );

        } catch {

            showToast("error", "Failed to toggle activation");

        }

    };

    const handleConfirm = async () => {

        if (pendingStatus === null) return;

        setOpenConfirm(false);

        await updateActivation(pendingStatus);

    };

    if (!canToggle) return null;

    return (
        <>
            <Switch checked={!!row.activation} onChange={handleToggle} color="primary" />
            <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                <DialogTitle>

                    {pendingStatus ? "Confirm Activation" : "Confirm Deactivation"}
                </DialogTitle>
                <DialogContent>
                    <Typography>

                        {pendingStatus

                            ? "Are you sure you want to activate this project role mapping?"

                            : "The following workforces will be impacted. Are you sure you want to deactivate the project role mapping?"}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenConfirm(false)}>No</Button>
                    <Button

                        color={pendingStatus ? "primary" : "error"}

                        variant="contained"

                        onClick={handleConfirm}
                    >

                        Yes
                    </Button>
                </DialogActions>
            </Dialog>
        </>

    );

}

/* =======================

   Columns Export

======================= */

export const projectroleColumns = (

    onCopy: (row: ProjectRoleRow) => void,

    permissions: string[]

): GridColDef<ProjectRoleRow>[] => {

    const normalize = (str: string) =>

        str.replace(/\s+/g, " ").replace(/\u00A0/g, " ").trim().toLowerCase();

    const safePermissions = Array.isArray(permissions)

        ? permissions.map(normalize)

        : [];

    console.log("permissions:", permissions);

    console.log("safePermissions:", safePermissions);


    const canEdit =
        Array.isArray(permissions) &&
        permissions.some(
            (p) => normalize(p) === normalize("Edit Project role template mapping")
        );

    const canToggle =
        Array.isArray(permissions) &&
        permissions.some(
            (p) =>
                normalize(p) ===
                normalize("Activate / Deactivate Project role template mapping")
        );


    return [

        { field: "projectRoleName", headerName: "Project Role Name", flex: 2 },

        {

            field: "projectCount",

            headerName: "Mapping",

            flex: 1,

            renderCell: (params) => <MappingModal row={params.row} />,

        },

        {

            field: "modifiedAt",

            headerName: "Modified At",

            flex: 2,

            renderCell: (params) => {

                if (!params.value) return "-";

                const date = new Date(params.value);

                return date.toLocaleString(undefined, {

                    year: "numeric",

                    month: "short",

                    day: "numeric",

                    hour: "2-digit",

                    minute: "2-digit",

                    second: "2-digit"

                });

            }

        },

        canToggle

            ? {

                field: "activation",

                headerName: "Activation Status",

                flex: 1,

                renderCell: (params) => (
                    <ActivationToggle

                        row={params.row}

                        id={params.id as string}

                        api={params.api}

                        permissions={permissions}

                    />

                ),

            }

            : null,

        canEdit

            ? {

                field: "actions",

                type: "actions",

                headerName: "Actions",

                flex: 1,

                renderCell: (params) => (
                    <ActionButtons

                        row={params.row}

                        onCopy={onCopy}

                        permissions={permissions}

                    />

                ),

            }

            : null,

    ].filter(Boolean) as GridColDef<ProjectRoleRow>[];

};


// "use client";

// import React from "react";

// import { GridColDef, GridActionsCellItem } from "@mui/x-data-grid";

// import { useRouter } from "next/navigation";

// import EditIcon from "@mui/icons-material/Edit";

// import ContentCopyIcon from "@mui/icons-material/ContentCopy";

// import Switch from "@mui/material/Switch";

// import Tooltip from "@mui/material/Tooltip";

// import FormControlLabel from "@mui/material/FormControlLabel";

// import {

//     Button,

//     Dialog,

//     DialogActions,

//     DialogContent,

//     DialogTitle,

//     Typography,

//     Box,

// } from "@mui/material";

// import { showToast } from "@/utils/Toast/toast";

// import { toggleActivationStatus } from "@/features/project-role-template-mapping/services/ProjectRoleTemplateServices";

// import api from "@/lib/axios";

// /* =======================

//    Types

// ======================= */

// export type ProjectRoleRow = {

//     id: string;

//     templateId: string;

//     projectRoleId: string;

//     projectRoleName: string;

//     projectCount: number;

//     hierarchyId: string | null;

//     createdAt: string;

//     modifiedAt: string;

//     activation: boolean;

// };

// /* =======================

//    Mapping Modal

// ======================= */

// function MappingModal({ row }: { row: ProjectRoleRow }) {

//     const [open, setOpen] = React.useState(false);

//     const [projects, setProjects] = React.useState<any[]>([]);

//     const [loading, setLoading] = React.useState(false);

//     const fetchProjects = async () => {

//         try {

//             setLoading(true);

//             const response = await api.get(

//                 `/worklogz360/projectRole/${row.projectRoleId}/projects`

//             );

//             setProjects(response.data || []);

//         } catch (error) {

//             console.error("Failed to fetch projects", error);

//             showToast("error", "Failed to load projects");

//         } finally {

//             setLoading(false);

//         }

//     };

//     const handleOpen = () => {

//         setOpen(true);

//         fetchProjects();

//     };

//     return (
//         <>
//             <Button variant="text" color="primary" onClick={handleOpen}>

//                 {row.projectCount}
//             </Button>
//             <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" fullWidth>
//                 <DialogTitle>Projects for {row.projectRoleName}</DialogTitle>
//                 <DialogContent>

//                     {loading && <Typography>Loading projects...</Typography>}

//                     {!loading && projects.length === 0 && (
//                         <Typography>No projects mapped</Typography>

//                     )}

//                     {!loading && projects.length > 0 && (
//                         <div style={{ marginTop: 10 }}>
//                             <Box

//                                 sx={{

//                                     display: "grid",

//                                     gridTemplateColumns: "repeat(4, minmax(0, 1fr))",

//                                     border: "1px solid #eee",

//                                     borderRadius: 1,

//                                     overflow: "hidden",

//                                 }}
//                             >

//                                 {projects.map((project, index) => {

//                                     const col = index % 4;

//                                     const totalRows = Math.ceil(projects.length / 4);

//                                     const rowIndex = Math.floor(index / 4);

//                                     const isLastRow = rowIndex === totalRows - 1;

//                                     return (
//                                         <Typography

//                                             key={`${project.projectId}-${index}`}

//                                             sx={{

//                                                 padding: "12px 16px",

//                                                 fontSize: "0.8rem",

//                                                 borderRight: col < 3 ? "1px solid #eee" : "none",

//                                                 borderBottom: !isLastRow ? "1px solid #eee" : "none",

//                                                 whiteSpace: "nowrap",

//                                                 overflow: "hidden",

//                                                 textOverflow: "ellipsis",

//                                                 "&:hover": { backgroundColor: "#f5f5f5" },

//                                             }}
//                                         >

//                                             {project.projectName}
//                                         </Typography>

//                                     );

//                                 })}
//                             </Box>
//                         </div>

//                     )}
//                 </DialogContent>
//                 <DialogActions>
//                     <Button onClick={() => setOpen(false)}>Close</Button>
//                 </DialogActions>
//             </Dialog>
//         </>

//     );

// }

// /* =======================

//    Activation Toggle

// ======================= */

// type ActivationToggleProps = {

//     row: ProjectRoleRow;

//     id: string;

//     api: any;

//     permissions: string[];

// };

// function ActivationToggle({ row, api, permissions }: ActivationToggleProps) {

//     const mappingId = row.id;

//     const normalized = (p: string) => p.replace(/\s+/g, " ").trim().toLowerCase();

//     const canToggle = (permissions || []).some(

//         (p) => normalized(p) === normalized("Activate / Deactivate Project role template mapping")

//     );

//     const [openConfirm, setOpenConfirm] = React.useState(false);

//     const [pendingStatus, setPendingStatus] = React.useState<boolean | null>(null);

//     const handleToggle = () => {

//         if (!mappingId) {

//             showToast("error", "Missing mapping ID");

//             return;

//         }

//         setPendingStatus(!row.activation);

//         setOpenConfirm(true);

//     };

//     const updateActivation = async (status: boolean) => {

//         try {

//             await toggleActivationStatus(mappingId, { activation: status });

//             api.updateRows([{ id: mappingId, activation: status }]);

//             showToast(

//                 "success",

//                 `Project Role ${row.projectRoleName} is now ${status ? "Active" : "Inactive"}`

//             );

//         } catch {

//             showToast("error", "Failed to toggle activation");

//         }

//     };

//     const handleConfirm = async () => {

//         if (pendingStatus === null) return;

//         setOpenConfirm(false);

//         await updateActivation(pendingStatus);

//     };

//     if (!canToggle) return null;

//     return (
//         <>
//             <FormControlLabel

//                 control={
//                     <Switch

//                         checked={!!row.activation}

//                         onChange={handleToggle}

//                         color="primary"

//                     />

//                 }

//                 label={row.activation ? "ACTIVE" : "INACTIVE"}

//             />
//             <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
//                 <DialogTitle>

//                     {pendingStatus ? "Confirm Activation" : "Confirm Deactivation"}
//                 </DialogTitle>
//                 <DialogContent>
//                     <Typography>

//                         {pendingStatus

//                             ? "Are you sure you want to activate this project role mapping?"

//                             : "The following workforces will be impacted. Are you sure you want to deactivate the project role mapping?"}
//                     </Typography>
//                 </DialogContent>
//                 <DialogActions>
//                     <Button onClick={() => setOpenConfirm(false)}>No</Button>
//                     <Button

//                         color={pendingStatus ? "primary" : "error"}

//                         variant="contained"

//                         onClick={handleConfirm}
//                     >

//                         Yes
//                     </Button>
//                 </DialogActions>
//             </Dialog>
//         </>

//     );

// }

// /* =======================

//    Columns Export

// ======================= */

// export const projectroleColumns = (

//     onCopy: (row: ProjectRoleRow) => void,

//     permissions: string[]

// ): GridColDef<ProjectRoleRow>[] => {

//     const normalize = (str: string) =>

//         str.replace(/\s+/g, " ").replace(/\u00A0/g, " ").trim().toLowerCase();

//     const safePermissions = (permissions || []).map(normalize);

//     const canEdit = safePermissions.includes(normalize("Edit Project role template mapping"));

//     const canToggle = safePermissions.includes(

//         normalize("Activate / Deactivate Project role template mapping")

//     );

//     const router = useRouter();

//     return [

//         {

//             field: "projectRoleName",

//             headerName: "Project Role Name",

//             flex: 2,

//             resizable: true,

//             minWidth: 150,

//             headerClassName: "super-app-theme--header",

//             headerAlign: "center",

//             renderHeader: (params) => (
//                 <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>

//                     {params.colDef.headerName}
//                 </Typography>

//             ),

//         },

//         {

//             field: "projectCount",

//             headerName: "Mapping",

//             flex: 1,

//             resizable: true,

//             minWidth: 100,

//             headerClassName: "super-app-theme--header",

//             headerAlign: "center",

//             align: "center",

//             renderHeader: (params) => (
//                 <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>

//                     {params.colDef.headerName}
//                 </Typography>

//             ),

//             renderCell: (params) => <MappingModal row={params.row} />,

//         },

//         {

//             field: "modifiedAt",

//             headerName: "Modified At",

//             flex: 2,

//             resizable: true,

//             minWidth: 150,

//             headerClassName: "super-app-theme--header",

//             headerAlign: "center",

//             renderHeader: (params) => (
//                 <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>

//                     {params.colDef.headerName}
//                 </Typography>

//             ),

//             renderCell: (params) => {

//                 if (!params.value) return "-";

//                 const date = new Date(params.value);

//                 return (
//                     <Typography sx={{ fontSize: "13px" }}>

//                         {date.toLocaleString(undefined, {

//                             year: "numeric",

//                             month: "short",

//                             day: "numeric",

//                             hour: "2-digit",

//                             minute: "2-digit",

//                             second: "2-digit",

//                         })}
//                     </Typography>

//                 );

//             },

//         },

//         canToggle

//             ? {

//                 field: "activation",

//                 headerName: "Activation Status",

//                 filterable: false,

//                 flex: 1.5,

//                 minWidth: 150,

//                 resizable: true,

//                 align: "center",

//                 headerAlign: "center",

//                 headerClassName: "super-app-theme--header",

//                 renderHeader: (params) => (
//                     <Typography sx={{ fontSize: "13px", fontWeight: "bold" }}>

//                         {params.colDef.headerName}
//                     </Typography>

//                 ),

//                 renderCell: (params) => (
//                     <ActivationToggle

//                         row={params.row}

//                         id={params.id as string}

//                         api={params.api}

//                         permissions={permissions}

//                     />

//                 ),

//             }

//             : null,

//         canEdit

//             ? {

//                 field: "actions",

//                 headerName: "Actions",

//                 type: "actions",

//                 filterable: false,

//                 resizable: true,

//                 flex: 2,

//                 minWidth: 150,

//                 align: "center",

//                 headerAlign: "center",

//                 headerClassName: "super-app-theme--header",

//                 renderCell: (params) => [
//                     <Tooltip title="Edit" key="edit">
//                         <GridActionsCellItem

//                             icon={<EditIcon />}

//                             label="Edit"

//                             onClick={() => {

//                                 const projectRoleId = params.row.projectRoleId;

//                                 if (!projectRoleId) {

//                                     showToast("error", "Project Role ID missing");

//                                     return;

//                                 }

//                                 router.push(

//                                     `/project-role-template-mapping/editprojectrole/${projectRoleId}`

//                                 );

//                             }}

//                         />
//                     </Tooltip>,
//                     <Tooltip title="Copy" key="copy">
//                         <GridActionsCellItem

//                             icon={<ContentCopyIcon />}

//                             label="Copy"

//                             onClick={() => onCopy(params.row)}

//                         />
//                     </Tooltip>,

//                 ],

//             }

//             : null,

//     ].filter(Boolean) as GridColDef<ProjectRoleRow>[];

// };

