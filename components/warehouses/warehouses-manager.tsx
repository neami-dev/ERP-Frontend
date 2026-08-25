"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  LockKey,
  PencilSimple as Pencil,
  Plus,
  Trash as Trash2,
  Warehouse as WarehouseIcon,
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
import { WarehouseForm, type WarehouseFormValues } from "./warehouse-form";

type Warehouse = components["schemas"]["Warehouse"];

const LIMIT = 10;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function WarehousesManager() {
  const [items, setItems] = useState<Warehouse[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [modal, setModal] = useState<null | "create" | { edit: Warehouse }>(
    null,
  );

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/warehouses", {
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

  async function handleCreate(values: WarehouseFormValues) {
    const { error } = await api.POST("/warehouses", { body: values });
    if (error) throw error;
    setModal(null);
    toast.success("Warehouse created");
    load();
  }

  async function handleEdit(id: string, values: WarehouseFormValues) {
    const { error } = await api.PATCH("/warehouses/{id}", {
      params: { path: { id } },
      body: values,
    });
    if (error) throw error;
    setModal(null);
    toast.success("Warehouse updated");
    load();
  }

  async function handleDelete(warehouse: Warehouse) {
    if (!confirm(`Delete warehouse "${warehouse.name}"?`)) return;
    const { error } = await api.DELETE("/warehouses/{id}", {
      params: { path: { id: warehouse.id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Warehouse deleted");
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Warehouses"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add warehouse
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
            icon={WarehouseIcon}
            title="No warehouses yet"
            description="Warehouses hold your stock. Add your first one to get started."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Warehouse</Th>
              <Th>Address</Th>
              <Th>Created</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((warehouse) => (
                <Tr key={warehouse.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={warehouse.name} />
                      <span className="font-medium text-ink">
                        {warehouse.name}
                      </span>
                    </div>
                  </Td>
                  <Td className="max-w-xs truncate text-body">
                    {warehouse.address}
                  </Td>
                  <Td className="text-body">
                    {formatDate(warehouse.createdAt)}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: warehouse })}
                        className="text-body-mid hover:text-ink-mid"
                        aria-label={`Edit ${warehouse.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(warehouse)}
                        className="text-body-mid hover:text-danger"
                        aria-label={`Delete ${warehouse.name}`}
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
        <Modal title="Add warehouse" onClose={() => setModal(null)}>
          <WarehouseForm
            onSubmit={handleCreate}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Edit warehouse" onClose={() => setModal(null)}>
          <WarehouseForm
            initial={{
              name: modal.edit.name,
              address: modal.edit.address,
            }}
            onSubmit={(values) => handleEdit(modal.edit.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
