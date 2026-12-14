
import { BIOMETRIC_ROUTES } from "../constants/myTeamEntries.constants";

export type BiometricEntry = {
  employeeId: string;
  workTimeHHMM: string;
  processDate: string;
};

export const biometricService = {
  async getTimeEntriesByEmployeeNumber(employeeNumber: string) {
    if (!employeeNumber) {
      return [];
    }

    const url = BIOMETRIC_ROUTES.POST_TIME_ENTRY_BULK;
    console.log(`[Biometric] Fetching for employee: ${employeeNumber}`);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeIds: [String(employeeNumber)] }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        console.warn(
          `[Biometric] API returned ${res.status} for ${employeeNumber}`,
        );
        return [];
      }

      const data = await res.json();
      const result = Array.isArray(data) ? data : data.workLogs || [];
      console.log(
        `[Biometric] Received ${result.length} records for ${employeeNumber}`,
      );
      return result;
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.warn(`[Biometric] Timeout for employee ${employeeNumber}`);
      } else {
        console.warn(`[Biometric] Error for ${employeeNumber}:`, error.message);
      }
      return [];
    }
  },
};
