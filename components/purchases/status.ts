import type { components } from "@/lib/api/types";

export type PurchaseOrderStatus = components["schemas"]["PurchaseOrder"]["status"];

export const STATUS_TONE: Record<
  PurchaseOrderStatus,
  "zinc" | "blue" | "green" | "red"
> = {
  DRAFT: "zinc",
  CONFIRMED: "blue",
  RECEIVED: "green",
  CANCELLED: "red",
};
