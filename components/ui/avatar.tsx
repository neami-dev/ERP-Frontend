// DESIGN-zapier.md forbids a second chromatic accent, so these initials chips
// vary by *surface* (cream / orange tint / solid ink) instead of by hue. Same
// deterministic per-name pick as before, just drawn from the brand palette.
const SURFACES = [
  "bg-canvas-soft text-ink",
  "bg-primary-soft text-primary-ink",
  "bg-ink text-on-primary",
];

function surfaceFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % SURFACES.length;
  }
  return SURFACES[hash];
}

export function Avatar({ name }: { name: string }) {
  const letter = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-sm font-semibold ${surfaceFor(name)}`}
    >
      {letter}
    </span>
  );
}
