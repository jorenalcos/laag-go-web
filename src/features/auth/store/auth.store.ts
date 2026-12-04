import { create } from "zustand";
import { authApi } from "../api/auth.api";
import type {
  AuthUser,
  LoginCredentials,
} from "../types/auth.types";

const TOKEN_KEY = "laaggo.accessToken";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;

  login: (
    credentials: LoginCredentials,
    rememberMe?: boolean,
  ) => Promise<AuthUser>;

  initialize: () => Promise<void>;
  logout: () => void;
  clearError: () => void;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
}

function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isInitialized: false,

  login: async (credentials, rememberMe = false) => {
    set({ isLoading: true, error: null });

    try {
      const session = await authApi.login(credentials);

      clearStoredToken();

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem(TOKEN_KEY, session.token);

      set({
        user: session.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return session.user;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Login failed.";

      set({
        isLoading: false,
        error: message,
      });

      throw error;
    }
  },

  initialize: async () => {
    // Avoid duplicate initialization requests.
    if (get().isLoading || get().isInitialized) {
      return;
    }

    const token =
      localStorage.getItem(TOKEN_KEY) ??
      sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
      });
      return;
    }

    set({ isLoading: true });

    try {
      const user = await authApi.me();

      if (user.status !== "ACTIVE") {
        throw new Error("Your account is not active.");
      }

      set({
        user,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      clearStoredToken();

      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error:
          error instanceof Error
            ? error.message
            : "Session initialization failed.",
      });
    }
  },

  logout: () => {
    clearStoredToken();

    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),

  hasPermission: (permission) =>
    get().user?.permissions.includes(permission) ?? false,

  hasAnyPermission: (permissions) =>
    permissions.some((permission) =>
      get().user?.permissions.includes(permission),
    ),
}));