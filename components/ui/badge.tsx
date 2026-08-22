const toneClasses = {
  green: "bg-green-50 text-green-700",
  zinc: "bg-zinc-100 text-zinc-500",
  red: "bg-red-50 text-red-700",
  blue: "bg-blue-50 text-blue-700",
  amber: "bg-amber-50 text-amber-700",
};

export function Badge({
  children,
  tone = "zinc",
}: {
  children: string;
  tone?: keyof typeof toneClasses;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}
