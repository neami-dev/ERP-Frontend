import type { components } from "@/lib/api/types";
import type { BadgeTone } from "@/components/ui/badge";

export type PurchaseOrderStatus = components["schemas"]["PurchaseOrder"]["status"];

// Tones separate by surface weight inside the brand palette (see badge.tsx):
// cream = not started, orange = in progress, solid ink = done, warm red = void.
export const STATUS_TONE: Record<PurchaseOrderStatus, BadgeTone> = {
  DRAFT: "neutral",
  CONFIRMED: "primary",
  RECEIVED: "ink",
  CANCELLED: "danger",
};
