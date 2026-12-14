

"use client";

import React from "react";

import {

    Dialog,

    DialogTitle,

    DialogContent,

    DialogActions,

    Button,

    Typography,

} from "@mui/material";

import { useBulkAddModal } from "../hooks/BulkAddHooks";

import {

    LoadingSpinner,

    ProjectRolesSelect,

    TemplatesSelect,

    NoHierarchyAlert,

    ConflictModal,

} from "../components/BulkAddCompo";

import { BulkAddModalProps } from "../types/BulkAddTypes";

/* ================= CONTAINER ================= */

export const BulkAddModal = ({

    open,

    onClose,

    existingTemplates = [],

    onSave,

}: BulkAddModalProps) => {

    const {

        // state

        selectedRoles,

        setSelectedRoles,

        selectedTemplates,

        availableTemplates,

        projectRoles,

        rolesWithoutHierarchy,

        conflictTemplate,

        conflictRoles,

        showConflictModal,

        isLoading,

        // actions

        fetchRolesDetails,

        handleTemplateChange,

        handleSkip,

        handleRemove,

        handleSave,

        resetForm,

        getProjectName,

    } = useBulkAddModal(open, onSave, onClose);

    const handleClose = () => {

        resetForm();

        onClose();

    };

    return (
        <>
            <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
                <DialogTitle>Bulk Add Templates</DialogTitle>
                <DialogContent>

                    {isLoading ? (
                        <LoadingSpinner />

                    ) : (
                        <>

                            {/* Project Roles */}
                            <ProjectRolesSelect

                                selectedRoles={selectedRoles}

                                projectRoles={projectRoles}

                                getProjectName={getProjectName}

                                onChange={async (e) => {

                                    const val = e.target.value as string[];

                                    setSelectedRoles(val);

                                    await fetchRolesDetails(val);

                                }}

                            />

                            {/* Templates */}
                            <TemplatesSelect

                                selectedTemplates={selectedTemplates}

                                availableTemplates={availableTemplates}

                                onChange={handleTemplateChange}

                            />

                            {/* No Hierarchy Alert */}
                            <NoHierarchyAlert

                                rolesWithoutHierarchy={rolesWithoutHierarchy}

                                getProjectName={getProjectName}

                            />

                            {/* Conflict Modal */}
                            <ConflictModal

                                show={showConflictModal}

                                conflictTemplate={conflictTemplate}

                                conflictRoles={conflictRoles}

                                availableTemplates={availableTemplates}

                                getProjectName={getProjectName}

                                onSkip={handleSkip}

                                onRemove={handleRemove}

                            />
                            <Typography sx={{ mt: 3, color: "black" }}>

                                NOTE: These templates are added at the bottom as parent templates
                            </Typography>
                        </>

                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button

                        variant="contained"

                        disabled={!selectedRoles.length || !selectedTemplates.length || isLoading}

                        onClick={handleSave}
                    >

                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </>

    );

};
