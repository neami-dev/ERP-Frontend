"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { setToken, clearToken } from "@/lib/auth/token";
import {
  subscribeUser,
  getUserSnapshot,
  getUserServerSnapshot,
  setStoredUser,
  clearStoredUser,
  type AuthUser,
} from "@/lib/auth/session";

export type SignupInput = {
  companyName: string;
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (input: SignupInput) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// The signup response includes the new company's name, but login doesn't
// (the backend only returns it "where the company was just created").
// Fetch it once so the topbar has something to show after a normal login.
async function withCompanyName(user: AuthUser): Promise<AuthUser> {
  if (user.companyName) return user;
  const { data } = await api.GET("/companies/me");
  if (!data?.name) return user;
  const updated = { ...user, companyName: data.name };
  setStoredUser(updated);
  return updated;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(
    subscribeUser,
    getUserSnapshot,
    getUserServerSnapshot,
  );
  const router = useRouter();

  async function login(email: string, password: string) {
    const { data, error } = await api.POST("/auth/login", {
      body: { email, password },
    });
    if (error) throw error;

    setToken(data.access_token);
    setStoredUser(data.user);
    router.push("/");
    withCompanyName(data.user).then(setStoredUser);
  }

  async function signup(input: SignupInput) {
    const { data, error } = await api.POST("/auth/signup", {
      body: input,
    });
    if (error) throw error;

    setToken(data.access_token);
    setStoredUser(data.user);
    router.push("/");
  }

  function logout() {
    clearToken();
    clearStoredUser();
    router.push("/login");
  }

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
