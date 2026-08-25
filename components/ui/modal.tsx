"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // Overlay is the brand ink at low alpha, not neutral black - the spec's
  // whole point is that even the darks carry warmth.
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
      onClick={onClose}
    >
      {/* DESIGN-zapier.md `ex-modal-card`: canvas surface, 12px, 24px padding.
          Capped to the viewport with its own scroll - the company profile
          form is long enough to exceed a small screen's height otherwise. */}
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-md bg-canvas p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-[-0.5px] text-ink">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1 text-body-mid hover:bg-canvas-soft hover:text-ink"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
