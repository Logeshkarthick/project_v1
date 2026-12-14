"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { AuditLogApi, auditService } from "@/features/audit-log/services/auditService";

export default function AuditLogPanel({
  serviceName,
  title = "Audit log",
  defaultOpen = false,
  allowedActions,
  refreshKey,
}: {
  serviceName: string;
  title?: string;
  defaultOpen?: boolean;
  allowedActions?: string[];
  refreshKey?: number;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<AuditLogApi[]>([]);
  const [error, setError] = useState<string | null>(null);

  function formatAuditValue(val: any, context: "old" | "new"): string {
    if (val === null || val === undefined) {
      return context === "old" ? "No previous value" : "No new value";
    }
    if (typeof val === "object" && Object.keys(val).length === 0) {
      return context === "old" ? "No previous value" : "Empty";
    }
    if (val === "") return "Empty";
    return String(val);
  }

  // useEffect(() => {
  //   let cancelled = false;
  //   (async () => {
  //     try {
  //       setLoading(true);
  //       const data = await auditService.getByServiceName(serviceName);
  //       if (!cancelled) {
  //         const filtered =
  //           allowedActions && allowedActions.length > 0
  //             ? data.filter((log) => allowedActions.includes(log.action ?? ""))
  //             : data;

  //         const sorted = [...filtered].sort((a, b) => {
  //           const aTime = new Date(a.key.timestamp).getTime();
  //           const bTime = new Date(b.key.timestamp).getTime();
  //           return bTime - aTime;
  //         });

  //         setLogs(sorted);
  //       }
  //     } catch (e) {
  //       if (!cancelled) setError("Failed to load audit logs");
  //       console.error(e);
  //     } finally {
  //       if (!cancelled) setLoading(false);
  //     }
  //   })();
  //   return () => {
  //     cancelled = true;
  //   };
  // }, [serviceName, allowedActions]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = await auditService.getByServiceName(serviceName);
        if (!cancelled) {
          const noFailure = (data ?? []).filter((log) => log.status !== "FAILURE");
          const filtered =
            allowedActions && allowedActions.length > 0
              ? noFailure.filter((log) => allowedActions.includes(log.action ?? ""))
              : noFailure;
          const sorted = [...filtered].sort((a, b) => {
            const aTime = new Date(a.key.timestamp).getTime();
            const bTime = new Date(b.key.timestamp).getTime();
            return bTime - aTime;
          });
          setLogs(sorted);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError("Failed to load audit logs");
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [serviceName, allowedActions, refreshKey]);

  return (
    <div className="rounded-xl border border-gray-200 p-3 sm:p-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 text-left cursor-pointer"
        aria-expanded={open}
        aria-controls="audit-log-panel"
      >
        {open ? (
          <ChevronUp className="h-5 w-5 text-gray-700" />
        ) : (
          <ChevronDown className="h-5 w-5 text-gray-700" />
        )}
        <span className="text-lg font-semibold text-black">{title}</span>
      </button>

      {open && (
        <div id="audit-log-panel" className="mt-3 sm:mt-4 space-y-3">
          {loading && (
            <div className="flex items-center gap-2 text-gray-600">
              <span className="w-4 h-4 animate-spin rounded-full border-t-2 border-b-2 border-gray-500 inline-block" />
              <span>Loading audit logs…</span>
            </div>
          )}

          {!loading && error && (
            <div className="text-sm text-red-600">{error}</div>
          )}

          {!loading && !error && logs.length === 0 && (
            <div className="text-sm text-gray-500">No audit logs found.</div>
          )}

          {!loading &&
            !error &&
            logs.map((log) => {
              const dt = new Date(log.key.timestamp);
              const formatted =
                isNaN(dt.getTime())
                  ? log.key.timestamp
                  : dt
                    .toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                      hour12: true,
                    })
                    .replace(",", " |");

              const hasNewValue =
                log.newValue !== null &&
                log.newValue !== undefined &&
                !(
                  typeof log.newValue === "object" &&
                  Object.keys(log.newValue).length === 0
                );

              return (
                <div
                  key={log.key.id}
                  className="rounded-xl bg-[#eef3ff] border border-[#1e4d7b] px-3 py-3 sm:px-5 sm:py-4"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center rounded-full bg-[#e5e3f2] px-3 py-1 text-sm font-semibold text-gray-900">
                      {log.action ? log.action : "INFO"}
                    </span>
                    <span className="text-sm text-gray-700">
                      {log.triggeredBy}
                      {formatted && <> &nbsp;|&nbsp; {formatted}</>}
                    </span>
                  </div>

                  {log.details && (
                    <div className="mt-3 text-sm text-gray-800">
                      <span className="text-gray-600">Details: </span>
                      <span className="font-semibold">{log.details}</span>
                    </div>
                  )}

                  {/* {log.newValue && (
                    <div className="mt-2 text-xs text-gray-700">
                      {log.action !== "CREATE" && (
                        <>
                          <span className="text-gray-600">Old:&nbsp;</span>
                          <code className="rounded bg-white px-1 py-0.5">
                            {formatAuditValue(log.oldValue, "old")}
                          </code>
                          <span className="mx-2 text-gray-500">→</span>
                        </>
                      )}

                      <span className="text-gray-600">New:&nbsp;</span>
                      <code className="rounded bg-white px-1 py-0.5">
                        {formatAuditValue(log.newValue, "new")}
                      </code>
                    </div>
                  )} */}

                  {hasNewValue && (
                    <div className="mt-2 text-xs text-gray-700">
                      {log.action !== "CREATE" && (
                        <>
                          <span className="text-gray-600">Old:&nbsp;</span>
                          <code className="rounded bg-white px-1 py-0.5">
                            {formatAuditValue(log.oldValue, "old")}
                          </code>
                          <span className="mx-2 text-gray-500">→</span>
                        </>
                      )}

                      <span className="text-gray-600">New:&nbsp;</span>
                      <code className="rounded bg-white px-1 py-0.5">
                        {formatAuditValue(log.newValue, "new")}
                      </code>
                    </div>
                  )}

                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}