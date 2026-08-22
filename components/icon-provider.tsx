"use client";

import type { ReactNode } from "react";
import { IconContext } from "@phosphor-icons/react";

// Dreams ERP (the design reference, see PLAN.md) uses Phosphor's "duotone"
// icon weight everywhere. Setting it once here means every icon in the app
// (imported with the same names via aliases, see each *-manager.tsx) gets it
// automatically - no need to pass weight="duotone" at every call site.
export function IconProvider({ children }: { children: ReactNode }) {
  return (
    <IconContext.Provider value={{ weight: "duotone" }}>
      {children}
    </IconContext.Provider>
  );
}
