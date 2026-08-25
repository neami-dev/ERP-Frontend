"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export type UserCreateValues = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: string;
};

export type UserEditValues = {
  firstName: string;
  lastName: string;
  roleId: string;
  isActive: boolean;
};

type RoleOption = { id: string; name: string };

export function UserForm({
  mode,
  initial,
  roleOptions,
  onSubmit,
  onCancel,
}: {
  mode: "create";
  initial?: never;
  roleOptions: RoleOption[];
  onSubmit: (values: UserCreateValues) => Promise<void>;
  onCancel: () => void;
} | {
  mode: "edit";
  initial: UserEditValues;
  roleOptions: RoleOption[];
  onSubmit: (values: UserEditValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState(initial?.firstName ?? "");
  const [lastName, setLastName] = useState(initial?.lastName ?? "");
  const [roleId, setRoleId] = useState(initial?.roleId ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      if (mode === "create") {
        await onSubmit({ email, password, firstName, lastName, roleId });
      } else {
        await onSubmit({ firstName, lastName, roleId, isActive });
      }
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormError error={error} />

      {mode === "create" && (
        <>
          <Field label="Email" htmlFor="email" required>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <div>
            <Field label="Password" htmlFor="password" required>
              <Input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <p className="mt-1.5 text-xs text-body-mid">
              At least 8 characters. Chosen here, not by the user - no invite
              email goes out yet.
            </p>
          </div>
        </>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="First name" htmlFor="firstName" required>
          <Input
            id="firstName"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
        </Field>
        <Field label="Last name" htmlFor="lastName">
          <Input
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </Field>
      </div>

      <Field label="Role" htmlFor="roleId" required>
        <Select
          id="roleId"
          required
          value={roleId}
          onChange={(e) => setRoleId(e.target.value)}
        >
          <option value="" disabled>
            Select a role
          </option>
          {roleOptions.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </Select>
      </Field>

      {mode === "edit" && (
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded-sm border border-ink accent-primary"
          />
          Active
        </label>
      )}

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
