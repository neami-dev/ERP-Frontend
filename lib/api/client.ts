import createClient from "openapi-fetch";
import type { paths } from "./types";
import { getToken } from "@/lib/auth/token";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

if (!baseUrl) {
  throw new Error("NEXT_PUBLIC_API_URL is not set. Check your .env.local file.");
}

export const api = createClient<paths>({ baseUrl });

api.use({
  onRequest({ request }) {
    const token = getToken();
    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }
    return request;
  },
});
