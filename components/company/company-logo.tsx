"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Image as ImageIcon, Trash as Trash2 } from "@phosphor-icons/react";
import { api } from "@/lib/api/client";
import { getErrorMessage } from "@/lib/api/error";
import { uploadCompanyLogo, fetchCompanyLogoBlob } from "@/lib/api/logo";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/form-error";
import type { components } from "@/lib/api/types";

type Company = components["schemas"]["Company"];

export function CompanyLogo({
  company,
  onChanged,
}: {
  company: Company;
  onChanged: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasLogo = !!company.logo;

  useEffect(() => {
    if (!hasLogo) return;
    let objectUrl: string | null = null;
    let cancelled = false;

    fetchCompanyLogoBlob()
      .then((blob) => {
        if (cancelled || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => {
        // The metadata says a logo exists but the bytes couldn't be
        // fetched - fall back to the placeholder rather than block the
        // rest of the page on it.
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
    // Re-fetch whenever the logo's own metadata changes (upload/remove), not
    // on every unrelated company field edit.
  }, [hasLogo, company.logo?.updatedAt]);

  // Gated on `hasLogo` rather than cleared eagerly: after a removal, this
  // just stops rendering the (possibly still-set) object URL instead of
  // needing a synchronous setState in the effect above to null it out.
  const displayUrl = hasLogo ? url : null;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setPending(true);
    try {
      await uploadCompanyLogo(file);
      toast.success("Logo updated");
      onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  }

  async function handleRemove() {
    if (!confirm("Remove the company logo?")) return;
    const { error } = await api.DELETE("/companies/me/logo");
    if (error) {
      toast.error(getErrorMessage(error));
      return;
    }
    toast.success("Logo removed");
    onChanged();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-mute bg-canvas-soft">
          {displayUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayUrl}
              alt={`${company.name} logo`}
              className="h-full w-full object-contain"
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-mute" />
          )}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() => fileInputRef.current?.click()}
          >
            {pending
              ? "Uploading..."
              : displayUrl
                ? "Replace logo"
                : "Upload logo"}
          </Button>
          {displayUrl && (
            <Button type="button" variant="ghost" onClick={handleRemove}>
              <Trash2 className="h-4 w-4" />
              Remove
            </Button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      <FormError error={error} />
      <p className="text-xs text-body-mid">PNG, JPEG or WebP, up to 512 KB.</p>
    </div>
  );
}
