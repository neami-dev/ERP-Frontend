"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// True once the client has taken over from the server-rendered HTML.
// Use this to gate effects/renders that must not act on the server's
// placeholder state (e.g. our client-only auth) before it's been corrected
// to the real value - using useSyncExternalStore for this (instead of a
// useState+useEffect mount flag) keeps the correction on React's own
// hydration pass, in the same reconciliation as our auth store's own
// correction, instead of racing it from a separate effect.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
