// Small brand lockup: solid orange tile + ink wordmark. Uses the spec's
// `rounded.sm` and its one accent colour, so the shell reads as branded
// without inventing a logo.
export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span className="flex size-7 items-center justify-center rounded-sm bg-primary text-sm font-bold text-on-primary">
        E
      </span>
      <span className="text-lg font-semibold tracking-[-0.5px] text-ink">
        ERP
      </span>
    </span>
  );
}
