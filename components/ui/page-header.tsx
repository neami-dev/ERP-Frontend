import type { ReactNode } from "react";

export function PageHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    // Stacks below `sm` so a long title plus its action button never push the
    // page sideways on a phone.
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* DESIGN-zapier.md `display-sub-sm`: 24px / 600 / -0.6px tracking. */}
      <h1 className="text-2xl font-semibold tracking-[-0.6px] text-ink">
        {title}
      </h1>
      {action && <div className="flex shrink-0 gap-2">{action}</div>}
    </div>
  );
}
