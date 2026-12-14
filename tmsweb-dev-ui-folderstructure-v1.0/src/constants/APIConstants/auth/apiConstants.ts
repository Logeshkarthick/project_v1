export const API_ENDPOINTS_CONSTANTS = {
  USERS: { USERS_BASE_URL: "/api/users" },
  DATAGRID: { DATAGRID_BASE_URL: "/api/datagrid" },
};
// Local development URL
export const API_BASE_URL = "http://localhost:8080/worklogz360";

// Staging API URL
// export const STAGING_API_BASE_URL = "https://iamz360stg.relevantz.com/api"
export const DEV_AUTH_API_BASE_URL = "http://localhost:8091";
// Auth endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: "/auth/worklog/login",
  SSO_LOGIN: "/auth/worklog/sso/login",
  REFRESH_TOKEN: "/auth/worklog/token",
  LOGOUT: "/auth/logout",
  WORKLOG_LOGOUT: "/auth/worklog/logout",
  AUTH_ME: "/auth/me",
};
