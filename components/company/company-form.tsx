"use client";

import { useState, type FormEvent } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";
import type { components } from "@/lib/api/types";

type Currency = NonNullable<
  components["schemas"]["UpdateCompanyDto"]["defaultCurrency"]
>;

const CURRENCIES: Currency[] = [
  "MAD",
  "EUR",
  "USD",
  "GBP",
  "CHF",
  "CAD",
  "AED",
  "SAR",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export type CompanyFormValues = {
  name: string;
  email: string;
  phone: string;
  address: string;
  ice: string;
  taxId: string;
  rcNumber: string;
  rcCity: string;
  cnss: string;
  patente: string;
  defaultCurrency: Currency;
  fiscalYearStartMonth: number;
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
  const [ice, setIce] = useState(initial.ice);
  const [taxId, setTaxId] = useState(initial.taxId);
  const [rcNumber, setRcNumber] = useState(initial.rcNumber);
  const [rcCity, setRcCity] = useState(initial.rcCity);
  const [cnss, setCnss] = useState(initial.cnss);
  const [patente, setPatente] = useState(initial.patente);
  const [defaultCurrency, setDefaultCurrency] = useState(
    initial.defaultCurrency,
  );
  const [fiscalYearStartMonth, setFiscalYearStartMonth] = useState(
    initial.fiscalYearStartMonth,
  );
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit({
        name,
        email,
        phone,
        address,
        ice,
        taxId,
        rcNumber,
        rcCity,
        cnss,
        patente,
        defaultCurrency,
        fiscalYearStartMonth,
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

      <div className="border-t border-mute pt-4">
        <p className="mb-3 text-xs font-medium uppercase tracking-[1px] text-body-mid">
          Legal identifiers
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="ICE" htmlFor="ice">
            <Input
              id="ice"
              value={ice}
              onChange={(e) => setIce(e.target.value)}
              placeholder="15 digits"
            />
          </Field>
          <Field label="Tax ID (IF)" htmlFor="taxId">
            <Input
              id="taxId"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
            />
          </Field>
          <Field label="RC number" htmlFor="rcNumber">
            <Input
              id="rcNumber"
              value={rcNumber}
              onChange={(e) => setRcNumber(e.target.value)}
            />
          </Field>
          <Field label="RC city" htmlFor="rcCity">
            <Input
              id="rcCity"
              value={rcCity}
              onChange={(e) => setRcCity(e.target.value)}
            />
          </Field>
          <Field label="CNSS" htmlFor="cnss">
            <Input
              id="cnss"
              value={cnss}
              onChange={(e) => setCnss(e.target.value)}
            />
          </Field>
          <Field label="Patente" htmlFor="patente">
            <Input
              id="patente"
              value={patente}
              onChange={(e) => setPatente(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="border-t border-mute pt-4">
        <p className="mb-3 text-xs font-medium uppercase tracking-[1px] text-body-mid">
          Settings
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Default currency" htmlFor="defaultCurrency" required>
            <Select
              id="defaultCurrency"
              required
              value={defaultCurrency}
              onChange={(e) =>
                setDefaultCurrency(e.target.value as Currency)
              }
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label="Fiscal year starts"
            htmlFor="fiscalYearStartMonth"
            required
          >
            <Select
              id="fiscalYearStartMonth"
              required
              value={fiscalYearStartMonth}
              onChange={(e) =>
                setFiscalYearStartMonth(Number(e.target.value))
              }
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <p className="mt-2 text-xs text-body-mid">
          Currency relabels every document without converting amounts. The
          fiscal year affects reporting periods only — document numbers still
          use the calendar year.
        </p>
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
