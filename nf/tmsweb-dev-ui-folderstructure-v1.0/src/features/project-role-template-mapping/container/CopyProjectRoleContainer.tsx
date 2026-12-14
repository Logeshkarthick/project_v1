

"use client";

import React from "react";

import { Dialog, DialogTitle } from "@mui/material";

import { useCopyTemplateProjectRole } from "../hooks/CopyHooks";

import { CopyDialogBody } from "../components/CopyProjectRoleCompo";

import { CopyTemplateProjectRoleProps } from "../types/CopyTypes";

/* ================= CONTAINER ================= */

export default function CopyTemplateProjectRole({

    open,

    onClose,

    sourceRow,

    onSuccess,

    existingRows,

}: CopyTemplateProjectRoleProps) {

    const {

        roles,

        selectedRole,

        setSelectedRole,

        loading,

        loadingRoles,

        handleCopy,

    } = useCopyTemplateProjectRole(open, sourceRow, existingRows, onClose);

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Copy Project Role – Template Mapping</DialogTitle>
            <CopyDialogBody

                sourceRow={sourceRow}

                roles={roles}

                selectedRole={selectedRole}

                loadingRoles={loadingRoles}

                loading={loading}

                onRoleChange={setSelectedRole}

                onClose={onClose}

                onCopy={handleCopy}

            />
        </Dialog>

    );

}
