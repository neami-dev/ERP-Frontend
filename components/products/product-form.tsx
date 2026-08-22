"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";

export type ProductFormValues = {
  name: string;
  sku: string;
  sellingPrice: string;
  purchasePrice: string;
  description: string;
  categoryId: string;
};

export function ProductForm({
  initial,
  categoryOptions,
  onSubmit,
  onCancel,
}: {
  initial?: ProductFormValues;
  categoryOptions: { id: string; name: string }[];
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [sellingPrice, setSellingPrice] = useState(
    initial?.sellingPrice ?? "",
  );
  const [purchasePrice, setPurchasePrice] = useState(
    initial?.purchasePrice ?? "",
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({
        name,
        sku,
        sellingPrice,
        purchasePrice,
        description,
        categoryId,
      });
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
          maxLength={255}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>

      <Field label="SKU" htmlFor="sku" required>
        <Input
          id="sku"
          required
          maxLength={50}
          value={sku}
          onChange={(e) => setSku(e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Selling price" htmlFor="sellingPrice" required>
          <Input
            id="sellingPrice"
            type="number"
            step="0.01"
            min="0"
            required
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
          />
        </Field>
        <Field label="Purchase price" htmlFor="purchasePrice" required>
          <Input
            id="purchasePrice"
            type="number"
            step="0.01"
            min="0"
            required
            value={purchasePrice}
            onChange={(e) => setPurchasePrice(e.target.value)}
          />
        </Field>
      </div>

      <Field label="Category" htmlFor="categoryId">
        <Select
          id="categoryId"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">None</option>
          {categoryOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Description" htmlFor="description">
        <Textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
