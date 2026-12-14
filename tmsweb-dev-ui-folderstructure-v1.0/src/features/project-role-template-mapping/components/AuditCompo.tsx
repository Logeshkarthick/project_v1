"use client";

import React from "react";

import { Box, Typography, CircularProgress } from "@mui/material";

import { AuditEntry } from "../types/AuditTypes";

/* ================= LOADING STATE ================= */

export function AuditLogLoading() {

    return (
        <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
            <CircularProgress size={20} />
        </Box>

    );

}

/* ================= ERROR STATE ================= */

type AuditLogErrorProps = { message: string };

export function AuditLogError({ message }: AuditLogErrorProps) {

    return (
        <Typography variant="caption" color="error" sx={{ px: 1 }}>

            {message}
        </Typography>

    );

}

/* ================= EMPTY STATE ================= */

export function AuditLogEmpty() {

    return (
        <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>

            No audit log entries found.
        </Typography>

    );

}

/* ================= SINGLE ENTRY CARD ================= */

type AuditEntryCardProps = { entry: AuditEntry };

export function AuditEntryCard({ entry }: AuditEntryCardProps) {

    return (
        <Box

            sx={{

                bgcolor: "#EAECF4",

                borderRadius: "10px",

                px: 2,

                py: 1.25,

                flexShrink: 0,

            }}
        >

            {/* Row 1: Action badge + triggered by + timestamp */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
                <Box

                    sx={{

                        fontSize: 12,

                        fontWeight: 500,

                        bgcolor: "#D1D4E0",

                        color: "#3a3a3a",

                        borderRadius: "999px",

                        px: 1.5,

                        py: 0.4,

                        whiteSpace: "nowrap",

                    }}
                >

                    {entry.action}
                </Box>
                <Typography variant="caption" sx={{ color: "text.secondary", fontSize: 12 }}>

                    {entry.performedBy} | {entry.timestamp}
                </Typography>
            </Box>

            {/* Row 2: Project Role */}
            <Typography

                variant="caption"

                sx={{ mt: 0.75, display: "block", color: "text.secondary" }}
            >

                Project Role :{" "}
                <Box component="span" sx={{ fontWeight: 700, color: "text.primary" }}>

                    {entry.projectRoleName !== "—"

                        ? `${entry.projectRoleName} `

                        : entry.projectRoleId}
                </Box>
            </Typography>

            {/* Row 3: Changed Templates */}
            <Typography

                variant="caption"

                sx={{ mt: 0.25, display: "block", color: "text.secondary" }}
            >

                Changed Templates :{" "}
                <Box component="span" sx={{ fontWeight: 700, color: "text.primary" }}>

                    {entry.changedTemplates}
                </Box>
            </Typography>
        </Box>

    );

}

/* ================= ENTRIES LIST ================= */

type AuditEntryListProps = { entries: AuditEntry[] };

export function AuditEntryList({ entries }: AuditEntryListProps) {

    return (
        <Box

            sx={{

                maxHeight: 92,

                overflowY: "auto",

                display: "flex",

                flexDirection: "column",

                gap: 1,

                pr: 0.5,

                "&::-webkit-scrollbar": { width: "6px" },

                "&::-webkit-scrollbar-track": { bgcolor: "#EAECF4", borderRadius: "10px" },

                "&::-webkit-scrollbar-thumb": { bgcolor: "#B0B4C8", borderRadius: "10px" },

                scrollbarWidth: "thin",

                scrollbarColor: "#B0B4C8 #EAECF4",

            }}
        >

            {entries.map((entry) => (
                <AuditEntryCard key={entry.id} entry={entry} />

            ))}
        </Box>

    );

}
