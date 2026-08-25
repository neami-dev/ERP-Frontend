"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";
import type { components } from "@/lib/api/types";

type MovementType = components["schemas"]["CreateStockMovementDto"]["type"];
type ReferenceType =
  components["schemas"]["CreateStockMovementDto"]["referenceType"];

export type StockMovementFormValues = {
  productId: string;
  warehouseId: string;
  type: MovementType;
  quantity: string;
  unitCost: string;
  referenceType: ReferenceType;
  referenceId: string;
  fromReservation: boolean;
  notes: string;
};

type Option = { id: string; name: string };

const MOVEMENT_TYPES: MovementType[] = [
  "IN",
  "OUT",
  "RESERVE",
  "RELEASE",
  "ADJUSTMENT",
];
const REFERENCE_TYPES: ReferenceType[] = [
  "PURCHASE_ORDER",
  "SALES_ORDER",
  "RETURN",
  "ADJUSTMENT",
];

export function StockMovementForm({
  productOptions,
  warehouseOptions,
  onSubmit,
  onCancel,
}: {
  productOptions: Option[];
  warehouseOptions: Option[];
  onSubmit: (values: StockMovementFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [productId, setProductId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [type, setType] = useState<MovementType>("IN");
  const [quantity, setQuantity] = useState("1");
  const [unitCost, setUnitCost] = useState("");
  const [referenceType, setReferenceType] =
    useState<ReferenceType>("PURCHASE_ORDER");
  const [referenceId, setReferenceId] = useState("");
  const [fromReservation, setFromReservation] = useState(false);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  const isAdjustment = type === "ADJUSTMENT";
  const isOut = type === "OUT";
  // Keyed off the movement `type`, not `referenceType`: the backend only
  // waives referenceId for an ADJUSTMENT movement (a manual correction with
  // no source document) - every other movement type requires one regardless
  // of which reference type is picked.
  const referenceIdRequired = !isAdjustment;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({
        productId,
        warehouseId,
        type,
        quantity,
        unitCost,
        referenceType,
        referenceId,
        fromReservation: isOut && fromReservation,
        notes,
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

      <Field label="Type" htmlFor="type" required>
        <Select
          id="type"
          required
          value={type}
          onChange={(e) => setType(e.target.value as MovementType)}
        >
          {MOVEMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </Field>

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

      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantity" htmlFor="quantity" required>
          <Input
            id="quantity"
            type="number"
            step="1"
            min={isAdjustment ? undefined : "1"}
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </Field>
        {type === "IN" && (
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
        )}
      </div>

      {isOut && (
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={fromReservation}
            onChange={(e) => setFromReservation(e.target.checked)}
            className="h-4 w-4 rounded-sm border border-ink accent-primary"
          />
          Collecting a reservation (lowers reserved stock too, not just on
          hand)
        </label>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Reference type" htmlFor="referenceType" required>
          <Select
            id="referenceType"
            required
            value={referenceType}
            onChange={(e) =>
              setReferenceType(e.target.value as ReferenceType)
            }
          >
            {REFERENCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </Field>
        {referenceIdRequired && (
          <Field label="Reference ID" htmlFor="referenceId" required>
            <Input
              id="referenceId"
              required
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="Source document UUID"
            />
          </Field>
        )}
      </div>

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
          {pending ? "Recording..." : "Record movement"}
        </Button>
      </div>
    </form>
  );
}
