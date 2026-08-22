import type { Icon } from "@phosphor-icons/react";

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
    <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex size-9 items-center justify-center rounded-md bg-primary">
        <IconComponent className="h-5 w-5 text-white" />
      </div>
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-zinc-900">
        {value.toLocaleString()}
      </p>
    </div>
  );
}
