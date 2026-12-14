import axios, { AxiosError, AxiosInstance } from "axios";

export type ApiError = {
  status: number;
  error: string;
  message: string;
  code?: string;
  path?: string;
  timestamp?: string;
  raw?: any;
};

function pickFirstNonEmpty(...vals: any[]) {
  for (const v of vals) if (typeof v === "string" && v.trim()) return v.trim();
  return "";
}

export function toApiError(e: any, fallback = "Unexpected error"): ApiError {
  const ax = e as AxiosError;
  const status = Number(ax?.response?.status ?? 0);
  const data = ax?.response?.data;

  const message = pickFirstNonEmpty(
    (data as any)?.message,
    typeof data === "string" ? data : "",
    ax?.response?.statusText,
    fallback
  );

  const errorTitle = pickFirstNonEmpty(
    (data as any)?.error,
    status === 400
      ? "Bad Request"
      : status === 401
      ? "Unauthorized"
      : status === 403
      ? "Forbidden"
      : status === 404
      ? "Not Found"
      : status === 409
      ? "Conflict"
      : status >= 500
      ? "Internal Server Error"
      : "Error"
  );

  return {
    status,
    error: errorTitle,
    message,
    code: (data as any)?.code,
    path: (data as any)?.path,
    timestamp: (data as any)?.timestamp,
    raw: data,
  };
}

// (Optional instance — you can ignore if you stick to default axios)
export const http: AxiosInstance = axios.create({
  withCredentials: true,
  headers: { Accept: "application/json" },
});

//  Register on DEFAULT axios so all axios calls use it
axios.interceptors.response.use(
  (res) => res,
  (err) => Promise.reject(toApiError(err))
);

export function formatErrorForToast(err: ApiError, fallback = "Failed") {
  //   const head = err.status ? `${err.error} (${err.status})` : err.error;
  //   return `${head}: ${err.message || fallback}`;

  return `${err.message || fallback}`;
}
