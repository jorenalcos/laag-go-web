import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";

import MarketplaceAuthLayout from "../features/auth/components/MarketplaceAuthLayout";
import { useAuthStore } from "../features/auth/store/auth.store";
import { getAuthDestination } from "../features/auth/utils/authRedirect";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password.").max(128),
});

function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const clearError = useAuthStore((state) => state.clearError);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const error = useAuthStore((state) => state.error);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  if (!isInitialized) {
    return (
      <MarketplaceAuthLayout>
        <p role="status" className="mt-8 text-center text-sm text-slate-500">
          Checking your session…
        </p>
      </MarketplaceAuthLayout>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getAuthDestination(user)} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }

    setValidationError("");
    try {
      const signedInUser = await login(parsed.data);
      navigate(getAuthDestination(signedInUser), { replace: true });
    } catch {
      // The authentication store exposes the API error.
    }
  }

  return (
    <MarketplaceAuthLayout>
      <div className="mt-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Sign in to continue exploring with LaagGo.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
        {(validationError || error) && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {validationError || error}
          </p>
        )}
        <div>
          <label htmlFor="marketplace-email" className="mb-2 block text-sm font-medium text-slate-700">
            Email address
          </label>
          <div className="relative">
            <Mail size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="marketplace-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError();
                setValidationError("");
              }}
              className="h-12 w-full rounded-lg border border-slate-200 pl-11 pr-4 text-sm outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
            />
          </div>
        </div>
        <div>
          <label htmlFor="marketplace-password" className="mb-2 block text-sm font-medium text-slate-700">
            Password
          </label>
          <div className="relative">
            <LockKeyhole size={18} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="marketplace-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              maxLength={128}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError();
                setValidationError("");
              }}
              className="h-12 w-full rounded-lg border border-slate-200 pl-11 pr-12 text-sm outline-none focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="h-12 w-full rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to LaagGo?{" "}
        <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-900">
          Get started
        </Link>
      </p>
    </MarketplaceAuthLayout>
  );
}

export default LoginPage;
