import {
  DEV_AUTH_API_BASE_URL,
  AUTH_ENDPOINTS,
} from "@/constants/APIConstants/auth/apiConstants";
import { EMPLOYEE_API } from "@/constants/APIConstants/employee/employeeConstants";
import { fetchIAM, fetchWithAuth } from "@/shared/lib/fetchClient";
import { LoginRequest, AuthUser } from "@/types/auth.types";

const decodeToken = (token: string): any => {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

export const authService = {
  async fetchAuthMe(): Promise<{ username: string; email: string }> {
    try {
      const response = await fetchIAM(`${AUTH_ENDPOINTS.AUTH_ME}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "X-Client-Type": "web",
        },
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`AUTH_ME failed with status ${response.status}`);
      }

      const data = await response.json();

      console.log(
        "username:",
        data?.username || "",
        "email:",
        data?.email || "",
      );

      return {
        username: data?.username || "",
        email: data?.email || "",
      };
    } catch (error: any) {
      console.error("AUTH_ME Error:", error.message || error);
      throw new Error("Unable to fetch user profile");
    }
  },
  /* ---------- LOGIN ---------- */
  async login(credentials: LoginRequest): Promise<AuthUser> {
    try {
      const response = await fetchIAM(`${AUTH_ENDPOINTS.LOGIN}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-Type": "web",
        },
        body: JSON.stringify(credentials),
      });
      console.log(response);
      if (!response.ok) {
        let data: any = null;
        try {
          data = await response.json();
        } catch {}

        if (data?.errorCode === "ACCOUNT_LOCKED") {
          throw new Error(
            "Account temporarily locked due to multiple failed attempts",
          );
        }

        if (data?.errorCode === "PASSWORD_EXPIRED") {
          throw new Error("Password expired. Reset required");
        }

        if (response.status === 401) {
          throw new Error("Invalid username or password");
        }

        if (response.status === 500) {
          throw new Error("Server error. Please try again later.");
        }

        if (response.status === 502) {
          throw new Error("Authentication server is temporarily unavailable.");
        }

        throw new Error(data?.message || "Login failed");
      }

      const data = await response.json();
      const accessToken = data?.accessToken;

      if (!accessToken) {
        throw new Error("Login failed: access token missing");
      }

      const decoded = decodeToken(accessToken);
      if (!decoded) {
        throw new Error("Invalid access token");
      }

      const { username, email } = await this.fetchAuthMe();

      let employeeId = decoded.employeeId || "";
      let employeeNumber = decoded.employeeNumber || "";
      if (!employeeId && email) {
        const empData = await this.fetchEmployeeIdByEmail(email);
        employeeId = empData.employeeId;
        employeeNumber = empData.employeeNumber || "";
        console.log(empData);
      }

      return {
        employeeId,
        employeeNumber,
        username,
        email,
        permissions: decoded.permissions || [],
      };
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error(
          "Unable to reach authentication server. Please check backend/CORS.",
        );
      }
      throw error;
    }
  },

  /* ---------- SSO LOGIN ---------- */
  loginWithSSO(): void {
    window.location.href = `${DEV_AUTH_API_BASE_URL}${AUTH_ENDPOINTS.SSO_LOGIN}`;
  },
  async fetchEmployeeIdByEmail(
    email: string,
  ): Promise<{ employeeId: string; employeeNumber?: string }> {
    try {
      const response = await fetchWithAuth(
        EMPLOYEE_API.GET_EMPLOYEE_ID_BY_EMAIL_ID(email),
        { method: "GET" },
      );
      const contentType = response.headers.get("content-type") || "";
      const rawText = await response.text();

      if (!response.ok || !rawText) {
        return { employeeId: "", employeeNumber: "" };
      }

      if (!contentType.includes("application/json")) {
        console.warn("Employee API returned non-JSON");
        return { employeeId: "", employeeNumber: "" };
      }

      const parsed = JSON.parse(rawText);

      // NORMALIZE ALL COMMON BACKEND SHAPES
      const emp =
        parsed?.employee ||
        parsed?.data ||
        parsed?.response ||
        (Array.isArray(parsed) ? parsed[0] : parsed);
      return {
        employeeId: emp?.employeeId || "",
        employeeNumber: emp?.employeeNumber || "",
      };
    } catch (error: any) {
      console.error("Fetch Employee ID Error:", error.message);
      return { employeeId: "", employeeNumber: "" };
    }
  },

  /* ---------- LOGOUT ---------- */
  async logout(): Promise<void> {
    try {
      const response = await fetchIAM(`${AUTH_ENDPOINTS.WORKLOG_LOGOUT}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Client-Type": "web",
        },
      });

      if (!response.ok) {
        let data: any = null;
        try {
          data = await response.json();
        } catch {}

        throw new Error(data?.message || "Logout failed");
      }
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Logout failed: Network/CORS issue");
      }
      throw error;
    }
  },
};
