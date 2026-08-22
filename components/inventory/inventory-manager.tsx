"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Stack as Boxes,
  PencilSimple as Pencil,
  Plus,
  Trash as Trash2,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { getErrorMessage } from "@/lib/api/error";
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
  const [productOptions, setProductOptions] = useState<Product[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<Warehouse[]>([]);
  const [modal, setModal] = useState<null | "create" | { edit: Inventory }>(
    null,
  );

  const load = useCallback(() => {
    startLoad(async () => {
      const { data } = await api.GET("/inventories", {
        params: { query: paginationQuery(page, LIMIT) },
      });
      if (data) {
        setItems(data.data);
        setTotal(data.meta.total);
        setTotalPages(data.meta.totalPages);
      }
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

  async function handleCreate(values: InventoryFormValues) {
    const { error } = await api.POST("/inventories", {
      body: {
        productId: values.productId,
        warehouseId: values.warehouseId,
        quantityOnHand: Number(values.quantityOnHand),
        quantityReserved: Number(values.quantityReserved),
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Inventory record created");
    load();
  }

  async function handleEdit(id: string, values: InventoryFormValues) {
    const { error } = await api.PATCH("/inventories/{id}", {
      params: { path: { id } },
      body: {
        quantityOnHand: Number(values.quantityOnHand),
        quantityReserved: Number(values.quantityReserved),
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Quantities corrected");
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
                  <Td className="font-medium text-zinc-900">
                    {inv.product?.name ?? "—"}
                  </Td>
                  <Td className="text-zinc-500">
                    {inv.warehouse?.name ?? "—"}
                  </Td>
                  <Td className="text-zinc-500">{inv.quantityOnHand}</Td>
                  <Td className="text-zinc-500">{inv.quantityReserved}</Td>
                  <Td className="text-zinc-500">
                    {inv.quantityOnHand - inv.quantityReserved}
                  </Td>
                  <Td className="text-zinc-500">
                    {formatDate(inv.updatedAt)}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: inv })}
                        className="text-zinc-400 hover:text-zinc-700"
                        aria-label={`Edit inventory for ${inv.product?.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(inv)}
                        className="text-zinc-400 hover:text-red-600"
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
        <Modal title="Correct quantities" onClose={() => setModal(null)}>
          <InventoryForm
            mode="edit"
            initial={{
              productId: modal.edit.productId,
              warehouseId: modal.edit.warehouseId,
              quantityOnHand: String(modal.edit.quantityOnHand),
              quantityReserved: String(modal.edit.quantityReserved),
            }}
            productLabel={modal.edit.product?.name ?? ""}
            warehouseLabel={modal.edit.warehouse?.name ?? ""}
            productOptions={productOptions}
            warehouseOptions={warehouseOptions}
            onSubmit={(values) => handleEdit(modal.edit.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
