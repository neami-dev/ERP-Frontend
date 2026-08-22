"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { PencilSimple as Pencil } from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/auth-context";
import { setStoredUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { Modal } from "@/components/ui/modal";
import { CompanyForm, type CompanyFormValues } from "./company-form";

type Company = components["schemas"]["Company"];

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-zinc-100 py-3 last:border-0 sm:flex-row sm:items-center sm:gap-4">
      <span className="w-32 shrink-0 text-sm text-zinc-500">{label}</span>
      <span className="text-sm text-zinc-900">{value || "—"}</span>
    </div>
  );
}

export function CompanyManager() {
  const { user } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, startLoad] = useTransition();
  const [showEdit, setShowEdit] = useState(false);

  const load = useCallback(() => {
    startLoad(async () => {
      const { data } = await api.GET("/companies/me");
      if (data) setCompany(data);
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

      <div className="max-w-xl rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <Row label="Name" value={company.name} />
        <Row label="Email" value={company.email ?? ""} />
        <Row label="Phone" value={company.phone ?? ""} />
        <Row label="Address" value={company.address ?? ""} />
      </div>

      {showEdit && (
        <Modal title="Edit company" onClose={() => setShowEdit(false)}>
          <CompanyForm
            initial={{
              name: company.name,
              email: company.email ?? "",
              phone: company.phone ?? "",
              address: company.address ?? "",
            }}
            onSubmit={handleEdit}
            onCancel={() => setShowEdit(false)}
          />
        </Modal>
      )}
    </div>
  );
}
