import createClient from "openapi-fetch";
import type { paths } from "./types";
import { getToken, clearToken } from "@/lib/auth/token";
import { clearStoredUser } from "@/lib/auth/session";

export const baseUrl = process.env.NEXT_PUBLIC_API_URL;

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
  onResponse({ request, response }) {
    // A 401 from login/signup itself is "wrong password", not "session
    // expired" - that has to stay on the form as an inline error, not bounce
    // the user to /login before they even get in.
    const isAuthAttempt =
      request.url.includes("/auth/login") ||
      request.url.includes("/auth/signup");
    if (response.status === 401 && !isAuthAttempt) {
      clearToken();
      clearStoredUser();
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
      ) {
        window.location.assign("/login");
      }
    }
    return response;
  },
});
