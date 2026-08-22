type BarDatum = { label: string; value: number };

// Single-hue sequential bars (validated: node scripts/validate_palette.js
// "#0d9488" --mode light - all checks pass). One series, so no legend is
// needed - the card title says what's plotted. Pure CSS hover/focus, no
// client JS needed for the interaction.
// Note: the app's primary color (see app/globals.css --color-primary) is
// #0f766e, taken directly from the Dreams ERP reference - but that exact
// value is too desaturated to pass the chart's chroma-floor check, so the
// chart uses the closest teal that still reads as data, not gray.
const BAR_COLOR = "#0d9488";

export function HorizontalBarChart({
  title,
  caption,
  data,
}: {
  title: string;
  caption?: string;
  data: BarDatum[];
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-medium text-zinc-700">{title}</h3>
      {caption && <p className="text-xs text-zinc-400">{caption}</p>}
      <div className="mt-3 flex flex-col gap-2">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 truncate text-sm text-zinc-500">
              {d.label}
            </span>
            <div className="h-[18px] min-w-0 flex-1">
              <div
                className="h-[18px] rounded-r-[4px] transition-[filter] hover:brightness-90 focus-visible:brightness-90 focus-visible:outline-none"
                style={{
                  width: `${(d.value / max) * 100}%`,
                  backgroundColor: BAR_COLOR,
                }}
                role="img"
                aria-label={`${d.label}: ${d.value}`}
                title={`${d.label}: ${d.value}`}
                tabIndex={0}
              />
            </div>
            <span className="w-8 shrink-0 text-right text-sm font-medium tabular-nums text-zinc-900">
              {d.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
