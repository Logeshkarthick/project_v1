// === Backend wire types (from your Worklog GET) ===
export type WorklogKey = {
  serviceName: string;                // "SLA-SERVICE"
  timestamp: string;                  // ISO string
  id: string;                         // GUID
};

export type WorklogEntry = {
  key: WorklogKey;
  appName: string;                    // "Worklog"
  logType: 'INFO' | 'WARN' | 'ERROR' | string;
  triggeredBy: string;                // "SYSTEM" | user email | display name
  oldValue?: string | null;           // stringified JSON
  newValue?: string | null;           // stringified JSON
  action: string;                     // e.g., "UPSERT-ALL"
  details?: string | null;            // human readable summary if provided
  status?: 'SUCCESS' | 'FAILED' | string;
  source?: string;                    // e.g., "API"
};

// === UI model (your AuditLog card expects this) ===
export type AuditLog = {
  id: string;          // e.g. GUID or numeric id
  actor: string;       // e.g. "Senthil" or "SYSTEM"
  date: string;        // e.g. "12–Aug–2025" (en dash)
  time: string;        // e.g. "2:25pm"
  badge: 'SLA Created' | 'SLA Updated' | 'SLA Deleted';
  detailsPrefix?: string;  // "Details" or "Details (Previous → New)"
  details: string;     // main details text (bold portion)
};