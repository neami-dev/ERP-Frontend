import { RequireGuest } from "@/components/auth/require-guest";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 items-center justify-center bg-page px-4 py-12">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-xl font-semibold text-zinc-900">
          ERP
        </p>
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <RequireGuest>{children}</RequireGuest>
        </div>
      </div>
    </div>
  );
}
