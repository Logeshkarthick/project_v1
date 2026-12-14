import { useEffect, useState } from "react";
import { getLeaveHolidayConfig, LeaveHolidayConfig } from "@/features/my-entries/services/MyEntriesService";

export function useLeaveHolidayConfig() {
  const [config, setConfig] = useState<LeaveHolidayConfig | null>(null);

  useEffect(() => {
    getLeaveHolidayConfig()
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  return config;
}
