"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ArrowsLeftRight as ArrowLeftRight,
  LockKey,
  Plus,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { isForbidden } from "@/lib/api/error";
import { paginationQuery } from "@/lib/api/pagination";
import type { components } from "@/lib/api/types";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import {
  TableCard,
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Pagination } from "@/components/ui/pagination";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import {
  StockMovementForm,
  type StockMovementFormValues,
} from "./stock-movement-form";

type StockMovement = components["schemas"]["StockMovement"];
type MovementType = StockMovement["type"];
type Product = components["schemas"]["Product"];
type Warehouse = components["schemas"]["Warehouse"];

const LIMIT = 10;

const TYPE_TONE: Record<MovementType, BadgeTone> = {
  IN: "ink",
  OUT: "danger",
  RESERVE: "primary",
  RELEASE: "neutral",
  ADJUSTMENT: "mute",
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function StockMovementsManager() {
  const [items, setItems] = useState<StockMovement[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [type, setType] = useState<MovementType | "">("");
  const [showRecord, setShowRecord] = useState(false);
  const [productOptions, setProductOptions] = useState<Product[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<Warehouse[]>([]);

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/stock-movements", {
        params: {
          query: paginationQuery(page, LIMIT, type ? { type } : undefined),
        },
      });
      if (data) {
        setItems(data.data);
        setTotal(data.meta.total);
        setTotalPages(data.meta.totalPages);
      }
      setForbidden(isForbidden(error));
    });
  }, [page, type, startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!showRecord) return;
    api
      .GET("/products", { params: { query: paginationQuery(1, 100) } })
      .then(({ data }) => {
        if (data) setProductOptions(data.data);
      });
    api
      .GET("/warehouses", { params: { query: paginationQuery(1, 100) } })
      .then(({ data }) => {
        if (data) setWarehouseOptions(data.data);
      });
  }, [showRecord]);

  async function handleRecord(values: StockMovementFormValues) {
    const { error } = await api.POST("/stock-movements", {
      body: {
        productId: values.productId,
        warehouseId: values.warehouseId,
        type: values.type,
        quantity: Number(values.quantity),
        unitCost: values.unitCost ? Number(values.unitCost) : undefined,
        referenceType: values.referenceType,
        referenceId: values.type === "ADJUSTMENT" ? undefined : values.referenceId,
        fromReservation: values.fromReservation,
        notes: values.notes || undefined,
      },
    });
    if (error) throw error;
    setShowRecord(false);
    toast.success("Stock movement recorded");
    setPage(1);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Stock Movements"
        action={
          <Button onClick={() => setShowRecord(true)}>
            <Plus className="h-4 w-4" />
            Record movement
          </Button>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <label htmlFor="type-filter" className="text-sm text-body">
          Type
        </label>
        <Select
          id="type-filter"
          className="w-auto"
          value={type}
          onChange={(e) => {
            setPage(1);
            setType(e.target.value as MovementType | "");
          }}
        >
          <option value="">All</option>
          <option value="IN">IN</option>
          <option value="OUT">OUT</option>
          <option value="RESERVE">RESERVE</option>
          <option value="RELEASE">RELEASE</option>
          <option value="ADJUSTMENT">ADJUSTMENT</option>
        </Select>
      </div>

      <TableCard>
        {isLoading && items.length === 0 ? (
          <LoadingState />
        ) : forbidden ? (
          <EmptyState
            icon={LockKey}
            title="Access restricted"
            description="You don't have permission to view this."
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="No stock movements yet"
            description="Movements appear here automatically when stock is received, sold, or adjusted."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Date</Th>
              <Th>Product</Th>
              <Th>Warehouse</Th>
              <Th>Type</Th>
              <Th>Quantity</Th>
              <Th>Unit cost</Th>
              <Th>Reference</Th>
              <Th>Notes</Th>
            </TableHead>
            <TableBody>
              {items.map((m) => (
                <Tr key={m.id}>
                  <Td className="whitespace-nowrap text-body">
                    {formatDateTime(m.createdAt)}
                  </Td>
                  <Td className="font-medium text-ink">
                    {m.product?.name ?? "—"}
                  </Td>
                  <Td className="text-body">
                    {m.warehouse?.name ?? "—"}
                  </Td>
                  <Td>
                    <div className="flex flex-col gap-1">
                      <Badge tone={TYPE_TONE[m.type]}>{m.type}</Badge>
                      {m.type === "OUT" && m.fromReservation && (
                        <span className="text-xs text-body-mid">
                          from reservation
                        </span>
                      )}
                    </div>
                  </Td>
                  <Td className="text-body">{m.quantity}</Td>
                  <Td className="text-body">
                    {m.unitCost != null ? m.unitCost.toFixed(2) : "—"}
                  </Td>
                  <Td className="text-body">
                    <div className="flex flex-col">
                      <span>{m.referenceType}</span>
                      {m.referenceId && (
                        <span className="font-mono text-xs text-body-mid">
                          {m.referenceId.slice(0, 8)}
                        </span>
                      )}
                    </div>
                  </Td>
                  <Td className="max-w-xs truncate text-body">
                    {m.notes || "—"}
                  </Td>
                </Tr>
              ))}
            </TableBody>
          </Table>
        )}
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
        />
      </TableCard>

      {showRecord && (
        <Modal title="Record movement" onClose={() => setShowRecord(false)}>
          <StockMovementForm
            productOptions={productOptions}
            warehouseOptions={warehouseOptions}
            onSubmit={handleRecord}
            onCancel={() => setShowRecord(false)}
          />
        </Modal>
      )}
    </div>
  );
}
