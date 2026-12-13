import { closeSession } from "@/lib/sessionFetch";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { User, UserRole } from "@/api-client";
import { useSession } from "./useSession";
import { queryClient } from "@/lib/queryClient";

interface AuthContextType {
  user: User | null;
  token: string | null;
  permissions: string[];
  login: (token: string, user: User) => void;
  logout: () => void;
  isAdmin: boolean;
  isStaff: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function sanitizeUser(u: User | null): User | null {
  if (!u) return null;
  if (u.role === UserRole.customer) return u;
  const name = u.name ? u.name.replace(/wijaya\s*gems/gi, "Sone Gems") : u.name;
  const email =
    u.email && /wijayagems/i.test(u.email) ? "admin@sonegems.store" : u.email;
  return { ...u, name, email };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("wg_user");
    return saved ? sanitizeUser(JSON.parse(saved)) : null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("wg_session");
  });

  const [permissions, setPermissions] = useState<string[]>(() => {
    const saved = localStorage.getItem("wg_permissions");
    return saved ? JSON.parse(saved) : [];
  });

  const login = (newToken: string, newUser: User) => {
    if (!newToken.startsWith("web.")) throw new Error("Please reload to sign in.");
    const cleanUser = sanitizeUser(newUser) as User;
    setToken(newToken);
    setUser(cleanUser);
    const perms = (cleanUser as any)?.permissions || [];
    setPermissions(perms);
    localStorage.setItem("wg_session", newToken);
    localStorage.setItem("wg_user", JSON.stringify(cleanUser));
    localStorage.setItem("wg_permissions", JSON.stringify(perms));
  };

  const logout = useCallback(() => {
    const marker = localStorage.getItem("wg_session");
    if (marker) closeSession(marker);
    queryClient.clear();
    setToken(null);
    setUser(null);
    setPermissions([]);
    localStorage.removeItem("wg_session");
    localStorage.removeItem("wg_user");
    localStorage.removeItem("wg_permissions");
  }, []);

  const replaceToken = useCallback((next: string) => {
    localStorage.setItem("wg_session", next);
    setToken(next);
  }, []);
  const expire = useCallback(() => {
    logout();
    if (window.location.pathname.startsWith("/profile")) window.location.replace("/auth");
  }, [logout]);
  const warning = useSession(token, replaceToken, expire);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== "wg_session" && event.key !== null) return;
      const next = localStorage.getItem("wg_session");
      const saved = localStorage.getItem("wg_user");
      const updated = saved ? sanitizeUser(JSON.parse(saved)) : null;
      if (!next || !updated || updated.id !== user?.id || updated.role !== user?.role) {
        queryClient.clear();
        window.location.reload();
        return;
      }
      setToken(next);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [user?.id, user?.role]);

  useEffect(() => {
    const expired = expire;
    window.addEventListener("session-expired", expired);
    return () => window.removeEventListener("session-expired", expired);
  }, [expire]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        permissions,
        login,
        logout,
        isAdmin: user?.role === UserRole.admin,
        isStaff: user?.role === UserRole.staff || user?.role === UserRole.admin,
        isAuthenticated: !!token && !!user,
      }}
    >
      {warning && (
        <div role="alert" className="fixed inset-x-0 top-0 z-[9999] bg-amber-200 p-3 text-center text-sm font-medium text-slate-950">
          {warning}
        </div>
      )}
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;

}


