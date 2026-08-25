"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  LockKey,
  PencilSimple as Pencil,
  Plus,
  Trash as Trash2,
  Users,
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
import { CustomerForm, type CustomerFormValues } from "./customer-form";

type Customer = components["schemas"]["Customer"];

const LIMIT = 10;

export function CustomersManager() {
  const [items, setItems] = useState<Customer[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [modal, setModal] = useState<null | "create" | { edit: Customer }>(
    null,
  );

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/customers", {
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

  async function handleCreate(values: CustomerFormValues) {
    const { error } = await api.POST("/customers", { body: values });
    if (error) throw error;
    setModal(null);
    toast.success("Customer created");
    load();
  }

  async function handleEdit(id: string, values: CustomerFormValues) {
    const { error } = await api.PATCH("/customers/{id}", {
      params: { path: { id } },
      body: values,
    });
    if (error) throw error;
    setModal(null);
    toast.success("Customer updated");
    load();
  }

  async function handleDeactivate(customer: Customer) {
    const { error } = await api.PATCH("/customers/{id}", {
      params: { path: { id: customer.id } },
      body: { isActive: false },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success(`${customer.name} deactivated`);
    load();
  }

  async function handleDelete(customer: Customer) {
    if (!confirm(`Delete customer "${customer.name}"?`)) return;
    const { error } = await api.DELETE("/customers/{id}", {
      params: { path: { id: customer.id } },
    });
    if (error) {
      const statusCode = (error as ApiErrorShape).statusCode;
      if (statusCode === 409 && customer.isActive) {
        toast.error(getErrorMessage(error), {
          action: {
            label: "Deactivate instead",
            onClick: () => handleDeactivate(customer),
          },
        });
      } else {
        toast.error(getErrorMessage(error));
      }
      return;
    }
    toast.success("Customer deleted");
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add customer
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
            icon={Users}
            title="No customers yet"
            description="Customers are who you sell to. Add your first one to get started."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Customer</Th>
              <Th>Email</Th>
              <Th>Phone</Th>
              <Th>Address</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((customer) => (
                <Tr key={customer.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={customer.name} />
                      <span className="font-medium text-ink">
                        {customer.name}
                      </span>
                    </div>
                  </Td>
                  <Td className="text-body">{customer.email}</Td>
                  <Td className="text-body">{customer.phone}</Td>
                  <Td className="max-w-xs truncate text-body">
                    {customer.address}
                  </Td>
                  <Td>
                    <Badge tone={customer.isActive ? "ink" : "neutral"}>
                      {customer.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: customer })}
                        className="text-body-mid hover:text-ink-mid"
                        aria-label={`Edit ${customer.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(customer)}
                        className="text-body-mid hover:text-danger"
                        aria-label={`Delete ${customer.name}`}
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
        <Modal title="Add customer" onClose={() => setModal(null)}>
          <CustomerForm onSubmit={handleCreate} onCancel={() => setModal(null)} />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Edit customer" onClose={() => setModal(null)}>
          <CustomerForm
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
