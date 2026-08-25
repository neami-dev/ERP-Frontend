"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Stack as Boxes,
  LockKey,
  PencilSimple as Pencil,
  Plus,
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
import { InventoryForm, type InventoryFormValues } from "./inventory-form";

type Inventory = components["schemas"]["Inventory"];
type Product = components["schemas"]["Product"];
type Warehouse = components["schemas"]["Warehouse"];

const LIMIT = 10;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function InventoryManager() {
  const [items, setItems] = useState<Inventory[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [productOptions, setProductOptions] = useState<Product[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<Warehouse[]>([]);
  const [modal, setModal] = useState<null | "create" | { edit: Inventory }>(
    null,
  );

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/inventories", {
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

  // Full product/warehouse lists for the "create" selects.
  useEffect(() => {
    if (modal !== "create") return;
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
  }, [modal]);

  // `POST /inventories` and `PATCH /inventories/:id` are gone - both wrote a
  // quantity straight into the stock table with no audit record and no row
  // lock. A stock movement of type ADJUSTMENT does the same job (it creates
  // the row when none exists yet) while going through the same locked,
  // recorded path as every other stock change.
  async function handleCreate(values: InventoryFormValues) {
    const { error } = await api.POST("/stock-movements", {
      body: {
        productId: values.productId,
        warehouseId: values.warehouseId,
        type: "ADJUSTMENT",
        quantity: Number(values.quantity),
        referenceType: "ADJUSTMENT",
        fromReservation: false,
        notes: values.notes || "opening count",
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Stock adjusted");
    load();
  }

  async function handleEdit(inventory: Inventory, values: InventoryFormValues) {
    const delta = Number(values.quantity) - inventory.quantityOnHand;
    if (delta === 0) {
      setModal(null);
      return;
    }
    const { error } = await api.POST("/stock-movements", {
      body: {
        productId: inventory.productId,
        warehouseId: inventory.warehouseId,
        type: "ADJUSTMENT",
        quantity: delta,
        referenceType: "ADJUSTMENT",
        fromReservation: false,
        notes: values.notes || undefined,
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Quantity adjusted");
    load();
  }

  async function handleDelete(inventory: Inventory) {
    const label = `${inventory.product?.name ?? "this product"} @ ${inventory.warehouse?.name ?? "this warehouse"}`;
    if (!confirm(`Delete inventory record for ${label}?`)) return;
    const { error } = await api.DELETE("/inventories/{id}", {
      params: { path: { id: inventory.id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Inventory record deleted");
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Inventory"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add inventory record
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
            icon={Boxes}
            title="No inventory records yet"
            description="Create a record to start tracking a product's stock in a warehouse."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Product</Th>
              <Th>Warehouse</Th>
              <Th>On hand</Th>
              <Th>Reserved</Th>
              <Th>Available</Th>
              <Th>Updated</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((inv) => (
                <Tr key={inv.id}>
                  <Td className="font-medium text-ink">
                    {inv.product?.name ?? "—"}
                  </Td>
                  <Td className="text-body">
                    {inv.warehouse?.name ?? "—"}
                  </Td>
                  <Td className="text-body">{inv.quantityOnHand}</Td>
                  <Td className="text-body">{inv.quantityReserved}</Td>
                  <Td className="text-body">
                    {inv.quantityOnHand - inv.quantityReserved}
                  </Td>
                  <Td className="text-body">
                    {formatDate(inv.updatedAt)}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: inv })}
                        className="text-body-mid hover:text-ink-mid"
                        aria-label={`Edit inventory for ${inv.product?.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(inv)}
                        className="text-body-mid hover:text-danger"
                        aria-label={`Delete inventory for ${inv.product?.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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

      {modal === "create" && (
        <Modal title="Add inventory record" onClose={() => setModal(null)}>
          <InventoryForm
            mode="create"
            productOptions={productOptions}
            warehouseOptions={warehouseOptions}
            onSubmit={handleCreate}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Adjust quantity" onClose={() => setModal(null)}>
          <InventoryForm
            mode="edit"
            initial={{
              productId: modal.edit.productId,
              warehouseId: modal.edit.warehouseId,
              quantity: String(modal.edit.quantityOnHand),
              notes: "",
            }}
            productLabel={modal.edit.product?.name ?? ""}
            warehouseLabel={modal.edit.warehouse?.name ?? ""}
            currentOnHand={modal.edit.quantityOnHand}
            currentReserved={modal.edit.quantityReserved}
            productOptions={productOptions}
            warehouseOptions={warehouseOptions}
            onSubmit={(values) => handleEdit(modal.edit, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
