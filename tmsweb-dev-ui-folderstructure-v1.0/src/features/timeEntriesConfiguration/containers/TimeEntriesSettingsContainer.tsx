"use client";

import { Spinner } from "../components/TimeEntriesUI";
import { TimeEntriesSettingsView } from "../components/TimeEntriesSettingsView";
import { useTimeEntriesSettings } from "../hooks/useTimeEntriesSettings";

export function TimeEntriesSettingsContainer() {
  const state = useTimeEntriesSettings();

  if (state.pageLoading) {
    return (
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        height: "60vh", gap: "12px", color: "#6B7280", fontSize: "14px",
      }}>
        <Spinner /> Loading configuration...
      </div>
    );
  }

  return <TimeEntriesSettingsView {...state} />;
}
