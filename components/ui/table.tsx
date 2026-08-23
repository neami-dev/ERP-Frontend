import type { ReactNode, ThHTMLAttributes, TdHTMLAttributes } from "react";

// DESIGN-zapier.md `ex-data-table-cell`: canvas-soft header, `mute` row
// borders, `body-sm` cells. The card sits on the page's canvas-soft main area
// as a canvas surface - the spec's "Level 2" elevation, where the surface
// contrast itself carries the elevation instead of a shadow.
export function TableCard({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-md border border-mute bg-canvas">
      {children}
    </div>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">{children}</table>
    </div>
  );
}

export function TableHead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-mute bg-canvas-soft">
      <tr>{children}</tr>
    </thead>
  );
}

export function Th({
  className = "",
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      // The spec's `eyebrow-uppercase` (500 weight, +1px tracking), scaled to
      // 12px so a 7-column table still fits without wrapping.
      className={`px-4 py-3 text-xs font-medium uppercase tracking-[1px] text-ink ${className}`}
      {...props}
    />
  );
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-mute/60">{children}</tbody>;
}

export function Tr({ children }: { children: ReactNode }) {
  return <tr className="hover:bg-canvas-soft">{children}</tr>;
}

export function Td({
  className = "",
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={`px-4 py-3 text-sm text-body ${className}`} {...props} />
  );
}
