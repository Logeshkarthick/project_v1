export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthUser {
  employeeId: string;
  employeeNumber?: string;
  username: string;
  email?: string;
  permissions: string[];
}
``;
