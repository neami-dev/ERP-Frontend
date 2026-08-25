"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  TreeStructure as FolderTree,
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
import { CategoryForm, type CategoryFormValues } from "./category-form";

type Category = components["schemas"]["Category"];

const LIMIT = 10;

export function CategoriesManager() {
  const [items, setItems] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [parentOptions, setParentOptions] = useState<Category[]>([]);
  const [modal, setModal] = useState<null | "create" | { edit: Category }>(
    null,
  );

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/categories", {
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

  // Separate, larger fetch for the "parent category" dropdown - independent
  // of the table's pagination. Refetched whenever a category is saved.
  useEffect(() => {
    api
      .GET("/categories", { params: { query: paginationQuery(1, 100) } })
      .then(({ data }) => {
        if (data) setParentOptions(data.data);
      });
  }, [modal]);

  async function handleCreate(values: CategoryFormValues) {
    const { error } = await api.POST("/categories", {
      body: {
        name: values.name,
        description: values.description || undefined,
        parentId: values.parentId || undefined,
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Category created");
    load();
  }

  async function handleEdit(id: string, values: CategoryFormValues) {
    const { error } = await api.PATCH("/categories/{id}", {
      params: { path: { id } },
      body: {
        name: values.name,
        description: values.description || undefined,
        parentId: values.parentId || undefined,
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("Category updated");
    load();
  }

  async function handleDelete(category: Category) {
    if (!confirm(`Delete category "${category.name}"?`)) return;
    const { error } = await api.DELETE("/categories/{id}", {
      params: { path: { id: category.id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Category deleted");
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      load();
    }
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add category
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
            icon={FolderTree}
            title="No categories yet"
            description="Categories group your products together. Add your first one to get started."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Name</Th>
              <Th>Description</Th>
              <Th>Parent</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((category) => (
                <Tr key={category.id}>
                  <Td className="font-medium text-ink">
                    {category.name}
                  </Td>
                  <Td className="text-body">
                    {category.description || "—"}
                  </Td>
                  <Td className="text-body">
                    {category.parent?.name ?? "—"}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: category })}
                        className="text-body-mid hover:text-ink-mid"
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        className="text-body-mid hover:text-danger"
                        aria-label={`Delete ${category.name}`}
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
        <Modal title="Add category" onClose={() => setModal(null)}>
          <CategoryForm
            parentOptions={parentOptions}
            onSubmit={handleCreate}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Edit category" onClose={() => setModal(null)}>
          <CategoryForm
            initial={{
              id: modal.edit.id,
              name: modal.edit.name,
              description: modal.edit.description ?? "",
              parentId: modal.edit.parentId ?? "",
            }}
            parentOptions={parentOptions}
            onSubmit={(values) => handleEdit(modal.edit.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
