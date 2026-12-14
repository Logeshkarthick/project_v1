"use client";

import { useState, useEffect } from "react";

import { AuditEntry } from "../types/AuditTypes";

import { fetchAuditLogs, POLL_INTERVAL_MS } from "../services/AuditService";

/* ================= HOOK ================= */

export function useAuditLog() {

    const [open, setOpen] = useState(true);

    const [entries, setEntries] = useState<AuditEntry[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const loadLogs = async () => {

        try {

            const result = await fetchAuditLogs();

            setEntries(result);

            setError(null);

        } catch (err) {

            setError(err instanceof Error ? err.message : "Failed to load logs");

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        loadLogs();

        const timer = setInterval(loadLogs, POLL_INTERVAL_MS);

        return () => clearInterval(timer);

    }, []);

    return {

        open,

        setOpen,

        entries,

        loading,

        error,

    };

}
