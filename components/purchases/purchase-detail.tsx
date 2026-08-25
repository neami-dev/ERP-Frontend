"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle as CheckCircle2,
  LockKey,
  PencilSimple as Pencil,
  Package as PackageCheck,
  Plus,
  Trash as Trash2,
  XCircle,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { getErrorMessage, isForbidden } from "@/lib/api/error";
import { paginationQuery } from "@/lib/api/pagination";
import type { components } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Modal } from "@/components/ui/modal";
import {
  PurchaseOrderForm,
  type PurchaseOrderFormValues,
} from "./purchase-order-form";
import {
  PurchaseItemForm,
  type PurchaseItemFormValues,
} from "./purchase-item-form";
import { ReceiveForm } from "./receive-form";
import { STATUS_TONE } from "./status";

type PurchaseOrder = components["schemas"]["PurchaseOrder"];
type PurchaseOrderItem = components["schemas"]["PurchaseOrderItem"];
type Supplier = components["schemas"]["Supplier"];
type Product = components["schemas"]["Product"];
type Warehouse = components["schemas"]["Warehouse"];

type ModalState =
  | null
  | "edit-details"
  | "add-item"
  | { editItem: PurchaseOrderItem }
  | "receive";

function formatMoney(value: number) {
  return value.toFixed(2);
}

