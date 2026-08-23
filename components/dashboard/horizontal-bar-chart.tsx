type BarDatum = { label: string; value: number };

// Single-hue bars in the brand accent (validated: node
// scripts/validate_palette.js "#ff4f00" --mode light - all six checks pass, so
// unlike the previous palette no substitute value is needed here). One series,
// so no legend - the card title says what's plotted, and every bar is directly
// labelled. Pure CSS hover/focus, no client JS for the interaction.
const BAR_COLOR = "#ff4f00";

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
    <div className="rounded-md border border-mute bg-canvas p-6">
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {caption && <p className="mt-0.5 text-xs text-body-mid">{caption}</p>}
      <div className="mt-4 flex flex-col gap-2.5">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-3">
            <span className="w-28 shrink-0 truncate text-sm text-body">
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
            <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-ink">
              {d.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
