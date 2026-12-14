

/* ================= TYPES ================= */

export interface LogEntry {

    key: {

        timestamp: string;

        id: string;

    };

    triggeredBy: string;

    action: string;

    details: string;

}

export interface AuditEntry {

    id: string;

    timestamp: string;

    action: string;

    projectRoleId: string;

    projectRoleName: string;

    changedTemplates: string;

    performedBy: string;

}
