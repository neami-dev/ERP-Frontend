"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { useHydrated } from "@/lib/hooks/use-hydrated";

// Wraps /login and /signup: sends an already-logged-in user to the dashboard.
export function RequireGuest({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  // See DashboardShell for why this gate exists: the server always renders
  // `user = null`, so wait for the real client value before deciding.
  const hydrated = useHydrated();

  useEffect(() => {
    if (hydrated && user) {
      router.replace("/");
    }
  }, [hydrated, user, router]);

  if (!hydrated) {
    return null;
  }

  if (user) {
    return null;
  }

  return <>{children}</>;
}
