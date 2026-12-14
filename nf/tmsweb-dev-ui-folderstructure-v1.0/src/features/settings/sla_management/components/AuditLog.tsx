'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuditLogs } from '@/features/settings/sla_management/hooks/useAuditLogs';
import { getSessionUser, SessionUser } from '@/features/settings/sla_management/utils/session';
import type { AuditLogRaw } from '@/features/settings/sla_management/services/slaAuditService';

/* ---------- helpers ---------- */

function toTitleFromAction(action?: string): string {
  if (!action) return 'SLA';
  const a = action.toUpperCase();
  if (a.includes('CREATE')) return 'SLA Created';
  if (a.includes('UPDATE') || a.includes('UPSERT')) return 'SLA Updated';
  if (a.includes('DELETE')) return 'SLA Deleted';
  return 'SLA Updated';
}

function formatDateTime(iso?: string): { date: string; time: string } {
  if (!iso) return { date: '-', time: '-' };

  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '-', time: '-' };
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  const date = `${day}-${month}-${year}`;
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  const time = `${h}:${m}${ap}`;

  return { date, time };
}
export default function AuditLogCard() {
  const [open, setOpen] = useState(true);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  useEffect(() => {
    setSessionUser(getSessionUser());
  }, []);

  const actorText = sessionUser
    ? `${sessionUser.empId} – ${sessionUser.empName}`
    : '—';

  const { data, loading, error } = useAuditLogs({
    serviceName: 'SLA-SERVICE',
  });

  const rows = useMemo(() => {
    return (data ?? []).map((r: AuditLogRaw, idx: number) => {
      const when =
        r.key?.timestamp ||
        r.createdAt ||
        r.timestamp;

      const { date, time } = formatDateTime(when);

      const isUpdate =
        r.action?.toUpperCase().includes('UPDATE') ||
        r.action?.toUpperCase().includes('UPSERT');

      return {
        key: r.key?.id ?? `${idx}`,
        badge: toTitleFromAction(r.action),
        actor: actorText,
        date,
        time,
        isUpdate,
        details: r.details,
      };
    });
  }, [data, actorText]);

  return (
    <div className="rounded-[12px] border border-slate-200 bg-white text-black">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-4 py-3 text-black"
      >
        <span className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          ▼
        </span>
        <span className="font-semibold text-[16px]">
          Audit log
        </span>
      </button>

      {open && (
        <div className="px-3 pb-3">
          <div className="rounded-[12px] border border-slate-200 text-black">

            {loading && (
              <div className="p-4 text-[13px]">Loading…</div>
            )}

            {error && (
              <div className="p-4 text-[13px]">
                Failed to load audit logs
              </div>
            )}

            {!loading && !error && rows.length === 0 && (
              <div className="p-4 text-[13px]">
                No audit logs found.
              </div>
            )}

            {!loading && !error && rows.length > 0 && (
              <div className="max-h-72 overflow-y-auto">
                {rows.map(row => (
                  <div key={row.key} className="p-3">
                    <div className="bg-[#ECF1FF] rounded-[12px] p-4 text-black">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="bg-[#DDE6FF] px-4 py-1 rounded-[20px] font-semibold text-[13px]">
                          {row.badge}
                        </span>

                        <span className="text-[13px]">
                          <b>{row.actor}</b> | {row.date} | {row.time}
                        </span>
                      </div>
                      {row.details && (
                        <div className="mt-3 text-[13px]">
                          {row.isUpdate ? (
                            <>
                              <span>
                                Details (Previous → New):{' '}
                              </span>
                              <span className="font-semibold">
                                {row.details}
                              </span>
                            </>
                          ) : (
                            <>
                              <span>Details: </span>
                              <span className="font-semibold">
                                {row.details}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}