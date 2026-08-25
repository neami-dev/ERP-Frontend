"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export type InventoryFormValues = {
  productId: string;
  warehouseId: string;
  quantity: string;
  notes: string;
};

type Option = { id: string; name: string };

// The backend no longer accepts an absolute quantity - `POST /inventories` and
// `PATCH /inventories/:id` are gone, replaced by `POST /stock-movements` with
// an ADJUSTMENT type that takes a delta. This form still asks for a target
// number (nicer to type than "how much did it change by"); the manager
// computes the delta before sending it.
export function InventoryForm({
  mode,
  initial,
  productLabel,
  warehouseLabel,
  currentOnHand,
  currentReserved,
  productOptions,
  warehouseOptions,
  onSubmit,
  onCancel,
}: {
  mode: "create" | "edit";
  initial?: InventoryFormValues;
  productLabel?: string;
  warehouseLabel?: string;
  currentOnHand?: number;
  currentReserved?: number;
  productOptions: Option[];
  warehouseOptions: Option[];
  onSubmit: (values: InventoryFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [productId, setProductId] = useState(initial?.productId ?? "");
  const [warehouseId, setWarehouseId] = useState(initial?.warehouseId ?? "");
  const [quantity, setQuantity] = useState(initial?.quantity ?? "0");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({ productId, warehouseId, quantity, notes });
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

          <Field label="Opening quantity on hand" htmlFor="quantity" required>
            <Input
              id="quantity"
              type="number"
              step="1"
              min="0"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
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

          <div className="grid grid-cols-2 gap-3">
            <Field label="Current on hand" htmlFor="currentOnHand">
              <Input
                id="currentOnHand"
                value={String(currentOnHand ?? 0)}
                disabled
                readOnly
              />
            </Field>
            <Field label="Current reserved" htmlFor="currentReserved">
              <Input
                id="currentReserved"
                value={String(currentReserved ?? 0)}
                disabled
                readOnly
              />
            </Field>
          </div>
          <p className="-mt-2 text-xs text-body-mid">
            Reserved stock changes when it&apos;s booked or released, not
            from here.
          </p>

          <Field label="New quantity on hand" htmlFor="quantity" required>
            <Input
              id="quantity"
              type="number"
              step="1"
              min="0"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </Field>
        </>
      )}

      <Field label="Notes" htmlFor="notes">
        <Textarea
          id="notes"
          rows={2}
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
