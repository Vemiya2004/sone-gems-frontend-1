import { ShippingRates } from "./ShippingRates";
import { StoreEditor } from "./StoreEditor";
import { ActivityLog } from "./ActivityLog";
import { FactorSettings } from "@/components/auth/FactorPrompt";
import React, { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";

export default function AdminSettings() {
  const { logout, isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    return document.documentElement.classList.contains("dark");
  });

  const toggleDarkMode = (checked: boolean) => {
    setIsDarkMode(checked);
    if (checked) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleLogout = () => {
    setLocation("/");
    setTimeout(() => logout(), 0);
  };

  return (
    <AdminLayout>
      <div className="sr-only">
        <h1 className="text-2xl font-bold text-slate-100">Settings</h1>
      </div>

      {isAdmin && <><StoreEditor /><ShippingRates /></>}
      <div className="grid xl:grid-cols-2 gap-6">
        <FactorSettings />
        {isAdmin && <ActivityLog />}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100">Appearance</CardTitle>
            <CardDescription className="text-slate-400">Manage how the admin portal looks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-slate-200">Dark Mode</Label>
                <p className="text-sm text-slate-500">Toggle dark mode for the admin interface.</p>
              </div>
              <Switch checked={isDarkMode} onCheckedChange={toggleDarkMode} />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100">Developer Contact</CardTitle>
            <CardDescription className="text-slate-400">Technical support and system updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-slate-950 rounded-md border border-slate-800">
              <div className="text-sm font-medium text-slate-200">Sone Gems Tech Support</div>
              <div className="text-sm text-slate-500 mt-1">v1.0.0 (Latest)</div>
              <div className="text-sm text-slate-300 mt-4">
                contact කරගන්න අවශ්‍යයි නම් මේ email එකට message එකක් දාන්න: 
                <br/>
                <a href="mailto:sonezbusiness@gmail.com" className="text-amber-500 hover:underline">sonezbusiness@gmail.com</a>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800 md:col-span-2">
          <CardHeader>
            <CardTitle className="text-red-400">Danger Zone</CardTitle>
            <CardDescription className="text-slate-400">Irreversible actions and session management</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 border border-red-900/30 bg-red-950/10 rounded-md">
              <div>
                <div className="text-sm font-medium text-slate-200">End Session</div>
                <div className="text-sm text-slate-500">Securely log out of the admin portal.</div>
              </div>
              <Button variant="destructive" onClick={handleLogout}>Log Out</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
