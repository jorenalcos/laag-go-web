import axios from "axios";
import api from "../../../lib/axios";
import type {
  AuthResponse,
  AuthUser,
  LoginCredentials,
  MeResponse,
  RegisterCredentials,
  RegisterResponse,
} from "../types/auth.types";

function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseMessage = error.response?.data?.message;

    if (typeof responseMessage === "string") {
      return responseMessage;
    }

    if (error.response?.status === 401) {
      return "Invalid email or password.";
    }

    if (!error.response) {
      if (error.code === "ERR_NETWORK") {
        return "Unable to reach the server. Check the API connection or CORS configuration.";
      }

      if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        return "The request timed out. Please try again.";
      }

      return "Unable to connect to the server. Please try again.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export const authApi = {
  async register(credentials: RegisterCredentials): Promise<AuthUser> {
    try {
      const { data } = await api.post<RegisterResponse>(
        "/auth/register",
        credentials,
      );

      if (!data.success || !data.data?.user) {
        throw new Error(data.message || "Unable to create your account.");
      }

      return data.data.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), {
        cause: error,
      });
    }
  },

  async login(credentials: LoginCredentials) {
    try {
      const { data } = await api.post<AuthResponse>(
        "/auth/login",
        credentials,
      );

      if (!data.success || !data.data?.user) {
        throw new Error(data.message || "Unable to sign in.");
      }

      const token = data.data.accessToken ?? data.data.token;

      if (!token) {
        throw new Error("Authentication token is missing from the response.");
      }

      return {
        user: data.data.user,
        token,
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error), {
        cause: error,
      });
    }
  },

  async me(): Promise<AuthUser> {
    try {
      const { data } = await api.get<MeResponse>("/auth/me");

      if (!data.success || !data.data?.user) {
        throw new Error("Unable to retrieve authenticated user.");
      }

      return data.data.user;
    } catch (error) {
      throw new Error(getApiErrorMessage(error), {
        cause: error,
      });
    }
  },
};
