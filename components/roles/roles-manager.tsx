"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  LockKey,
  PencilSimple as Pencil,
  Plus,
  ShieldCheck,
  Trash as Trash2,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { getErrorMessage, isForbidden } from "@/lib/api/error";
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
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { RoleForm, type RoleFormValues } from "./role-form";

type Permission = RoleFormValues["permissions"][number];

type Role = components["schemas"]["Role"];

export function RolesManager() {
  const [items, setItems] = useState<Role[]>([]);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [modal, setModal] = useState<null | "create" | { edit: Role }>(null);

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/roles");
      if (data) setItems(data);
      setForbidden(isForbidden(error));
    });
  }, [startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(values: RoleFormValues) {
    const { error } = await api.POST("/roles", { body: values });
    if (error) throw error;
    setModal(null);
    toast.success("Role created");
    load();
  }

  async function handleEdit(id: string, values: RoleFormValues) {
    const { error } = await api.PATCH("/roles/{id}", {
      params: { path: { id } },
      body: values,
    });
    if (error) throw error;
    setModal(null);
    toast.success("Role updated");
    load();
  }

  async function handleDelete(role: Role) {
    if (!confirm(`Delete role "${role.name}"?`)) return;
    const { error } = await api.DELETE("/roles/{id}", {
      params: { path: { id: role.id } },
    });
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Role deleted");
    load();
  }

  return (
    <div>
      <PageHeader
        title="Roles"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add role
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
            icon={ShieldCheck}
            title="No roles yet"
            description="Every company starts with an Owner role. Add another to give teammates a narrower set of permissions."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>Name</Th>
              <Th>Permissions</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((role) => (
                <Tr key={role.id}>
                  <Td className="font-medium text-ink">
                    <div className="flex items-center gap-2">
                      {role.name}
                      {role.isOwnerRole && <Badge tone="ink">Owner</Badge>}
                    </div>
                  </Td>
                  <Td className="text-body">
                    {role.isOwnerRole
                      ? "All permissions"
                      : `${role.permissions.length} permission${role.permissions.length === 1 ? "" : "s"}`}
                  </Td>
                  <Td>
                    {!role.isOwnerRole && (
                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setModal({ edit: role })}
                          className="text-body-mid hover:text-ink-mid"
                          aria-label={`Edit ${role.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(role)}
                          className="text-body-mid hover:text-danger"
                          aria-label={`Delete ${role.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </Td>
                </Tr>
              ))}
            </TableBody>
          </Table>
        )}
      </TableCard>

      {modal === "create" && (
        <Modal title="Add role" onClose={() => setModal(null)}>
          <RoleForm onSubmit={handleCreate} onCancel={() => setModal(null)} />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Edit role" onClose={() => setModal(null)}>
          <RoleForm
            initial={{
              name: modal.edit.name,
              permissions: modal.edit.permissions as Permission[],
            }}
            onSubmit={(values) => handleEdit(modal.edit.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
