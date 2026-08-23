import { CircleNotch as Loader2 } from "@phosphor-icons/react";

export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Loader2 className="h-6 w-6 animate-spin text-mute" />
      <p className="text-sm text-body-mid">Loading...</p>
    </div>
  );
}
