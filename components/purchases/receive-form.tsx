"use client";

import { useState, type FormEvent } from "react";
import { Field, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export function ReceiveForm({
  warehouseOptions,
  onSubmit,
  onCancel,
}: {
  warehouseOptions: { id: string; name: string }[];
  onSubmit: (warehouseId: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [warehouseId, setWarehouseId] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit(warehouseId);
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormError error={error} />
      <p className="text-sm text-zinc-500">
        This adds every item on this order to the chosen warehouse&apos;s stock.
      </p>

      <Field label="Warehouse" htmlFor="warehouseId" required>
        <Select
          id="warehouseId"
          required
          value={warehouseId}
          onChange={(e) => setWarehouseId(e.target.value)}
        >
          <option value="" disabled>
            Select a warehouse
          </option>
          {warehouseOptions.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </Select>
      </Field>

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Receiving..." : "Receive"}
        </Button>
      </div>
    </form>
  );
}
