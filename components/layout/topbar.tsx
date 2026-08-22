"use client";

import { SignOut as LogOut } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth/auth-context";
import { MobileNav } from "./mobile-nav";

export function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-4">
      <div className="flex items-center gap-2">
        <MobileNav />
        <span className="text-sm font-medium text-zinc-900">
          {user?.companyName ?? ""}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-zinc-600">
          {user?.firstName} {user?.lastName}
        </span>
        <button
          onClick={logout}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </header>
  );
}
