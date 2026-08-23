import type { Icon } from "@phosphor-icons/react";

// DESIGN-zapier.md `card-content` chrome: canvas surface on the page's
// canvas-soft main area, 12px radius, 24px padding. The icon chip is the one
// place the orange accent appears outside a CTA, matching the spec's
// `rounded.full` circular icon container.
export function StatTile({
  label,
  value,
  icon: IconComponent,
}: {
  label: string;
  value: number;
  icon: Icon;
}) {
  return (
    <div className="rounded-md border border-mute bg-canvas p-6">
      <div className="mb-4 flex size-10 items-center justify-center rounded-full bg-primary-soft">
        <IconComponent className="h-5 w-5 text-primary-ink" />
      </div>
      <p className="text-sm text-body">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-[-0.6px] text-ink">
        {value.toLocaleString()}
      </p>
    </div>
  );
}
