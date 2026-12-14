'use client';
 
import React, { useEffect, useMemo, useState } from 'react';
// import TimeEntries from '@/views/settings/TimeEntries/TimeEntries';
import TimesheetView from '@/features/my-entries/containers/TimesheetView';
// import MyApproval from '@/views/approver/MyApproval';
import { Clock3 } from 'lucide-react';
// import MyTeamEntries from '@/views/approver/MyTeamEntries';
 
// ⬇️ NEW: import the same constants used in TimesheetView
import {  SLA_ROUTES } from '@/constants/APIConstants/myentries/MyEntriesConstants'; // ✅ same source as TimesheetView
import { fetchWithAuth } from '@/shared/lib/fetchClient';
// In TimesheetView this is how SLA is fetched every minute. We'll mirror it here. [1](https
const ACTIVE_BLUE = '#2E6AA5';
 
type Props = {
  /** Count to show inside "My Approval (…)" */
  approvalCount?: number;
  /** SLA text on the right, e.g., "1d : 12h : 13m" (used as initial fallback) */
  slaText?: string;
  /**
   * Optional: initial selected tab
   * 0 = My Entries, 1 = My Approval, 2 = Team Entries
   */
  initialTab?: 0 | 1 | 2;
};
 
export default function TimesheetWithSlaHeader({
  approvalCount = 0,
  slaText = '1d : 12h : 13m',
  initialTab = 1,
}: Props) {
    const [approvalCountState, setApprovalCountState] = useState<number>(approvalCount);
  const [tab, setTab] = useState<0 | 1 | 2>(initialTab);
 
  // ⬇️ NEW: internal state that will be live-updated from backend
  const [liveSla, setLiveSla] = useState<string>(slaText);
 
  // ⬇️ NEW: fetch SLA once on mount and refresh every 60s (same as TimesheetView)
  useEffect(() => {
    let timer: number | undefined;
    let cancelled = false;
 
    const fetchSla = async () => {
      try {
        const url = `${SLA_ROUTES.GET_SLA_TIME()}`;
        const res = await fetchWithAuth("/sla/config/regions/sla-time", { method: 'GET' });
        console.log(res)
        const txt = await res.text();
        if (!cancelled) setLiveSla(txt || '');
      } catch {
        if (!cancelled) setLiveSla(''); // silent fallback
      }
    };
 
    // initial load + poll every minute, same cadence as TimesheetView
    fetchSla();
    timer = window.setInterval(fetchSla, 60_000);
 
    return () => {
      cancelled = true;
      if (timer) window.clearInterval(timer);
    };
  }, []);
  // This mirrors the SLA fetching pattern used in TimesheetView.tsx. [1](https://relevantztech-my.sharepoint.com/personal/ganapathy_sankaranarayanan_relevantz_com/Documents/Microsoft%20Copilot%20Chat%20Files/TimesheetView.tsx)
 
  const TABS = useMemo(
    () => [
      { key: 0 as const, label: 'My Entries' },
      { key: 1 as const, label: `My Approval (${approvalCountState})` },
      { key: 2 as const, label: 'Team Entries' },
    ],
    [approvalCountState]
  );
 
  return (
    <div className="h-[93svh] flex flex-col overflow-hidden bg-[#F4F6FB]">
      {/* HEADER BAR */}
      <div className="flex-none bg-white border-b border-slate-200 shadow-sm">
        <div className="px-4 sm:px-6 pt-3 pb-3">
          <div className="flex items-center justify-between">
            {/* Left: Title */}
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Timesheet</h1>
 
            {/* Center: Segmented control */}
            <div className="flex-1 flex justify-center px-2">
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white p-1 overflow-x-auto">
                {TABS.map(({ key, label }) => {
                  const active = tab === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setTab(key)}
                      className={[
                        'px-4 py-2 text-sm whitespace-nowrap rounded-md transition-colors duration-150',
                        active ? 'font-semibold text-white' : 'text-slate-700 hover:text-slate-900',
                      ].join(' ')}
                      style={active ? { backgroundColor: ACTIVE_BLUE } : undefined}
                      aria-pressed={active}
                      aria-label={label}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
 
            {/* Right: SLA (icon + text, no pill) */}
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-2 text-slate-700">
                <Clock3 size={18} className="text-slate-700" />
 
                {/* SLA label bigger */}
                <span className="text-sm font-medium tracking-wide text-slate-700">
                  SLA
                </span>
 
                {/* SLA value bigger */}
                <span className="text-sm font-semibold text-slate-900">
                  {liveSla || slaText /* falls back to prop if fetch is empty */}
                </span>
              </div>
            </div>
 
          </div>
        </div>
      </div>
 
      {/* CONTENT AREA */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {tab === 0 && (
          <div className="flex-1 min-h-0 overflow-auto">
            {/* My Entries */}
            <TimesheetView />
          </div>
        )}
 
        {tab === 1 && (
  <div className="flex-1 min-h-0 overflow-auto">
    {/* My Approval */}
    {/* <MyApproval onCountChange={setApprovalCountState} /> */}
  </div>
)}
 
        {tab === 2 && (
          <div className="flex-1 min-h-0 overflow-auto">
            {/* Team Entries */}
            {/* <MyTeamEntries /> */}
          </div>
        )}
      </div>
    </div>
  );
}
 
 
 
 
 