import axios, { AxiosError } from "axios";
import {
  PROJECT_API_BASE_URL,
  PROJECT_ENDPOINTS,
} from "@/constants/APIConstants/projectModuleSetting/ProjectMoudleSettingConstants";

/** Types inside service as requested */
export type Project = {
  accountName: string | null;
  createdAt: string;
  id: string;
  projectCode: string | null;
  projectEndDate: string | null;
  projectName: string;
  projectStartDate: string | null;
  projectStatus: string | null;
  updatedAt: string;
};

export type ProjectApiResponse = Project[];

/** Axios client with baseURL */
const client = axios.create({
  baseURL: PROJECT_API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

/** Fetch projects using axios.get */
export async function fetchProjectsByEmployee(
  empNo: string
): Promise<ProjectApiResponse> {
  try {
    const res = await client.get<ProjectApiResponse>(
      PROJECT_ENDPOINTS.projectsByEmployee(empNo)
    );

    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    const ax = err as AxiosError;
    const status = ax.response?.status;
    const backendMsg =
      typeof ax.response?.data === "string"
        ? ax.response.data
        : (ax.response?.data as any)?.message ||
          (ax.response?.data as any)?.error ||
          "";

    throw new Error(
      `Failed to fetch projects ${status ? `(${status})` : ""}: ${
        backendMsg || ax.message
      }`
    );
  }
}
