"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export type InventoryFormValues = {
  productId: string;
  warehouseId: string;
  quantityOnHand: string;
  quantityReserved: string;
};

type Option = { id: string; name: string };

export function InventoryForm({
  mode,
  initial,
  productLabel,
  warehouseLabel,
  productOptions,
  warehouseOptions,
  onSubmit,
  onCancel,
}: {
  mode: "create" | "edit";
  initial?: InventoryFormValues;
  productLabel?: string;
  warehouseLabel?: string;
  productOptions: Option[];
  warehouseOptions: Option[];
  onSubmit: (values: InventoryFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [productId, setProductId] = useState(initial?.productId ?? "");
  const [warehouseId, setWarehouseId] = useState(initial?.warehouseId ?? "");
  const [quantityOnHand, setQuantityOnHand] = useState(
    initial?.quantityOnHand ?? "0",
  );
  const [quantityReserved, setQuantityReserved] = useState(
    initial?.quantityReserved ?? "0",
  );
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({ productId, warehouseId, quantityOnHand, quantityReserved });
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
        <>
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
        </>
      ) : (
        <>
          <Field label="Product" htmlFor="productLabel">
            <Input id="productLabel" value={productLabel} disabled readOnly />
          </Field>
          <Field label="Warehouse" htmlFor="warehouseLabel">
            <Input
              id="warehouseLabel"
              value={warehouseLabel}
              disabled
              readOnly
            />
          </Field>
        </>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantity on hand" htmlFor="quantityOnHand" required>
          <Input
            id="quantityOnHand"
            type="number"
            step="1"
            min="0"
            required
            value={quantityOnHand}
            onChange={(e) => setQuantityOnHand(e.target.value)}
          />
        </Field>
        <Field label="Quantity reserved" htmlFor="quantityReserved" required>
          <Input
            id="quantityReserved"
            type="number"
            step="1"
            min="0"
            required
            value={quantityReserved}
            onChange={(e) => setQuantityReserved(e.target.value)}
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