export function PurchaseDetail({ id }: { id: string }) {
  const router = useRouter();
  const [order, setOrder] = useState<PurchaseOrder | null>(null);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [supplierOptions, setSupplierOptions] = useState<Supplier[]>([]);
  const [productOptions, setProductOptions] = useState<Product[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<Warehouse[]>([]);

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/purchases/{id}", {
        params: { path: { id } },
      });
      if (data) setOrder(data);
      setForbidden(isForbidden(error));
    });
  }, [id, startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (modal === "edit-details") {
      api
        .GET("/suppliers", { params: { query: paginationQuery(1, 100) } })
        .then(({ data }) => {
          if (data) setSupplierOptions(data.data);
        });
    }
    if (modal === "add-item") {
      api
        .GET("/products", { params: { query: paginationQuery(1, 100) } })
        .then(({ data }) => {
          if (data) setProductOptions(data.data);
        });
    }
    if (modal === "receive") {
      api
        .GET("/warehouses", { params: { query: paginationQuery(1, 100) } })
        .then(({ data }) => {
          if (data) setWarehouseOptions(data.data);
        });
    }
  }, [modal]);

  async function handleEditDetails(values: PurchaseOrderFormValues) {
    const { error } = await api.PATCH("/purchases/{id}", {
      params: { path: { id } },
      body: {
        supplierId: values.supplierId,
        expectedDate: values.expectedDate || undefined,
        notes: values.notes || undefined,
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Order details updated");
    load();
  }

  async function handleAddItem(values: PurchaseItemFormValues) {
    const { error } = await api.POST("/purchases/{purchaseOrderId}/items", {
      params: { path: { purchaseOrderId: id } },
      body: {
        productId: values.productId,
        quantity: Number(values.quantity),
        unitCost: Number(values.unitCost),
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Item added");
    load();
  }

  async function handleEditItem(
    itemId: string,
    values: PurchaseItemFormValues,
  ) {
    const { error } = await api.PATCH(
      "/purchases/{purchaseOrderId}/items/{itemId}",
      {
        params: { path: { purchaseOrderId: id, itemId } },
        body: {
          quantity: Number(values.quantity),
          unitCost: Number(values.unitCost),
        },
      },
    );
    if (error) throw error;
    setModal(null);
    toast.success("Item updated");
    load();
  }

  async function handleRemoveItem(item: PurchaseOrderItem) {
    if (!confirm(`Remove "${item.product?.name}" from this order?`)) return;
    const { error } = await api.DELETE(
      "/purchases/{purchaseOrderId}/items/{itemId}",
      { params: { path: { purchaseOrderId: id, itemId: item.id } } },
    );
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Item removed");
    load();
  }

  async function handleConfirm() {
    if (!confirm("Confirm this order? It can no longer be edited after this.")) return;
    const { error } = await api.PATCH("/purchases/{id}/confirm", {
      params: { path: { id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Order confirmed");
    load();
  }

  async function handleReceive(warehouseId: string) {
    const { error } = await api.PATCH("/purchases/{id}/receive", {
      params: { path: { id } },
      body: { warehouseId },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Order received");
    load();
  }

  async function handleCancel() {
    if (!confirm("Cancel this order?")) return;
    const { error } = await api.PATCH("/purchases/{id}/cancel", {
      params: { path: { id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Order cancelled");
    load();
  }

  async function handleDeleteOrder() {
    if (!order) return;
    if (!confirm(`Delete draft order "${order.orderNumber}"?`)) return;
    const { error } = await api.DELETE("/purchases/{id}", {
      params: { path: { id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Purchase order deleted");
    router.push("/purchases");
  }

  if (isLoading && !order) {
    return <LoadingState />;
  }

  if (forbidden) {
    return (
      <EmptyState
        icon={LockKey}
        title="Access restricted"
        description="You don't have permission to view this."
      />
    );
  }

  if (!order) {
    return (
      <EmptyState
        icon={XCircle}
        title="Order not found"
        description="This purchase order doesn't exist, or isn't in your company."
      />
    );
  }

  const isDraft = order.status === "DRAFT";
  const isConfirmed = order.status === "CONFIRMED";

  return (
    <div>
      <Link
        href="/purchases"
        className="mb-4 inline-flex items-center gap-1 text-sm text-body hover:text-ink-mid"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to purchases
      </Link>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-[-0.6px] text-ink">
              {order.orderNumber}
            </h1>
            <Badge tone={STATUS_TONE[order.status]}>{order.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-body">
            {order.supplier?.name} &middot; ordered {order.orderDate}
            {order.expectedDate && <> &middot; expected {order.expectedDate}</>}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isDraft && (
            <>
              <Button variant="secondary" onClick={() => setModal("edit-details")}>
                <Pencil className="h-4 w-4" />
                Edit details
              </Button>
              <Button variant="danger" onClick={handleDeleteOrder}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={order.items.length === 0}
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm order
              </Button>
            </>
          )}
          {isConfirmed && (
            <>
              <Button variant="secondary" onClick={handleCancel}>
                <XCircle className="h-4 w-4" />
                Cancel order
              </Button>
              <Button onClick={() => setModal("receive")}>
                <PackageCheck className="h-4 w-4" />
                Receive
              </Button>
            </>
          )}
        </div>
      </div>

      {order.notes && (
        <p className="mb-6 rounded-md border border-mute bg-canvas px-3 py-2 text-sm text-body">
          {order.notes}
        </p>
      )}

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Items</h2>
        {isDraft && (
          <Button variant="secondary" onClick={() => setModal("add-item")}>
            <Plus className="h-4 w-4" />
            Add item
          </Button>
        )}
      </div>

      <TableCard>
        {order.items.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="No items yet"
            description="Add at least one item before confirming this order."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Product</Th>
              <Th>Quantity</Th>
              <Th>Unit cost</Th>
              <Th>Line total</Th>
              {isDraft && <Th className="text-right">Actions</Th>}
            </TableHead>
            <TableBody>
              {order.items.map((item) => (
                <Tr key={item.id}>
                  <Td className="font-medium text-ink">
                    {item.product?.name ?? "—"}
                  </Td>
                  <Td className="text-body">{item.quantity}</Td>
                  <Td className="text-body">
                    {formatMoney(item.unitCost)}
                  </Td>
                  <Td className="text-body">
                    {formatMoney(item.lineTotal)}
                  </Td>
                  {isDraft && (
                    <Td>
                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setModal({ editItem: item })}
                          className="text-body-mid hover:text-ink-mid"
                          aria-label={`Edit ${item.product?.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item)}
                          className="text-body-mid hover:text-danger"
                          aria-label={`Remove ${item.product?.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </Td>
                  )}
                </Tr>
              ))}
            </TableBody>
          </Table>
        )}
        {order.items.length > 0 && (
          <div className="flex justify-end border-t border-mute px-4 py-3 text-sm">
            <span className="text-body">Total&nbsp;</span>
            <span className="font-medium text-ink">
              {formatMoney(order.totalAmount)}
            </span>
          </div>
        )}
      </TableCard>

      {modal === "edit-details" && (
        <Modal title="Edit order details" onClose={() => setModal(null)}>
          <PurchaseOrderForm
            initial={{
              supplierId: order.supplierId,
              expectedDate: order.expectedDate ?? "",
              notes: order.notes ?? "",
            }}
            supplierOptions={supplierOptions}
            onSubmit={handleEditDetails}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal === "add-item" && (
        <Modal title="Add item" onClose={() => setModal(null)}>
          <PurchaseItemForm
            mode="create"
            productOptions={productOptions}
            onSubmit={handleAddItem}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal !== null && typeof modal === "object" && "editItem" in modal && (
        <Modal title="Edit item" onClose={() => setModal(null)}>
          <PurchaseItemForm
            mode="edit"
            initial={{
              productId: modal.editItem.productId,
              quantity: String(modal.editItem.quantity),
              unitCost: String(modal.editItem.unitCost),
            }}
            productLabel={modal.editItem.product?.name ?? ""}
            productOptions={productOptions}
            onSubmit={(values) => handleEditItem(modal.editItem.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal === "receive" && (
        <Modal title="Receive order" onClose={() => setModal(null)}>
          <ReceiveForm
            warehouseOptions={warehouseOptions}
            onSubmit={handleReceive}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
