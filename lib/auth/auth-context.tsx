"use client";

import {
  createContext,
  useContext,
  useEffect,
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(
    subscribeUser,
    getUserSnapshot,
    getUserServerSnapshot,
  );
  const router = useRouter();

  // A role reassignment or a name/company change made elsewhere only shows up
  // here once we ask again - `GET /auth/profile` needs no permission beyond
  // being logged in, so this is safe to run for every user on every load.
  useEffect(() => {
    if (!user) return;
    api.GET("/auth/profile").then(({ data }) => {
      if (data) setStoredUser(data);
    });
    // Only ever needs to run once per login, not on every `user` update this
    // effect itself causes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(email: string, password: string) {
    const { data, error } = await api.POST("/auth/login", {
      body: { email, password },
    });
    if (error) throw error;

    setToken(data.access_token);
    setStoredUser(data.user);
    router.push("/");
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
