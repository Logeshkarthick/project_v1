import { API_BASE_URL } from "@/constants/APIConstants/auth/apiConstants";
import { DEV_AUTH_API_BASE_URL } from "@/constants/APIConstants/auth/apiConstants";
import { showToast } from "@/shared/Toast/toast";

// ================== REFRESH STATE ==================
let isRefreshing = false;
let refreshSubscribers: (() => void)[] = [];

const notifySubscribers = () => {
  refreshSubscribers.forEach((callback) => callback());
  refreshSubscribers = [];
};

const addSubscriber = (callback: () => void) => {
  refreshSubscribers.push(callback);
};

// ================== AUTH (IAM) CLIENT ==================
export const fetchIAM = async (
  url: string,
  options: RequestInit = {},
): Promise<Response> => {
  return fetch(`${DEV_AUTH_API_BASE_URL}${url}`, {
    ...options,
    credentials: "include",
    headers: {
      "X-Client-Type": "web",
      ...(options.headers || {}),
    },
  });
};

// ================== REFRESH TOKEN ==================
const refreshToken = async (): Promise<void> => {
  const response = await fetchIAM("/auth/worklog/token", {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Refresh token failed");
  }
};

// ================== MAIN API CLIENT ==================
export const fetchWithAuth = async (
  url: string,
  options: RequestInit = {},
): Promise<Response> => {
  const requestOptions: RequestInit = {
    ...options,
    credentials: "include",
  };

  let response = await fetch(`${API_BASE_URL}${url}`, requestOptions);

  if (response.status !== 401) {
    return response;
  }

  // ---------- 401 HANDLING ----------
  if (!isRefreshing) {
    isRefreshing = true;

    try {
      console.log("Calling AUTH refresh server (8091)");
      await refreshToken();
      console.log("Refresh successful");

      isRefreshing = false;
      notifySubscribers();
    } catch (error) {
      isRefreshing = false;
      refreshSubscribers = [];

      alert("Session Expired. Please login again.");
      window.location.href = "/";

      throw error;
    }
  }

  // ---------- WAIT FOR REFRESH ----------
  return new Promise((resolve, reject) => {
    addSubscriber(async () => {
      try {
        const retryResponse = await fetch(
          `${API_BASE_URL}${url}`,
          requestOptions,
        );
        resolve(retryResponse);
      } catch (err) {
        reject(err);
      }
    });
  });
};
