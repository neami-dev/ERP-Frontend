import type { Icon as IconType } from "@phosphor-icons/react";

// DESIGN-zapier.md `ex-empty-state-card`: canvas-soft frame, 12px, 48px padding.
export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: IconType;
  title: string;
  description: string;
}) {
  return (
    <div className="m-4 flex flex-col items-center justify-center gap-2 rounded-md bg-canvas-soft px-6 py-12 text-center">
      <Icon className="h-8 w-8 text-mute" />
      <p className="text-base font-semibold text-ink">{title}</p>
      <p className="max-w-xs text-sm text-body">{description}</p>
    </div>
  );
}
