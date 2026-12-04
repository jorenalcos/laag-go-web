import { useEffect, type ReactNode } from "react";
import { useAuthStore } from "../store/auth.store";

export default function AuthInitializer({
  children,
}: {
  children: ReactNode;
}) {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return children;
}