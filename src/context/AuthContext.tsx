import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "@/api-client";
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
    return localStorage.getItem("wg_token");
  });

  const [permissions, setPermissions] = useState<string[]>(() => {
    const saved = localStorage.getItem("wg_permissions");
    return saved ? JSON.parse(saved) : [];
  });

  const login = (newToken: string, newUser: User) => {
    const cleanUser = sanitizeUser(newUser) as User;
    setToken(newToken);
    setUser(cleanUser);
    const perms = (cleanUser as any)?.permissions || [];
    setPermissions(perms);
    localStorage.setItem("wg_token", newToken);
    localStorage.setItem("wg_user", JSON.stringify(cleanUser));
    localStorage.setItem("wg_permissions", JSON.stringify(perms));
  };

  const logout = () => {
    queryClient.clear();
    setToken(null);
    setUser(null);
    setPermissions([]);
    localStorage.removeItem("wg_token");
    localStorage.removeItem("wg_user");
    localStorage.removeItem("wg_permissions");
  };

  useEffect(() => {
    const expired = () => logout();
    window.addEventListener("admin-session-expired", expired);
    return () => window.removeEventListener("admin-session-expired", expired);
  }, []);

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


