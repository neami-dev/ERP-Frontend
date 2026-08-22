"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export type PurchaseItemFormValues = {
  productId: string;
  quantity: string;
  unitCost: string;
};

export function PurchaseItemForm({
  mode,
  initial,
  productLabel,
  productOptions,
  onSubmit,
  onCancel,
}: {
  mode: "create" | "edit";
  initial?: PurchaseItemFormValues;
  productLabel?: string;
  productOptions: { id: string; name: string }[];
  onSubmit: (values: PurchaseItemFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [productId, setProductId] = useState(initial?.productId ?? "");
  const [quantity, setQuantity] = useState(initial?.quantity ?? "1");
  const [unitCost, setUnitCost] = useState(initial?.unitCost ?? "");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({ productId, quantity, unitCost });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormError error={error} />

      {mode === "create" ? (
        <Field label="Product" htmlFor="productId" required>
          <Select
            id="productId"
            required
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
          >
            <option value="" disabled>
              Select a product
            </option>
            {productOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
      ) : (
        <Field label="Product" htmlFor="productLabel">
          <Input id="productLabel" value={productLabel} disabled readOnly />
        </Field>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantity" htmlFor="quantity" required>
          <Input
            id="quantity"
            type="number"
            step="1"
            min="1"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </Field>
        <Field label="Unit cost" htmlFor="unitCost" required>
          <Input
            id="unitCost"
            type="number"
            step="0.01"
            min="0"
            required
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
          />
        </Field>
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
