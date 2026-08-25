"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api/client";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";
import type { components } from "@/lib/api/types";

type Permission = components["schemas"]["CreateRoleDto"]["permissions"][number];

export type RoleFormValues = {
  name: string;
  permissions: Permission[];
};

// Permission strings look like "products:read" - grouping by the part before
// the colon turns the flat 36-entry catalog into labelled sections instead
// of one long checkbox wall.
function groupPermissions(permissions: string[]): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const permission of permissions) {
    const [resource] = permission.split(":");
    (groups[resource] ??= []).push(permission);
  }
  return groups;
}

function resourceLabel(resource: string) {
  return resource
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export function RoleForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: RoleFormValues;
  onSubmit: (values: RoleFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [catalog, setCatalog] = useState<string[]>([]);
  const [name, setName] = useState(initial?.name ?? "");
  const [permissions, setPermissions] = useState<Set<string>>(
    new Set(initial?.permissions ?? []),
  );
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    api.GET("/roles/permissions").then(({ data }) => {
      if (data) setCatalog(data);
    });
  }, []);

  function togglePermission(permission: string) {
    setPermissions((prev) => {
      const next = new Set(prev);
      if (next.has(permission)) next.delete(permission);
      else next.add(permission);
      return next;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({
        name,
        permissions: Array.from(permissions) as Permission[],
      });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  const groups = groupPermissions(catalog);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormError error={error} />

      <Field label="Name" htmlFor="name" required>
        <Input
          id="name"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-ink">Permissions</span>
        <div className="flex flex-col gap-3 rounded-sm border border-ink p-4">
          {Object.entries(groups).map(([resource, perms]) => (
            <div key={resource}>
              <p className="mb-1.5 text-xs font-medium uppercase tracking-[1px] text-body-mid">
                {resourceLabel(resource)}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                {perms.map((permission) => (
                  <label
                    key={permission}
                    className="flex items-center gap-1.5 text-sm text-ink"
                  >
                    <input
                      type="checkbox"
                      checked={permissions.has(permission)}
                      onChange={() => togglePermission(permission)}
                      className="h-4 w-4 rounded-sm border border-ink accent-primary"
                    />
                    {permission.split(":")[1]}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
}
