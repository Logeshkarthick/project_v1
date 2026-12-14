

"use client";

import React from "react";

import {

    FormControl,

    InputLabel,

    Select,

    MenuItem,

    Checkbox,

    ListItemText,

    Box,

    Chip,

    Typography,

    Alert,

    Modal,

    Button,

    CircularProgress,

} from "@mui/material";

import { Template, ProjectRole } from "../types/BulkAddTypes";

/* ================= LOADING SPINNER ================= */

export function LoadingSpinner() {

    return (
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
            <CircularProgress />
        </Box>

    );

}

/* ================= PROJECT ROLES SELECT ================= */

type ProjectRolesSelectProps = {

    selectedRoles: string[];

    projectRoles: ProjectRole[];

    getProjectName: (roleId: string) => string;

    onChange: (e: any) => void;

};

export function ProjectRolesSelect({

    selectedRoles,

    projectRoles,

    getProjectName,

    onChange,

}: ProjectRolesSelectProps) {

    return (
        <FormControl fullWidth margin="dense">
            <InputLabel id="project-roles-label">Project Roles</InputLabel>
            <Select

                labelId="project-roles-label"

                label="Project Roles"

                multiple

                value={selectedRoles}

                onChange={onChange}

                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}

                renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>

                        {selected.map((roleId) => (
                            <Chip key={roleId} label={getProjectName(roleId)} />

                        ))}
                    </Box>

                )}
            >

                {projectRoles.map((pr) => (
                    <MenuItem key={pr.id} value={pr.id}>
                        <Checkbox checked={selectedRoles.includes(pr.id)} />
                        <ListItemText primary={pr.projectName} />
                    </MenuItem>

                ))}
            </Select>
        </FormControl>

    );

}

/* ================= TEMPLATES SELECT ================= */

type TemplatesSelectProps = {

    selectedTemplates: string[];

    availableTemplates: Template[];

    onChange: (e: any) => void;

};

export function TemplatesSelect({

    selectedTemplates,

    availableTemplates,

    onChange,

}: TemplatesSelectProps) {

    return (
        <FormControl fullWidth margin="dense">
            <InputLabel id="template-label">Templates</InputLabel>
            <Select

                labelId="template-label"

                label="Templates"

                multiple

                value={selectedTemplates}

                onChange={onChange}

                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}

                renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>

                        {selected.map((id) => {

                            const template = availableTemplates.find((t) => t.id === id);

                            return <Chip key={id} label={template?.name ?? id} />;

                        })}
                    </Box>

                )}
            >

                {availableTemplates.map((t) => (
                    <MenuItem key={t.id} value={t.id}>
                        <Checkbox checked={selectedTemplates.includes(t.id)} />
                        <ListItemText primary={t.name} />
                    </MenuItem>

                ))}
            </Select>
        </FormControl>

    );

}

/* ================= NO HIERARCHY ALERT ================= */

type NoHierarchyAlertProps = {

    rolesWithoutHierarchy: string[];

    getProjectName: (roleId: string) => string;

};

export function NoHierarchyAlert({

    rolesWithoutHierarchy,

    getProjectName,

}: NoHierarchyAlertProps) {

    if (rolesWithoutHierarchy.length === 0) return null;

    return (
        <Alert severity="info" sx={{ mt: 2 }}>

            New hierarchy will be created for:{" "}

            {rolesWithoutHierarchy.map(getProjectName).join(", ")}
        </Alert>

    );

}

/* ================= CONFLICT MODAL ================= */

type ConflictModalProps = {

    show: boolean;

    conflictTemplate: string | null;

    conflictRoles: string[];

    availableTemplates: Template[];

    getProjectName: (roleId: string) => string;

    onSkip: () => void;

    onRemove: () => void;

};

export function ConflictModal({

    show,

    conflictTemplate,

    conflictRoles,

    availableTemplates,

    getProjectName,

    onSkip,

    onRemove,

}: ConflictModalProps) {

    if (!show || !conflictTemplate) return null;

    return (
        <Modal open>
            <Box sx={{ p: 3, bgcolor: "#fff", mx: "auto", mt: "20%", width: 400 }}>
                <Typography sx={{ color: "black" }}>

                    Template "{availableTemplates.find((t) => t.id === conflictTemplate)?.name ?? conflictTemplate}" already exists for roles:{" "}

                    {conflictRoles.map(getProjectName).join(", ")}
                </Typography>
                <Box mt={2} display="flex" justifyContent="flex-end" gap={1}>
                    <Button onClick={onSkip}>Skip</Button>
                    <Button color="error" onClick={onRemove}>

                        Remove
                    </Button>
                </Box>
            </Box>
        </Modal>

    );

}
