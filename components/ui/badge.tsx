// DESIGN-zapier.md `badge-pill`: canvas-soft fill, ink text, `rounded.pill`.
// (Pills are correct here - the spec only rules them out for *buttons*.)
//
// The spec has no semantic palette on purpose ("Status / validation cues
// borrow from the ink + orange hierarchy"), but an ERP has to make DRAFT vs
// RECEIVED vs CANCELLED scannable in a list. So these tones separate by
// *surface weight* within the brand palette - soft cream, orange tint, solid
// ink - rather than by introducing new hues. Only `danger` adds a colour, and
// it is mixed warm to sit inside the palette's temperature.
const toneClasses = {
  neutral: "bg-canvas-soft text-body",
  primary: "bg-primary-soft text-primary-ink",
  ink: "bg-ink text-on-primary",
  danger: "bg-danger-soft text-danger",
  mute: "bg-mute/40 text-ink-mid",
};

export type BadgeTone = keyof typeof toneClasses;

export function Badge({
  children,
  tone = "neutral",
}: {
  children: string;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
