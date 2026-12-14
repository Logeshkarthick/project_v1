import axios from "axios";
// import {
//   ConfigCreateRequestDTO,
//   dateTimeFormatDTO,
//   TimeFormatDTO,
// } from "@/views/types/config";
// import { DateFormatDTO } from "@/views/types/config";
// import { RawConfig } from "@/utils/general_config/settingtime";
import api from "@/shared/lib/axios";
import { RawConfig } from "@/shared/utils/general_config/settingtime";
import {
  ConfigCreateRequestDTO,
  DateFormatDTO,
  TimeFormatDTO,
} from "../types/generalConfigTypes";

const API_BASE = "http://localhost:8080"; // adjust if different

export const configService = {
  createAll(payload: ConfigCreateRequestDTO) {
    console.log("Call create");
    axios
      .post(`${API_BASE}/worklogz360/configs/create-all`, payload)
      .then((response) => {
        return response.data;
      });
  },

  updateAll(payload: ConfigCreateRequestDTO) {
    console.log("Call update");
    api.put(`${API_BASE}/worklogz360/configs`, payload).then((response) => {
      return response.data;
    });
  },

  async getConfig(): Promise<ConfigCreateRequestDTO> {
    const response = await api.get(`${API_BASE}/worklogz360/config`, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data;
  },

  async getDateFormats(): Promise<DateFormatDTO[]> {
    const url = `${API_BASE}/worklogz360/config/date-formats`; // <-- CHANGE if your backend path differs
    const response = await api.get(url, {
      headers: { "Content-Type": "application/json" },
    });

    // Defensive read: backend could send array directly or wrap in { data: [] }
    const raw = Array.isArray(response.data)
      ? response.data
      : Array.isArray(response.data?.data)
      ? response.data.data
      : [];

    // Normalize keys/casing just in case
    const formats: DateFormatDTO[] = raw.map((it: any) => ({
      id: String(it.dateFormatId ?? it.id ?? ""),
      dateFormatType: String(it.dateFormatType ?? it.type ?? ""),
      dateFormat: String(it.dateFormat ?? it.format ?? ""),
      description: String(it.description ?? ""),
    }));

    return formats;
  },

  async getTimeFormats(): Promise<TimeFormatDTO[]> {
    const url = `${API_BASE}/worklogz360/config/time-formats`; // <-- CHANGE if your backend path differs
    const response = await api.get(url, {
      headers: { "Content-Type": "application/json" },
    });
    console.log("response from service", response.data);
    const raw = Array.isArray(response.data)
      ? response.data
      : Array.isArray(response.data?.data)
      ? response.data.data
      : [];

    // Normalize keys/casing just in case
    const formats: TimeFormatDTO[] = raw.map((it: any) => ({
      id: String(it.id ?? it.id ?? ""),
      timeFormat: String(it.timeFormat ?? it.timeFormat ?? ""),
      description: String(it.description ?? ""),
    }));

    return formats;
  },

  // Get current resolved date-time config (DTO from your new endpoint)
  async getDateTime(): Promise<RawConfig> {
    try {
      // Align with backend controller: /api/v1/settings/date-time-format
      const { data } = await api.get(
        `http://localhost:8080/worklogz360/config/date-time-format`
      );
      console.log("Data from ", data);
      return data as RawConfig;
    } catch (error) {
      console.error("getDateTime failed:", error);
      throw error;
    }
  },
};
