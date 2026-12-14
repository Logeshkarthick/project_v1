// src/views/settings/SettingsTab.tsx
'use client';

import TimeEntriesSettingsPage from '@/app/(timeEntry-config)/time-entries-config/page';
import SLAView from '@/features/settings/sla_management/containers/SLAView';
import { UserConfigContainer } from '@/features/userConfig';
import ConfirmDialog from '@/shared/components/Dialogs/ConfirmDialog';
import React, { useState } from 'react';


const TAB_LABELS = [
  'General',
  'Workday',
  'Time entries',
  'User Specific Configuration',
  'SLA Management',
];

// Primary brand blue (adjust to match Figma exactly)
const ACTIVE_BLUE = '#2E6AA5';

export default function SettingsTab() {
  const [value, setValue] = useState<number>(0);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [pendingTab, setPendingTab] = useState<number | null>(null);

  // NEW: dirty flag coming from SLAView
  const [slaDirty, setSlaDirty] = useState<boolean>(false);

  const handleChange = (newValue: number) => {
    const CURRENT_SLA_INDEX = 4;
    const leavingSla = value === CURRENT_SLA_INDEX && newValue !== CURRENT_SLA_INDEX;

    // Only block navigation if SLA tab has unsaved changes
    if (leavingSla && slaDirty) {
      setPendingTab(newValue);
      setConfirmOpen(true);
      return;
    }

    setValue(newValue);
  };

  const handleConfirmYes = () => {
    if (pendingTab !== null) setValue(pendingTab);
    setPendingTab(null);
    setConfirmOpen(false);
    // Reset dirty after leaving (SLA view will remount and re-sync)
    setSlaDirty(false);
  };

  const handleConfirmNo = () => {
    setPendingTab(null);
    setConfirmOpen(false);
  };

  return (
    <div className="h-[93svh] flex flex-col overflow-hidden bg-[#F4F6FB]">
      {/* Header */}
      <div className="flex-none bg-white border-b border-slate-200 shadow-sm">
        <div className="settings-width px-6 pt-3 pb-3">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Settings</h1>
        </div>

        {/* Tabs (exact same width) */}
        <div className="settings-width px-6 pb-3">
          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white p-1">
            {TAB_LABELS.map((label, idx) => {
              const active = value === idx;
              return (
                <button
                  key={label}
                  onClick={() => handleChange(idx)}
                  className={[
                    'px-4 py-2 text-sm whitespace-nowrap rounded-md transition-colors duration-150',
                    active ? 'font-semibold text-white' : 'text-slate-700 hover:text-slate-900',
                  ].join(' ')}
                  style={active ? { backgroundColor: ACTIVE_BLUE } : undefined}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content panes */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {value === 0 && (
          <div className="flex-1 overflow-auto p-6">
            {/* <SettingsView /> */}
          </div>
        )}
        {value === 1 && (
          <div className="flex-1 min-h-0 overflow-auto">
            {/* <WorkdayConfiguration /> */}
          </div>
        )}
        {value === 2 && (
          <div className="flex-1 overflow-auto bg-white">
            <TimeEntriesSettingsPage />
          </div>
        )}
        {value === 3 && (
          <div className="flex-1 overflow-auto bg-white">
                        <UserConfigContainer />

          </div>
        )}
        {value === 4 && (
          <div className="flex-1 min-h-0 overflow-hidden p-4">
            {/* NEW: Subscribe to dirty changes */}
            <SLAView onDirtyChange={setSlaDirty} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Unsaved Changes"
        message="You have unsaved changes in the SLA configuration. Are you sure you want to leave this tab?"
        cancelLabel="No, stay"
        confirmLabel="Yes, leave"
        onCancel={handleConfirmNo}
        onConfirm={handleConfirmYes}
      />
    </div>
  );
}

function EmptyTabPlaceholder({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <span className="text-sm text-slate-500">{label[0]}</span>
      </div>
      <p className="text-sm font-semibold text-slate-500">{label} configuration</p>
      <p className="text-xs text-slate-400 mt-1">Coming soon</p>
    </div>
  );
}