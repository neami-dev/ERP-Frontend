"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export type CompanyFormValues = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export function CompanyForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial: CompanyFormValues;
  onSubmit: (values: CompanyFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);
  const [address, setAddress] = useState(initial.address);
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({ name, email, phone, address });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormError error={error} />

      <Field label="Name" htmlFor="name" required>
        <Input
          id="name"
          required
          maxLength={150}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>

      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>

      <Field label="Phone" htmlFor="phone">
        <Input
          id="phone"
          maxLength={30}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Field>

      <Field label="Address" htmlFor="address">
        <Textarea
          id="address"
          rows={2}
          maxLength={255}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </Field>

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
