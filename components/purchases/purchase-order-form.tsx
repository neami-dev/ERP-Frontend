"use client";

import { useState, type FormEvent } from "react";
import { Field, Textarea, Select, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export type PurchaseOrderFormValues = {
  supplierId: string;
  expectedDate: string;
  notes: string;
};

export function PurchaseOrderForm({
  initial,
  supplierOptions,
  onSubmit,
  onCancel,
}: {
  initial?: PurchaseOrderFormValues;
  supplierOptions: { id: string; name: string }[];
  onSubmit: (values: PurchaseOrderFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [supplierId, setSupplierId] = useState(initial?.supplierId ?? "");
  const [expectedDate, setExpectedDate] = useState(
    initial?.expectedDate ?? "",
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({ supplierId, expectedDate, notes });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormError error={error} />

      <Field label="Supplier" htmlFor="supplierId" required>
        <Select
          id="supplierId"
          required
          value={supplierId}
          onChange={(e) => setSupplierId(e.target.value)}
        >
          <option value="" disabled>
            Select a supplier
          </option>
          {supplierOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Expected date" htmlFor="expectedDate">
        <Input
          id="expectedDate"
          type="date"
          value={expectedDate}
          onChange={(e) => setExpectedDate(e.target.value)}
        />
      </Field>

      <Field label="Notes" htmlFor="notes">
        <Textarea
          id="notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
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
