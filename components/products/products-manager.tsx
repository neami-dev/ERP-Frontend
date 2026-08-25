"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  LockKey,
  Package,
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
import { Avatar } from "@/components/ui/avatar";
import { ProductForm, type ProductFormValues } from "./product-form";

type Product = components["schemas"]["Product"];
type Category = components["schemas"]["Category"];

const LIMIT = 10;

function formatMoney(value: number) {
  return value.toFixed(2);
}

export function ProductsManager() {
  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState<Category[]>([]);
  const [modal, setModal] = useState<null | "create" | { edit: Product }>(
    null,
  );

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/products", {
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

  // Full category list for the select - independent of the table's pagination.
  useEffect(() => {
    api
      .GET("/categories", { params: { query: paginationQuery(1, 100) } })
      .then(({ data }) => {
        if (data) setCategoryOptions(data.data);
      });
  }, [modal]);

  function toBody(values: ProductFormValues) {
    return {
      name: values.name,
      sku: values.sku,
      sellingPrice: Number(values.sellingPrice),
      purchasePrice: Number(values.purchasePrice),
      description: values.description || undefined,
      categoryId: values.categoryId || undefined,
    };
  }

  async function handleCreate(values: ProductFormValues) {
    const { error } = await api.POST("/products", { body: toBody(values) });
    if (error) throw error;
    setModal(null);
    toast.success("Product created");
    load();
  }

  async function handleEdit(id: string, values: ProductFormValues) {
    const { error } = await api.PATCH("/products/{id}", {
      params: { path: { id } },
      body: toBody(values),
    });
    if (error) throw error;
    setModal(null);
    toast.success("Product updated");
    load();
  }

  async function handleDelete(product: Product) {
    if (!confirm(`Delete product "${product.name}"?`)) return;
    const { error } = await api.DELETE("/products/{id}", {
      params: { path: { id: product.id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Product deleted");
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Products"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add product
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
            icon={Package}
            title="No products yet"
            description="Add your first product to start tracking stock and purchases."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Product</Th>
              <Th>SKU</Th>
              <Th>Category</Th>
              <Th>Selling price</Th>
              <Th>Purchase price</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((product) => (
                <Tr key={product.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={product.name} />
                      <span className="font-medium text-ink">
                        {product.name}
                      </span>
                    </div>
                  </Td>
                  <Td className="font-mono text-xs text-body">
                    {product.sku}
                  </Td>
                  <Td className="text-body">
                    {product.category?.name ?? "—"}
                  </Td>
                  <Td className="text-body">
                    {formatMoney(product.sellingPrice)}
                  </Td>
                  <Td className="text-body">
                    {formatMoney(product.purchasePrice)}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: product })}
                        className="text-body-mid hover:text-ink-mid"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="text-body-mid hover:text-danger"
                        aria-label={`Delete ${product.name}`}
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
        <Modal title="Add product" onClose={() => setModal(null)}>
          <ProductForm
            categoryOptions={categoryOptions}
            onSubmit={handleCreate}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Edit product" onClose={() => setModal(null)}>
          <ProductForm
            initial={{
              name: modal.edit.name,
              sku: modal.edit.sku,
              sellingPrice: String(modal.edit.sellingPrice),
              purchasePrice: String(modal.edit.purchasePrice),
              description: modal.edit.description ?? "",
              categoryId: modal.edit.categoryId ?? "",
            }}
            categoryOptions={categoryOptions}
            onSubmit={(values) => handleEdit(modal.edit.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
