import { API_BASE_URL } from "@/constants/APIConstants";

export const SETTINGS_BASE = `${API_BASE_URL}/settings`;

export const WORKDAY_API = {
  CREATE: `${SETTINGS_BASE}/saveWorkdayConfiguration`,
  GET:  `${SETTINGS_BASE}/getWorkdayConfiguration`
}