import axios, {
    AxiosError,
    AxiosRequestConfig,
    InternalAxiosRequestConfig,
} from "axios";
import { showToast } from "@/";

const authApi = axios.create({
    baseURL: "http://localhost:8091", // use .env.local for URL

    withCredentials: true,

    headers: {
        "X-Client-Type": "web",
    },
});

const api = axios.create({
    baseURL: "http://localhost:8080", // use .env.local for URL

    withCredentials: true,
});

// Refresh handling state

let isRefreshing = false;

let refreshSubscribers: ((value?: unknown) => void)[] = [];

// Notify all waiting requests

const onRefreshed = () => {
    refreshSubscribers.forEach((callback) => callback());

    refreshSubscribers = [];
};

const addRefreshSubscriber = (callback: () => void) => {
    refreshSubscribers.push(callback);
};

// Request interceptor
api.interceptors.response.use(
    (response) => response,

    async (error: AxiosError) => {
        const originalRequest = error.config as AxiosRequestConfig & {
            _retry?: boolean;
        };

        if (!originalRequest) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve) => {
                    addRefreshSubscriber(() => {
                        resolve(api(originalRequest));
                    });
                });
            }

            originalRequest._retry = true;

            isRefreshing = true;

            try {
                console.log("Calling AUTH refresh server (8091)");

                await authApi.post("/auth/worklog/token");

                console.log("Refresh successful");

                isRefreshing = false;

                onRefreshed();

                return api(originalRequest);
            } catch (refreshError) {
                isRefreshing = false;

        refreshSubscribers = [];
        sessionStorage.clear();
        localStorage.clear();

        showToast("warning", "Session Expired. Please login again.");

                window.location.href = "/";

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
