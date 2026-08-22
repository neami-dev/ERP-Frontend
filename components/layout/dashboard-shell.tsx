"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  // The server always renders `user = null` (no server session), so the
  // client's first hydration pass matches that before correcting itself.
  // Without this gate, that one-render placeholder would look like "logged
  // out" and redirect to /login before the real value ever gets a chance.
  const hydrated = useHydrated();

  useEffect(() => {
    if (hydrated && !user) {
      router.replace("/login");
    }
  }, [hydrated, user, router]);

  if (!hydrated || !user) {
    return null;
  }

  return (
    <div className="flex flex-1">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="min-w-0 flex-1 bg-page p-6">{children}</main>
      </div>
    </div>
  );
}
