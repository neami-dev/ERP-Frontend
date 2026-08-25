export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName?: string;
  companyId: string;
  companyName: string;
  roleId: string;
};

const USER_KEY = "erp_user";

function readUserFromStorage(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

// A tiny external store so React can read the logged-in user with
// useSyncExternalStore instead of copying it into useState via an effect.
type Listener = () => void;
const listeners = new Set<Listener>();
let cachedUser = readUserFromStorage();

export function subscribeUser(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getUserSnapshot(): AuthUser | null {
  return cachedUser;
}

export function getUserServerSnapshot(): AuthUser | null {
  return null;
}

export function setStoredUser(user: AuthUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  cachedUser = user;
  listeners.forEach((listener) => listener());
}

export function clearStoredUser() {
  localStorage.removeItem(USER_KEY);
  cachedUser = null;
  listeners.forEach((listener) => listener());
}
