import { createContext, useContext, useState, useEffect, useCallback } from "react";

export type UserRole = "owner" | "admin" | "reader";

export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = "grapevine_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [isLoading, setIsLoading] = useState(true);

  const apiFetch = useCallback(async (path: string, opts?: RequestInit) => {
    const t = localStorage.getItem(TOKEN_KEY);
    return fetch(`/api${path}`, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(t ? { Authorization: `Bearer ${t}` } : {}),
        ...opts?.headers,
      },
    });
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) { setIsLoading(false); return; }
    apiFetch("/auth/me").then(async (res) => {
      if (res.ok) {
        const u = await res.json();
        setUser(u);
        setToken(stored);
      } else {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      }
    }).catch(() => {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }).finally(() => setIsLoading(false));
  }, [apiFetch]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Invalid credentials");
    }
    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  }, [apiFetch]);

  const logout = useCallback(async () => {
    const t = localStorage.getItem(TOKEN_KEY);
    if (t) {
      await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, [apiFetch]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function useAuthFetch() {
  const { token } = useAuth();
  return useCallback(async (path: string, opts?: RequestInit) => {
    return fetch(`/api${path}`, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opts?.headers,
      },
    });
  }, [token]);
}
