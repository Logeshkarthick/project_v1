"use client";

import React from "react";

import { Box, Typography, Collapse, IconButton } from "@mui/material";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import { useAuditLog } from "../hooks/AuditHooks";

import {

    AuditLogLoading,

    AuditLogError,

    AuditLogEmpty,

    AuditEntryList,

} from "../components/AuditCompo";

/* ================= CONTAINER ================= */

export default function AuditLog() {

    const { open, setOpen, entries, loading, error } = useAuditLog();

    return (
        <Box sx={{ mt: 1 }}>

            {/* Header */}
            <Box

                onClick={() => setOpen((p) => !p)}

                sx={{

                    display: "flex",

                    alignItems: "center",

                    gap: 0.5,

                    py: 1,

                    cursor: "pointer",

                    width: "fit-content",

                }}
            >
                <IconButton

                    size="small"

                    sx={{

                        p: 0,

                        transform: open ? "rotate(180deg)" : "rotate(0deg)",

                        transition: "transform 0.2s",

                    }}
                >
                    <ExpandMoreIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" fontWeight="bold" color="black">

                    Audit log
                </Typography>
            </Box>
            <Collapse in={open}>

                {loading ? (
                    <AuditLogLoading />

                ) : error ? (
                    <AuditLogError message={error} />

                ) : entries.length === 0 ? (
                    <AuditLogEmpty />

                ) : (
                    <AuditEntryList entries={entries} />

                )}
            </Collapse>
        </Box>

    );

}
