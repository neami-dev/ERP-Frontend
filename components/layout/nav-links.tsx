"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "./nav-items";

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-0.5 px-3 py-4">
      {navItems.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          // DESIGN-zapier.md `ex-app-shell-row` states the active row uses the
          // brand primary as an *indicator* on a canvas row - so the active
          // state is an orange rail plus orange label, not a filled orange
          // block. That also keeps the saturated orange reserved for CTAs.
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={`relative flex items-center gap-2.5 rounded-sm py-2.5 pl-4 pr-3 text-sm transition-colors ${
              active
                ? "bg-canvas-soft font-semibold text-ink before:absolute before:inset-y-1.5 before:left-0 before:w-0.75 before:rounded-full before:bg-primary"
                : "font-medium text-body hover:bg-canvas-soft hover:text-ink"
            }`}
          >
            <Icon
              className={`h-4.5 w-4.5 ${active ? "text-primary" : ""}`}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
