import { api, baseUrl } from "@/lib/api/client";
import { getToken } from "@/lib/auth/token";

const MAX_LOGO_BYTES = 512 * 1024;

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      // "data:image/png;base64,AAAA..." - the API wants just the payload.
      const result = reader.result as string;
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadCompanyLogo(file: File) {
  if (file.size > MAX_LOGO_BYTES) {
    throw { message: "Logo must be at most 512 KB." };
  }
  const data = await readAsBase64(file);
  const { data: logo, error } = await api.PUT("/companies/me/logo", {
    body: {
      contentType: file.type as "image/png" | "image/jpeg" | "image/webp",
      data,
    },
  });
  if (error) throw error;
  return logo;
}

// `<img src>` can't carry an Authorization header, and this route needs one -
// so the download goes through a plain fetch and comes back as a blob the
// caller turns into an object URL, instead of a normal openapi-fetch call.
export async function fetchCompanyLogoBlob(): Promise<Blob | null> {
  const token = getToken();
  if (!token) return null;
  const res = await fetch(`${baseUrl}/companies/me/logo`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw { message: "Could not load the company logo." };
  }
  return res.blob();
}
