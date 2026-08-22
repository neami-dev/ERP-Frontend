import type { Icon as IconType } from "@phosphor-icons/react";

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
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Icon className="h-8 w-8 text-zinc-300" />
      <p className="text-sm font-medium text-zinc-700">{title}</p>
      <p className="max-w-xs text-sm text-zinc-400">{description}</p>
    </div>
  );
}
