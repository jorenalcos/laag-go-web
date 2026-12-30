export type UserRole = "ADMIN" | "MANAGER" | "OPERATOR" | "TRAVELER";
export type DataScope = "ALL" | "ASSIGNED";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  createdAt: string;
  updatedAt: string;
  role: {
    code: UserRole;
    name: string;
    dataScope: DataScope;
  } | null;
  permissions: string[];
  organization: { id: string; name: string } | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  acceptedTerms: true;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data: {
    user: AuthUser;
    accessToken?: string;
    token?: string;
  };
}

export interface MeResponse {
  success: boolean;
  data: {
    user: AuthUser;
  };
}

export interface RegisterResponse {
  success: boolean;
  message?: string;
  data: {
    user: AuthUser;
  };
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}
