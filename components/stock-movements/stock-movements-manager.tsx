"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { ArrowsLeftRight as ArrowLeftRight } from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { paginationQuery } from "@/lib/api/pagination";
import type { components } from "@/lib/api/types";
import { PageHeader } from "@/components/ui/page-header";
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
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/field";

type StockMovement = components["schemas"]["StockMovement"];
type MovementType = StockMovement["type"];

const LIMIT = 10;

const TYPE_TONE: Record<MovementType, "green" | "red" | "blue" | "zinc" | "amber"> = {
  IN: "green",
  OUT: "red",
  RESERVE: "blue",
  RELEASE: "zinc",
  ADJUSTMENT: "amber",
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
  const [type, setType] = useState<MovementType | "">("");

  const load = useCallback(() => {
    startLoad(async () => {
      const { data } = await api.GET("/stock-movements", {
        params: {
          query: paginationQuery(page, LIMIT, type ? { type } : undefined),
        },
      });
      if (data) {
        setItems(data.data);
        setTotal(data.meta.total);
        setTotalPages(data.meta.totalPages);
      }
    });
  }, [page, type, startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <PageHeader title="Stock Movements" />

      <div className="mb-4 flex items-center gap-2">
        <label htmlFor="type-filter" className="text-sm text-zinc-500">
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
                  <Td className="whitespace-nowrap text-zinc-500">
                    {formatDateTime(m.createdAt)}
                  </Td>
                  <Td className="font-medium text-zinc-900">
                    {m.product?.name ?? "—"}
                  </Td>
                  <Td className="text-zinc-500">
                    {m.warehouse?.name ?? "—"}
                  </Td>
                  <Td>
                    <Badge tone={TYPE_TONE[m.type]}>{m.type}</Badge>
                  </Td>
                  <Td className="text-zinc-500">{m.quantity}</Td>
                  <Td className="text-zinc-500">
                    {m.unitCost != null ? m.unitCost.toFixed(2) : "—"}
                  </Td>
                  <Td className="text-zinc-500">
                    <div className="flex flex-col">
                      <span>{m.referenceType}</span>
                      {m.referenceId && (
                        <span className="font-mono text-xs text-zinc-400">
                          {m.referenceId.slice(0, 8)}
                        </span>
                      )}
                    </div>
                  </Td>
                  <Td className="max-w-xs truncate text-zinc-500">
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
    </div>
  );
}
