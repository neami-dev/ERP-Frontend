"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import {
  Package,
  ShoppingCart,
  Truck,
  WarningCircle,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { paginationQuery } from "@/lib/api/pagination";
import type { components } from "@/lib/api/types";
import { StatTile } from "@/components/ui/stat-tile";
import { HorizontalBarChart } from "./horizontal-bar-chart";

type PurchaseOrder = components["schemas"]["PurchaseOrder"];
type StockMovement = components["schemas"]["StockMovement"];

const SAMPLE_LIMIT = 100;
const LOW_STOCK_THRESHOLD = 10;

const PO_STATUSES: PurchaseOrder["status"][] = [
  "DRAFT",
  "CONFIRMED",
  "RECEIVED",
  "CANCELLED",
];

const MOVEMENT_TYPES: StockMovement["type"][] = [
  "IN",
  "OUT",
  "RESERVE",
  "RELEASE",
  "ADJUSTMENT",
];

type Stats = {
  totalProducts: number;
  totalSuppliers: number;
  openOrders: number;
  lowStockCount: number;
  ordersByStatus: { label: string; value: number }[];
  movementsByType: { label: string; value: number }[];
};

export function DashboardManager() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [, startLoad] = useTransition();

  const load = useCallback(() => {
    startLoad(async () => {
      const [products, suppliers, orders, inventories, movements] =
        await Promise.all([
          api.GET("/products", { params: { query: paginationQuery(1, 1) } }),
          api.GET("/suppliers", { params: { query: paginationQuery(1, 1) } }),
          api.GET("/purchases", {
            params: { query: paginationQuery(1, SAMPLE_LIMIT) },
          }),
          api.GET("/inventories", {
            params: { query: paginationQuery(1, SAMPLE_LIMIT) },
          }),
          api.GET("/stock-movements", {
            params: { query: paginationQuery(1, SAMPLE_LIMIT) },
          }),
        ]);

      const orderList = orders.data?.data ?? [];
      const inventoryList = inventories.data?.data ?? [];
      const movementList = movements.data?.data ?? [];

      setStats({
        totalProducts: products.data?.meta.total ?? 0,
        totalSuppliers: suppliers.data?.meta.total ?? 0,
        openOrders: orderList.filter(
          (o) => o.status === "DRAFT" || o.status === "CONFIRMED",
        ).length,
        lowStockCount: inventoryList.filter(
          (i) => i.quantityOnHand - i.quantityReserved <= LOW_STOCK_THRESHOLD,
        ).length,
        ordersByStatus: PO_STATUSES.map((status) => ({
          label: status,
          value: orderList.filter((o) => o.status === status).length,
        })),
        movementsByType: MOVEMENT_TYPES.map((type) => ({
          label: type,
          value: movementList.filter((m) => m.type === type).length,
        })),
      });
    });
  }, [startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-[-0.6px] text-ink">
        Dashboard
      </h1>

      {!stats ? null : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatTile
              label="Total products"
              value={stats.totalProducts}
              icon={Package}
            />
            <StatTile
              label="Total suppliers"
              value={stats.totalSuppliers}
              icon={Truck}
            />
            <StatTile
              label="Open purchase orders"
              value={stats.openOrders}
              icon={ShoppingCart}
            />
            <StatTile
              label={`Low stock (≤${LOW_STOCK_THRESHOLD})`}
              value={stats.lowStockCount}
              icon={WarningCircle}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <HorizontalBarChart
              title="Purchase orders by status"
              caption={`Based on the most recent ${SAMPLE_LIMIT} orders`}
              data={stats.ordersByStatus}
            />
            <HorizontalBarChart
              title="Stock movements by type"
              caption={`Based on the most recent ${SAMPLE_LIMIT} movements`}
              data={stats.movementsByType}
            />
          </div>
        </>
      )}
    </div>
  );
}
