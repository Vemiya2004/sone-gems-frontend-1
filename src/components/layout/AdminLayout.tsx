import { useShop } from "@/lib/storeContact";
import { FactorSettings } from "@/components/auth/FactorPrompt";
import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useOrderAlerts } from "@/hooks/useOrderAlerts";
import { Bell, BellRing } from "lucide-react";
import { 
  LayoutDashboard, 
  ShoppingBag, 
  BarChart3, 
  PieChart, 
  Users, 
  MenuSquare, 
  Settings,
  LogOut,
  CalendarDays,
  BookOpen,
  Snowflake
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ADMIN_NAV_CONFIG } from "@/lib/adminNav";
import { MobileAdminRadialNav } from "@/components/layout/MobileAdminRadialNav";

const ICONS: Record<string, any> = {
  "/admin/dashboard": LayoutDashboard,
  "/admin/orders": ShoppingBag,
  "/admin/appointments": CalendarDays,
  "/admin/revenue": BarChart3,
  "/admin/analytics": PieChart,
  "/admin/staff": Users,
  "/admin/menu": MenuSquare,
  "/admin/reviews": BookOpen,
  "/admin/blogs": BookOpen,
  "/admin/season": Snowflake,
  "/admin/settings": Settings,
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const shop = useShop();
  const [location, setLocation] = useLocation();
  const { logout, user, permissions } = useAuth();
  const canViewOrders = user?.role === "admin" || permissions.includes("orders");
  const alerts = useOrderAlerts(canViewOrders ? user?.id : undefined);
  const isAdmin = user?.role === "admin";

  const badgeMap: Record<string, number> = {
    "/admin/appointments": alerts.appointments,
    "/admin/orders": alerts.count,
  };

  const handleLogout = () => {
    setLocation("/");
    setTimeout(() => logout(), 0);
  };

  const visibleNavItems = isAdmin
    ? ADMIN_NAV_CONFIG
    : ADMIN_NAV_CONFIG.filter((item) => permissions.includes(item.permission));

  const radialItems = visibleNavItems.map((item) => ({
    label: item.label,
    path: item.path,
    icon: ICONS[item.path] || LayoutDashboard,
    badge: badgeMap[item.path] || 0,
  }));

  const displayName = user?.name?.replace(/wijaya\s*gems/gi, "Sone Gems") || "Sone Gems Admin";

  const SidebarContent = () => (
    <>
      <div className="h-20 flex items-center px-6 border-b border-slate-800 shrink-0">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <span className="font-serif text-xl font-bold tracking-tight text-[#efd19b] break-all">{shop.name}</span>
        </Link>
      </div>
      
      <div className="p-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-amber-500 font-medium">
            {displayName.charAt(0) || "S"}
          </div>
          <div>
            <div className="font-medium text-sm text-slate-200">{displayName}</div>
            <div className="text-xs text-slate-500 capitalize">{user?.role}</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {visibleNavItems.map((item) => {
          const Icon = ICONS[item.path] || LayoutDashboard;
          const isActive = location === item.path || location.startsWith(item.path + "/");
          const badge = badgeMap[item.path] || 0;
          return (
            <Link key={item.path} href={item.path}>
              <span className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${
                isActive 
                  ? 'bg-white/10 text-[#efd19b]'
                  : 'text-emerald-50/75 hover:text-white hover:bg-white/10'
              }`}>
                <Icon className="h-5 w-5" />
                {item.label}
                {badge > 0 && (
                  <span className="ml-auto flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 shrink-0">
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-400 hover:text-red-400 hover:bg-red-400/10 px-3"
          onClick={handleLogout}
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex">
      <aside className="w-64 bg-[#062f29] border-r border-slate-800 hidden md:flex flex-col fixed inset-y-0">
        <SidebarContent />
      </aside>

      <main className="flex-1 md:ml-64 min-h-screen flex flex-col min-w-0">
        <header className="h-20 bg-slate-900/50 backdrop-blur border-b border-slate-800 sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/admin/dashboard" className="md:hidden font-serif text-lg font-bold text-[#efd19b] truncate max-w-28">
              {shop.name}
            </Link>
            <span className="md:hidden text-slate-700">/</span>
            <h2 className="text-lg font-medium text-slate-200 capitalize truncate">
              {location.split("/").pop()?.replace("-", " ") || "Dashboard"}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {canViewOrders && (
              <Link href="/admin/orders" className="relative grid size-10 place-items-center rounded-full hover:bg-slate-800"
                aria-label={alerts.count + " unread orders"} title={alerts.ready ? "Orders · Sound enabled" : "Click to enable order sound"}>
                {alerts.count ? <BellRing size={20} /> : <Bell size={20} />}
                <span aria-live="polite" className="absolute -top-0.5 right-0">
                  {alerts.count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">{alerts.count}</span>}
                </span>
              </Link>
            )}
            <Button variant="outline" size="sm" asChild className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
              <Link href="/">View Store</Link>
            </Button>
          </div>
        </header>
        <div className="p-4 md:p-8 pb-24 md:pb-8 overflow-x-auto flex-1">
          {!isAdmin && !permissions.includes("settings") && location === visibleNavItems[0]?.path && <FactorSettings />}
          {children}
        </div>
      </main>

      <MobileAdminRadialNav
        items={radialItems}
        currentPath={location}
        onLogout={handleLogout}
      />
    </div>
  );
}
