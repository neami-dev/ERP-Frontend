"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  LockKey,
  PencilSimple as Pencil,
  Plus,
  UserGear,
} from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { isForbidden } from "@/lib/api/error";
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
import { Avatar } from "@/components/ui/avatar";
import {
  UserForm,
  type UserCreateValues,
  type UserEditValues,
} from "./user-form";

type User = components["schemas"]["User"];
type Role = components["schemas"]["Role"];

export function UsersManager() {
  const [items, setItems] = useState<User[]>([]);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [roleOptions, setRoleOptions] = useState<Role[]>([]);
  const [modal, setModal] = useState<null | "create" | { edit: User }>(null);

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/users");
      if (data) setItems(data);
      setForbidden(isForbidden(error));
    });
  }, [startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (modal === null) return;
    api.GET("/roles").then(({ data }) => {
      if (data) setRoleOptions(data);
    });
  }, [modal]);

  async function handleCreate(values: UserCreateValues) {
    const { error } = await api.POST("/users", {
      body: {
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName || undefined,
        roleId: values.roleId,
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("User created");
    load();
  }

  async function handleEdit(id: string, values: UserEditValues) {
    const { error } = await api.PATCH("/users/{id}", {
      params: { path: { id } },
      body: {
        firstName: values.firstName,
        lastName: values.lastName || undefined,
        roleId: values.roleId,
        isActive: values.isActive,
      },
    });
    if (error) throw error;
    setModal(null);
    toast.success("User updated");
    load();
  }

  return (
    <div>
      <PageHeader
        title="Users"
        action={
          <Button onClick={() => setModal("create")}>
            <Plus className="h-4 w-4" />
            Add user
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
            icon={UserGear}
            title="No users yet"
            description="Add teammates and assign them a role to control what they can do."
          />
        ) : (
          <Table>
            <TableHead>
              <Th>User</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </TableHead>
            <TableBody>
              {items.map((user) => (
                <Tr key={user.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={user.firstName} />
                      <span className="font-medium text-ink">
                        {user.firstName} {user.lastName ?? ""}
                      </span>
                    </div>
                  </Td>
                  <Td className="text-body">{user.email}</Td>
                  <Td className="text-body">{user.role?.name ?? "—"}</Td>
                  <Td>
                    <Badge tone={user.isActive ? "ink" : "neutral"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setModal({ edit: user })}
                        className="text-body-mid hover:text-ink-mid"
                        aria-label={`Edit ${user.firstName}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </TableBody>
          </Table>
        )}
      </TableCard>

      {modal === "create" && (
        <Modal title="Add user" onClose={() => setModal(null)}>
          <UserForm
            mode="create"
            roleOptions={roleOptions}
            onSubmit={handleCreate}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}

      {modal !== null && modal !== "create" && (
        <Modal title="Edit user" onClose={() => setModal(null)}>
          <UserForm
            mode="edit"
            initial={{
              firstName: modal.edit.firstName,
              lastName: modal.edit.lastName ?? "",
              roleId: modal.edit.roleId,
              isActive: modal.edit.isActive,
            }}
            roleOptions={roleOptions}
            onSubmit={(values) => handleEdit(modal.edit.id, values)}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </div>
  );
}
