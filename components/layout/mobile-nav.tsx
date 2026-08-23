"use client";

import { useState } from "react";
import { List as Menu, X } from "@phosphor-icons/react";
import { NavLinks } from "./nav-links";
import { Wordmark } from "./wordmark";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-sm p-1.5 text-body hover:bg-canvas-soft hover:text-ink md:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col bg-canvas shadow-lg">
            <div className="flex h-16 items-center justify-between border-b border-mute px-5">
              <Wordmark />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-sm p-1 text-body-mid hover:bg-canvas-soft hover:text-ink"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
