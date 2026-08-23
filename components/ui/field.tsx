import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  SelectHTMLAttributes,
  ReactNode,
} from "react";

// DESIGN-zapier.md `text-input`: canvas fill, 1px solid ink border,
// `rounded.sm` 6px. Text stays at 16px (the spec's `body-sm`) rather than the
// 14px used elsewhere - it is the smallest size iOS will not zoom into on
// focus, so it is both on-spec and better on a phone.
const inputClasses =
  "w-full rounded-sm border border-ink bg-canvas px-4 py-3 text-base text-ink placeholder:text-body-mid focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-canvas-soft disabled:text-body-mid";

export function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
        {required && <span className="text-primary"> *</span>}
      </label>
      {children}
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`${inputClasses} ${props.className ?? ""}`}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`${inputClasses} ${props.className ?? ""}`}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`${inputClasses} ${props.className ?? ""}`}
    />
  );
}
