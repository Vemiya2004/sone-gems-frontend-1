import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Heart, LogOut, User, ShoppingBag, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getFirstAllowedAdminPath } from "@/lib/adminNav";

interface ProfileLayoutProps {
  children: React.ReactNode;
}

export function ProfileLayout({ children }: ProfileLayoutProps) {
  const [location, setLocation] = useLocation();
  const { user, logout, isStaff, isAdmin, permissions } = useAuth();
  const adminHomePath = getFirstAllowedAdminPath(isAdmin, permissions);

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const navItems = [
    { label: "Profile", path: "/profile", icon: User },
    { label: "My Orders", path: "/profile/orders", icon: ShoppingBag },
    { label: "Wishlist", path: "/wishlist", icon: Heart },
  ];

  return (
    <div className="account-page mx-auto min-h-[65vh] max-w-[1340px] px-4 py-7 md:px-10 md:py-12 [overflow-wrap:anywhere]">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-4xl text-primary md:text-5xl">My account</h1>
          <Button variant="ghost" className="text-stone-600 hover:text-destructive" onClick={handleLogout}><LogOut size={16}/>Log out</Button>
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[265px_minmax(0,1fr)] lg:gap-9">
          <div className="min-w-0 border bg-white lg:sticky lg:top-28">
              <div className="flex items-center gap-3 bg-primary p-4 text-white lg:flex-col lg:px-5 lg:py-8 lg:text-center">
                <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border border-[#e5c78c] font-serif text-3xl text-[#f4dbab] lg:size-16">{user?.name?.charAt(0) || "U"}</span>
                <div className="min-w-0">
                  <p className="font-serif text-2xl font-semibold leading-tight">{user?.name}</p>
                  <p className="mt-1 text-xs leading-5 text-white/80">{user?.email}</p>
                </div>
              </div>
              <nav aria-label="My account" className="grid grid-cols-3 gap-1 p-1 lg:grid-cols-1 lg:p-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.path || (item.path === "/profile/orders" && location.startsWith("/profile/orders/"));
                  return (
                    <Link key={item.path} href={item.path} aria-current={isActive?"page":undefined}>
                      <span className={`flex flex-col items-center gap-1 py-3 text-xs sm:text-sm lg:flex-row lg:gap-3 lg:px-4 transition-colors ${isActive ? 'bg-[#f3efe5] text-primary font-semibold' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
                        <Icon className="h-5 w-5" />
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
                {isStaff && (
                  <Link className="col-span-full" href={adminHomePath}>
                    <span className="flex items-center gap-3 px-4 py-3 rounded-md transition-colors text-primary hover:bg-primary/10 font-medium">
                      <LayoutDashboard className="h-5 w-5" />
                      Admin Dashboard
                    </span>
                  </Link>
                )}

              </nav>
          </div>

          {/* Main Content */}
          <div className="min-w-0">
            {children}
          </div>
        </div>
    </div>
  );
}
