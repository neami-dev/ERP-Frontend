"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  LockKey,
  PencilSimple as Pencil,
  Plus,
  Trash as Trash2,
  Truck,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { getErrorMessage, isForbidden } from "@/lib/api/error";
import type { ApiErrorShape } from "@/lib/api/error";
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
import { Avatar } from "@/components/ui/avatar";
import { SupplierForm, type SupplierFormValues } from "./supplier-form";

type Supplier = components["schemas"]["Supplier"];

const LIMIT = 10;

export function SuppliersManager() {
  const [items, setItems] = useState<Supplier[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [modal, setModal] = useState<null | "create" | { edit: Supplier }>(
    null,
  );

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/suppliers", {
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

  async function handleCreate(values: SupplierFormValues) {
    const { error } = await api.POST("/suppliers", { body: values });
    if (error) throw error;
    setModal(null);
    toast.success("Supplier created");
    load();
  }

  async function handleEdit(id: string, values: SupplierFormValues) {
    const { error } = await api.PATCH("/suppliers/{id}", {
      params: { path: { id } },
      body: values,
    });
    if (error) throw error;
    setModal(null);
    toast.success("Supplier updated");
    load();
  }

  async function handleDeactivate(supplier: Supplier) {
    const { error } = await api.PATCH("/suppliers/{id}", {
      params: { path: { id: supplier.id } },
      body: { isActive: false },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success(`${supplier.name} deactivated`);
    load();
  }

  async function handleDelete(supplier: Supplier) {
    if (!confirm(`Delete supplier "${supplier.name}"?`)) return;
    const { error } = await api.DELETE("/suppliers/{id}", {
      params: { path: { id: supplier.id } },
    });
    if (error) {
      const statusCode = (error as ApiErrorShape).statusCode;
      if (statusCode === 409 && supplier.isActive) {
        toast.error(getErrorMessage(error), {
          action: {
            label: "Deactivate instead",
            onClick: () => handleDeactivate(supplier),
          },
        });
      } else {
        toast.error(getErrorMessage(error));
      }
      return;
    }
    toast.success("Supplier deleted");
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Suppliers"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add supplier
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
            icon={Truck}
            title="No suppliers yet"
            description="Suppliers are who you buy stock from. Add your first one to get started."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Supplier</Th>
              <Th>Email</Th>
              <Th>Phone</Th>
              <Th>Address</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((supplier) => (
                <Tr key={supplier.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={supplier.name} />
                      <span className="font-medium text-ink">
                        {supplier.name}
                      </span>
                    </div>
                  </Td>
                  <Td className="text-body">{supplier.email}</Td>
                  <Td className="text-body">{supplier.phone}</Td>
                  <Td className="max-w-xs truncate text-body">
                    {supplier.address}
                  </Td>
                  <Td>
                    <Badge tone={supplier.isActive ? "ink" : "neutral"}>
                      {supplier.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: supplier })}
                        className="text-body-mid hover:text-ink-mid"
                        aria-label={`Edit ${supplier.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(supplier)}
                        className="text-body-mid hover:text-danger"
                        aria-label={`Delete ${supplier.name}`}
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
        <Modal title="Add supplier" onClose={() => setModal(null)}>
          <SupplierForm onSubmit={handleCreate} onCancel={() => setModal(null)} />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Edit supplier" onClose={() => setModal(null)}>
          <SupplierForm
            initial={{
              name: modal.edit.name,
              email: modal.edit.email,
              phone: modal.edit.phone,
              address: modal.edit.address,
              isActive: modal.edit.isActive,
            }}
            onSubmit={(values) => handleEdit(modal.edit.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
