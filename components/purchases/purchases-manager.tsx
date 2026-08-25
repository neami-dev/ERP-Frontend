"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  LockKey,
  PencilSimple as Pencil,
  Plus,
  ShoppingCart,
  Trash as Trash2,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { getErrorMessage, isForbidden } from "@/lib/api/error";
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
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import {
  PurchaseOrderForm,
  type PurchaseOrderFormValues,
} from "./purchase-order-form";
import { STATUS_TONE } from "./status";

type PurchaseOrder = components["schemas"]["PurchaseOrder"];
type Supplier = components["schemas"]["Supplier"];

const LIMIT = 10;

function formatMoney(value: number) {
  return value.toFixed(2);
}

export function PurchasesManager() {
  const router = useRouter();
  const [items, setItems] = useState<PurchaseOrder[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [supplierOptions, setSupplierOptions] = useState<Supplier[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/purchases", {
        params: { query: paginationQuery(page, LIMIT) },
      });
      if (data) {
        setItems(data.data);
        setTotal(data.meta.total);
        setTotalPages(data.meta.totalPages);
      }
      setForbidden(isForbidden(error));
    });
  }, [page, startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!showCreate) return;
    api
      .GET("/suppliers", { params: { query: paginationQuery(1, 100) } })
      .then(({ data }) => {
        if (data) setSupplierOptions(data.data);
      });
  }, [showCreate]);

  async function handleCreate(values: PurchaseOrderFormValues) {
    const { data, error } = await api.POST("/purchases", {
      body: {
        supplierId: values.supplierId,
        expectedDate: values.expectedDate || undefined,
        notes: values.notes || undefined,
      },
    });
    if (error) throw error;
    setShowCreate(false);
    toast.success("Purchase order created");
    router.push(`/purchases/${data.id}`);
  }

  async function handleDelete(order: PurchaseOrder) {
    if (!confirm(`Delete draft order "${order.orderNumber}"?`)) return;
    const { error } = await api.DELETE("/purchases/{id}", {
      params: { path: { id: order.id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Purchase order deleted");
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Purchases"
        action={
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" />
            Add purchase order
          </Button>
        }
      />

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
            icon={ShoppingCart}
            title="No purchase orders yet"
            description="Create a draft order, add items to it, then confirm and receive it into a warehouse."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Order #</Th>
              <Th>Supplier</Th>
              <Th>Status</Th>
              <Th>Order date</Th>
              <Th>Expected date</Th>
              <Th>Total</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((order) => (
                <Tr key={order.id}>
                  <Td>
                    <Link
                      href={`/purchases/${order.id}`}
                      className="font-medium text-ink underline-offset-2 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </Td>
                  <Td className="text-body">
                    {order.supplier?.name ?? "—"}
                  </Td>
                  <Td>
                    <Badge tone={STATUS_TONE[order.status]}>
                      {order.status}
                    </Badge>
                  </Td>
                  <Td className="text-body">{order.orderDate}</Td>
                  <Td className="text-body">
                    {order.expectedDate ?? "—"}
                  </Td>
                  <Td className="text-body">
                    {formatMoney(order.totalAmount)}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      {order.status === "DRAFT" && (
                        <>
                          <Link
                            href={`/purchases/${order.id}`}
                            className="text-body-mid hover:text-ink-mid"
                            aria-label={`Edit ${order.orderNumber}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(order)}
                            className="text-body-mid hover:text-danger"
                            aria-label={`Delete ${order.orderNumber}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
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

      {showCreate && (
        <Modal title="Add purchase order" onClose={() => setShowCreate(false)}>
          <PurchaseOrderForm
            supplierOptions={supplierOptions}
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
          />
        </Modal>
      )}
    </div>
  );
}
