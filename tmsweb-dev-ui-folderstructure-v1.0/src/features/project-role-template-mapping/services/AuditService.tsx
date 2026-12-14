/* ================= SERVICE ================= */

import { LogEntry, AuditEntry } from "../types/AuditTypes";

export const API_URL =

    "http://192.168.8.90:8072/worklogz360/logs?serviceName=ProjectRoleTemplateMapping-SERVICE";

export const PROJECT_ROLE_API = (id: string) =>

    `http://localhost:8080/worklogz360/employees/project-role/${id}`;

export const POLL_INTERVAL_MS = 30_000;

/* ================= HELPERS ================= */

export function formatTimestamp(iso: string): string {

    const d = new Date(iso);

    if (isNaN(d.getTime())) return iso;

    const day = String(d.getDate()).padStart(2, "0");

    const month = d.toLocaleString("en-GB", { month: "short" });

    const year = d.getFullYear();

    const h = d.getHours();

    const min = String(d.getMinutes()).padStart(2, "0");

    return `${day}-${month}-${year} | ${h % 12 || 12}:${min}${h >= 12 ? "pm" : "am"}`;

}

export function findKey(obj: unknown, targetKey: string): string | null {

    if (!obj || typeof obj !== "object") return null;

    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {

        if (k === targetKey && typeof v === "string" && v) return v;

        const found = findKey(v, targetKey);

        if (found) return found;

    }

    return null;

}

export function collectNames(obj: unknown, results: string[] = []): string[] {

    if (!obj || typeof obj !== "object") return results;

    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {

        if (k === "name" && typeof v === "string" && v) results.push(v);

        else collectNames(v, results);

    }

    return results;

}

export function parseEntry(log: LogEntry): Omit<AuditEntry, "projectRoleName"> {

    let projectRoleId = "—";

    let changedTemplates = "—";

    try {

        const d = JSON.parse(log.details);

        projectRoleId = findKey(d, "projectRoleId") ?? "—";

        if (!projectRoleId || projectRoleId === "UNKNOWN") projectRoleId = "—";

        const names = collectNames(d);

        if (names.length > 0) changedTemplates = names.join(", ");

    } catch { /* leave defaults */ }

    return {

        id: log.key.id,

        timestamp: formatTimestamp(log.key.timestamp),

        action: log.action,

        projectRoleId,

        changedTemplates,

        performedBy: log.triggeredBy,

    };

}

/** Fetch project role name for a given ID. Returns "—" on failure. */

export async function fetchProjectRoleName(

    projectRoleId: string | undefined | null

): Promise<string> {

    if (!projectRoleId || projectRoleId === "—" || projectRoleId === "UNKNOWN") return "—";

    try {

        const res = await fetch(PROJECT_ROLE_API(projectRoleId), {

            credentials: "include",

        });

        if (!res.ok) return "—";

        const data = await res.json();

        return data?.name ?? data?.projectRoleName ?? "—";

    } catch {

        return "—";

    }

}

/** Fetch and process all audit log entries. */

export async function fetchAuditLogs(): Promise<AuditEntry[]> {

    const res = await fetch(API_URL);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data: LogEntry[] = await res.json();

    const sorted = [...data].sort(

        (a, b) =>

            new Date(b.key.timestamp).getTime() - new Date(a.key.timestamp).getTime()

    );

    const parsed = sorted.map(parseEntry);

    const names = await Promise.all(

        parsed.map((e) => fetchProjectRoleName(e.projectRoleId))

    );

    return parsed.map((e, i) => ({ ...e, projectRoleName: names[i] }));

}
