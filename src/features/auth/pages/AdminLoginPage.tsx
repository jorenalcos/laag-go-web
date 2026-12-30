import { Navigate, useNavigate } from "react-router-dom";
import AuthPageLayout from "../components/AuthPageLayout";
import AdminLoginForm, {
  type AdminLoginFormValues,
} from "../components/AdminLoginForm";
import { useAuthStore } from "../store/auth.store";
import { getAuthDestination } from "../utils/authRedirect";

export default function AdminLoginPage() {
  const navigate = useNavigate();

  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  if (isInitialized && isAuthenticated && user) {
    return <Navigate to={getAuthDestination(user)} replace />;
  }

  async function handleSubmit(values: AdminLoginFormValues) {
    try {
      const user = await login(
        {
          email: values.email,
          password: values.password,
        },
        values.rememberMe,
      );

      if (user.status !== "ACTIVE") {
        return;
      }

      navigate(getAuthDestination(user), { replace: true });
    } catch {
      // Error is displayed through the Zustand store.
    }
  }

  return (
    <AuthPageLayout>
      <AdminLoginForm
        onSubmit={handleSubmit}
        isLoading={isLoading}
        error={error}
      />
    </AuthPageLayout>
  );
}