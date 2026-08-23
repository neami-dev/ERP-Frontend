"use client";

import { SignOut as LogOut } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth/auth-context";
import { MobileNav } from "./mobile-nav";

// DESIGN-zapier.md `nav-bar`: canvas background, ink text.
export function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-mute bg-canvas px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <MobileNav />
        <span className="truncate text-sm font-semibold text-ink">
          {user?.companyName ?? ""}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden text-sm text-body sm:inline">
          {user?.firstName} {user?.lastName}
        </span>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-sm font-medium text-body transition-colors hover:bg-canvas-soft hover:text-ink"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </header>
  );
}
