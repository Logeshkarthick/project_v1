'use client';
 
import { useMemo, useState } from 'react';
import { useAuditLogs } from '@/features/settings/sla_management/hooks/useAuditLogs';
 
function getLabel(action?: string, newValue?: string) {
  const a = action?.toUpperCase() || '';
 
  if (a.includes('CREATE_SYSTEM_ROLE')) return 'Role Created';
  if (a.includes('UPDATE_SYSTEM_ROLE')) return 'Role Updated';
 if (a.includes('RENAME_SYSTEM_ROLE')) return 'Role Renamed';
  if (a.includes('DEACTIVATED_SYSTEM_ROLE')) return 'Role Deactivated';
   if (a.includes('ACTIVATED_SYSTEM_ROLE')) return 'Role Activated';
   if (a.includes('UPDATE_ROLE_PERMISSIONS')) return 'Role Permission Updated';
  if (a.includes('UPDATE_ROLE_STATUS')) {
    try {
      const parsed = JSON.parse(newValue || '{}');
      return parsed.newStatus ? 'Activated' : 'Deactivated';
    } catch {
      return 'Status Updated';
    }
  }
 
  if (a.includes('ROLE_PERMISSIONS')) return 'Permission Changed';
  if (a.includes('RENAME')) return 'Role Renamed';
  if (a.includes('COPY')) return 'Role Copied';
 
  return 'Updated';
}
 
function format(iso?: string) {
  if (!iso) return '-';
 
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
 
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
 
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
 
  return `${day}-${month}-${year} | ${h}:${m}${ap}`;
}
 
export default function SystemRoleAuditSection() {
  const [open, setOpen] = useState(true);
 
  const { data } = useAuditLogs({
    serviceName: 'SYSTEM-ROLE-SERVICE',
  });
 
  const rows = useMemo(() => {
    return (data ?? [])
     .slice() 
    .sort((a: any, b: any) => {
      const t1 = new Date(a.key?.timestamp || a.createdAt || 0).getTime();
      const t2 = new Date(b.key?.timestamp || b.createdAt || 0).getTime();
      return t2 - t1; 
    })
    .map((r: any, i: number) => ({
      id: r.id ?? i,
      label: getLabel(r.action, r.newValue),
      actor: `${r.employeeId ?? '-'} - ${r.userName ?? '-'}`,
      time: format(r.key.timestamp || r.createdAt),
      details: r.details,
      triggeredBy: r.triggeredBy,
    }));
  }, [data]);
 
  return (
    <div className="mt-6">
 
      {/* HEADER */}
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 cursor-pointer text-[15px] font-medium text-black"
      >
        <span className={`transition ${open ? 'rotate-180' : ''}`}>⌃</span>
        Audit log
      </div>
 
      {/* CONTENT */}
      {open && (
        <div className="mt-3 bg-[#F3F6FF] border border-[#E5EAF5] rounded-xl p-4">
           <div className="max-h-[55px] overflow-y-auto pr-3">
          {rows.length === 0 && (
            <div className="text-sm text-gray-500">No logs found</div>
          )}
 
          {rows.map(row => (
            <div key={row.id} className="mb-4 last:mb-0">
 
              <div className="flex items-center gap-3 flex-wrap">
 
                <span className="bg-[#E6EDFF] text-[#1C3FAA] px-3 py-1 rounded-full text-[13px] font-medium">
                  {row.label}
                </span>
 
                <span className="text-[13px] text-gray-700">
                  {row.triggeredBy} | {row.time}
                </span>
 
              </div>
 
              {row.details && (
                <div className="mt-1 text-[13px] text-gray-600">
                  <span className="font-medium">Details:</span> {row.details}
                </div>
              )}
 
            </div>
          ))}
 </div>
        </div>
      )}
    </div>
  );
}