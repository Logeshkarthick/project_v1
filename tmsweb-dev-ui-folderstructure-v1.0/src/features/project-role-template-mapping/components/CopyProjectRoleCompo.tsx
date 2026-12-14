
"use client";

import React from "react";

import {

    Autocomplete,

    TextField,

    CircularProgress,

    Alert,

    Button,

    DialogActions,

    DialogContent,

} from "@mui/material";

import { ProjectRoleRow } from "../utils/ProjectRoleColumn"; 

import { ProjectRoleOption } from "../types/CopyTypes";

/* ================= SOURCE INFO ALERT ================= */

type SourceInfoAlertProps = {

    sourceRow: ProjectRoleRow | null;

};

export function SourceInfoAlert({ sourceRow }: SourceInfoAlertProps) {

    if (!sourceRow) return null;

    return (
        <Alert severity="info" sx={{ mb: 2 }}>

            Copying from: <strong>{sourceRow.projectRoleName}</strong>
        </Alert>

    );

}

/* ================= ROLE AUTOCOMPLETE ================= */

type RoleAutocompleteProps = {

    roles: ProjectRoleOption[];

    selectedRole: ProjectRoleOption | null;

    loadingRoles: boolean;

    onChange: (value: ProjectRoleOption | null) => void;

};

export function RoleAutocomplete({

    roles,

    selectedRole,

    loadingRoles,

    onChange,

}: RoleAutocompleteProps) {

    return (
        <Autocomplete

            options={roles}

            loading={loadingRoles}

            value={selectedRole}

            onChange={(_, value) => {

                console.log("🟣 Selected role:", value);

                onChange(value);

            }}

            getOptionLabel={(option) => option?.projectRoleName ?? ""}

            filterOptions={(options, state) => {

                const search = state.inputValue?.toLowerCase() ?? "";

                return options

                    .filter((o) => (o.projectRoleName ?? "").toLowerCase().includes(search))

                    .slice(0, 10);

            }}

            renderInput={(params) => (
                <TextField

                    {...params}

                    label="Select Target Project Role"

                    placeholder="Type to search..."

                    helperText="Select a project role to copy the template mapping"

                    InputProps={{

                        ...params.InputProps,

                        endAdornment: (
                            <>

                                {loadingRoles && <CircularProgress size={18} />}

                                {params.InputProps.endAdornment}
                            </>

                        ),

                    }}

                />

            )}

        />

    );

}

/* ================= DIALOG BODY ================= */

type CopyDialogBodyProps = {

    sourceRow: ProjectRoleRow | null;

    roles: ProjectRoleOption[];

    selectedRole: ProjectRoleOption | null;

    loadingRoles: boolean;

    loading: boolean;

    onRoleChange: (value: ProjectRoleOption | null) => void;

    onClose: () => void;

    onCopy: () => void;

};

export function CopyDialogBody({

    sourceRow,

    roles,

    selectedRole,

    loadingRoles,

    loading,

    onRoleChange,

    onClose,

    onCopy,

}: CopyDialogBodyProps) {

    return (
        <>
            <DialogContent>
                <SourceInfoAlert sourceRow={sourceRow} />
                <RoleAutocomplete

                    roles={roles}

                    selectedRole={selectedRole}

                    loadingRoles={loadingRoles}

                    onChange={onRoleChange}

                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={loading}>

                    Cancel
                </Button>
                <Button

                    variant="contained"

                    disabled={!selectedRole || loading}

                    onClick={onCopy}
                >

                    {loading ? <CircularProgress size={20} /> : "Copy"}
                </Button>
            </DialogActions>
        </>

    );

}
