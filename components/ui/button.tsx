import { type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

// DESIGN-zapier.md: `button-primary` (orange), `button-tertiary` (outline,
// 1px ink border) and `button-text` map onto the variants this app already
// used. All share `rounded.md` 12px - the spec calls that radius the brand's
// signature and explicitly rules out pills.
const variantClasses: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-canvas text-ink border border-ink hover:bg-canvas-soft",
  danger: "bg-danger text-on-primary hover:bg-danger-hover",
  ghost: "text-body hover:bg-canvas-soft hover:text-ink",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      // Label is the spec's `button-sm` (14.4px / 700 / 0.144px tracking).
      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-4 py-2 text-[14.4px] font-bold tracking-[0.144px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}
