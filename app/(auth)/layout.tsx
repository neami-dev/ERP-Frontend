import { RequireGuest } from "@/components/auth/require-guest";
import { Wordmark } from "@/components/layout/wordmark";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // DESIGN-zapier.md `ex-auth-form-card`: canvas-soft card on the canvas page.
    <div className="flex flex-1 items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Wordmark />
        </div>
        <div className="rounded-md bg-canvas-soft p-6 sm:p-8">
          <RequireGuest>{children}</RequireGuest>
        </div>
      </div>
    </div>
  );
}
