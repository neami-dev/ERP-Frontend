"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { LockKey, PencilSimple as Pencil } from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { isForbidden } from "@/lib/api/error";
import type { components } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/auth-context";
import { setStoredUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { CompanyForm, type CompanyFormValues } from "./company-form";
import { CompanyLogo } from "./company-logo";

type Company = components["schemas"]["Company"];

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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-mute py-3 last:border-0 sm:flex-row sm:items-center sm:gap-4">
      <span className="w-32 shrink-0 text-sm text-body">{label}</span>
      <span className="text-sm text-ink">{value || "—"}</span>
    </div>
  );
}

export function CompanyManager() {
  const { user } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, startLoad] = useTransition();
  const [forbidden, setForbidden] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const load = useCallback(() => {
    startLoad(async () => {
      const { data, error } = await api.GET("/companies/me");
      if (data) setCompany(data);
      setForbidden(isForbidden(error));
    });
  }, [startLoad]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleEdit(values: CompanyFormValues) {
    if (!company) return;
    const { data, error } = await api.PATCH("/companies/{id}", {
      params: { path: { id: company.id } },
      body: {
        name: values.name,
        email: values.email || undefined,
        phone: values.phone || undefined,
        address: values.address || undefined,
        ice: values.ice || null,
        taxId: values.taxId || null,
        rcNumber: values.rcNumber || null,
        rcCity: values.rcCity || null,
        cnss: values.cnss || null,
        patente: values.patente || null,
        defaultCurrency: values.defaultCurrency,
        fiscalYearStartMonth: values.fiscalYearStartMonth,
      },
    });
    if (error) throw error;
    setShowEdit(false);
    setCompany(data);
    // Keep the topbar's company name in sync without waiting for re-login.
    if (user) setStoredUser({ ...user, companyName: data.name });
    toast.success("Company updated");
  }

  if (isLoading && !company) {
    return <LoadingState />;
  }

  if (forbidden) {
    return (
      <EmptyState
        icon={LockKey}
        title="Access restricted"
        description="You don't have permission to view this."
      />
    );
  }

  if (!company) {
    return null;
  }

  return (
    <div>
      <PageHeader
        title="Company"
        action={
          <Button variant="secondary" onClick={() => setShowEdit(true)}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        }
      />

      <div className="max-w-xl rounded-md border border-mute bg-canvas p-6">
        <CompanyLogo company={company} onChanged={load} />
        <div className="mt-4 border-t border-mute pt-1">
          <Row label="Name" value={company.name} />
          <Row label="Email" value={company.email ?? ""} />
          <Row label="Phone" value={company.phone ?? ""} />
          <Row label="Address" value={company.address ?? ""} />
        </div>

        <p className="mb-1 mt-4 text-xs font-medium uppercase tracking-[1px] text-body-mid">
          Legal identifiers
        </p>
        <Row label="ICE" value={company.ice ?? ""} />
        <Row label="Tax ID (IF)" value={company.taxId ?? ""} />
        <Row
          label="RC"
          value={
            company.rcNumber
              ? `${company.rcNumber}${company.rcCity ? ` – ${company.rcCity}` : ""}`
              : ""
          }
        />
        <Row label="CNSS" value={company.cnss ?? ""} />
        <Row label="Patente" value={company.patente ?? ""} />

        <p className="mb-1 mt-4 text-xs font-medium uppercase tracking-[1px] text-body-mid">
          Settings
        </p>
        <Row label="Default currency" value={company.defaultCurrency} />
        <Row
          label="Fiscal year starts"
          value={MONTHS[company.fiscalYearStartMonth - 1] ?? ""}
        />
      </div>

      {showEdit && (
        <Modal title="Edit company" onClose={() => setShowEdit(false)}>
          <CompanyForm
            initial={{
              name: company.name,
              email: company.email ?? "",
              phone: company.phone ?? "",
              address: company.address ?? "",
              ice: company.ice ?? "",
              taxId: company.taxId ?? "",
              rcNumber: company.rcNumber ?? "",
              rcCity: company.rcCity ?? "",
              cnss: company.cnss ?? "",
              patente: company.patente ?? "",
              defaultCurrency:
                company.defaultCurrency as CompanyFormValues["defaultCurrency"],
              fiscalYearStartMonth: company.fiscalYearStartMonth,
            }}
            onSubmit={handleEdit}
            onCancel={() => setShowEdit(false)}
          />
        </Modal>
      )}
    </div>
  );
}
