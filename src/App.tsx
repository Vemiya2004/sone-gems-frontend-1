import { TurnstilePrompt } from "@/components/auth/TurnstilePrompt";
import { FactorPrompt } from "@/components/auth/FactorPrompt";
import React from "react";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { queryClient } from "@/lib/queryClient";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProtectedAdminRoute } from "@/components/auth/ProtectedAdminRoute";
import { ChristmasEffects } from "@/components/shared/ChristmasEffects";

import Home from "@/pages/Home";
import GemsList from "@/pages/GemsList";
import GemDetail from "@/pages/GemDetail";
import Auth from "@/pages/Auth";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Profile from "@/pages/Profile";
import ProfileOrders from "@/pages/ProfileOrders";
import ProfileOrderDetail from "@/pages/ProfileOrderDetail";
import About from "@/pages/About";
import Birthstones from "@/pages/Birthstones";
import {Education,GemChat} from "./pages/Education";
import Blog from "@/pages/Blog";
import Contact from "@/pages/Contact";
import {
  ShippingPage,
  CertificationPage,
  JewelryCarePage,
  PrivacyPolicyPage,
  TermsOfServicePage,
} from "@/pages/SupportPages";

import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminOrders from "@/pages/admin/AdminOrders";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminAppointments from "@/pages/admin/AdminAppointments";
import AdminMenu from "@/pages/admin/AdminMenu";
import {ReviewPanel} from "./components/ReviewPanel";
import AdminBlogs from "@/pages/admin/AdminBlogs";
import AdminSeason from "@/pages/admin/AdminSeason";
import AdminRevenue from "@/pages/admin/AdminRevenue";
import AdminStaff from "@/pages/admin/AdminStaff";
import AdminSettings from "@/pages/admin/AdminSettings";

import NotFound from "@/pages/not-found";

function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      <ChristmasEffects />
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer /><GemChat />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      {/* Admin Routes (No store layout) */}
      <Route path="/admin" component={AdminLogin} />
      <Route path="/admin/dashboard">
        {() => <ProtectedAdminRoute permission="dashboard"><AdminDashboard /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/orders">
        {() => <ProtectedAdminRoute permission="orders"><AdminOrders /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/analytics">
        {() => <ProtectedAdminRoute permission="analytics"><AdminAnalytics /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/appointments">
        {() => <ProtectedAdminRoute permission="orders"><AdminAppointments /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/revenue">
        {() => <ProtectedAdminRoute permission="revenue"><AdminRevenue /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/staff">
        {() => <ProtectedAdminRoute permission="staff"><AdminStaff /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/menu">
        {() => <ProtectedAdminRoute permission="menu"><AdminMenu /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/reviews">
        {() => <ProtectedAdminRoute permission="reviews"><ReviewPanel admin /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/blogs">
        {() => <ProtectedAdminRoute permission="blogs"><AdminBlogs /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/season">
        {() => <ProtectedAdminRoute permission="season"><AdminSeason /></ProtectedAdminRoute>}
      </Route>
      <Route path="/admin/settings">
        {() => <ProtectedAdminRoute permission="settings"><AdminSettings /></ProtectedAdminRoute>}
      </Route>
      {/* Fallback for other admin routes */}
      <Route path="/admin/:rest*">
        {() => <ProtectedAdminRoute permission="dashboard"><AdminDashboard /></ProtectedAdminRoute>}
      </Route>

      {/* Store Routes */}
      <Route path="/">
        <StoreLayout><Home /></StoreLayout>
      </Route>
      <Route path="/educational"><StoreLayout><Education /></StoreLayout></Route>
      <Route path="/gems">
        <StoreLayout><GemsList /></StoreLayout>
      </Route>
      <Route path="/gems/:id">
        <StoreLayout><GemDetail /></StoreLayout>
      </Route>
      <Route path="/auth">
        <StoreLayout><Auth /></StoreLayout>
      </Route>
      <Route path="/cart">
        <StoreLayout><Cart /></StoreLayout>
      </Route>
      <Route path="/checkout">
        <StoreLayout><Checkout /></StoreLayout>
      </Route>
      <Route path="/profile">
        <StoreLayout><Profile /></StoreLayout>
      </Route>
      <Route path="/profile/orders">
        <StoreLayout><ProfileOrders /></StoreLayout>
      </Route>
      <Route path="/profile/orders/:id">
        <StoreLayout><ProfileOrderDetail /></StoreLayout>
      </Route>
      <Route path="/about">
        <StoreLayout><About /></StoreLayout>
      </Route>
      <Route path="/birthstones">
        <StoreLayout><Birthstones /></StoreLayout>
      </Route>
      <Route path="/blog">
        <StoreLayout><Blog /></StoreLayout>
      </Route>
      <Route path="/contact">
        <StoreLayout><Contact /></StoreLayout>
      </Route>
      <Route path="/shipping">
        <StoreLayout><ShippingPage /></StoreLayout>
      </Route>
      <Route path="/certification">
        <StoreLayout><CertificationPage /></StoreLayout>
      </Route>
      <Route path="/care">
        <StoreLayout><JewelryCarePage /></StoreLayout>
      </Route>
      <Route path="/privacy">
        <StoreLayout><PrivacyPolicyPage /></StoreLayout>
      </Route>
      <Route path="/terms">
        <StoreLayout><TermsOfServicePage /></StoreLayout>
      </Route>

      <Route>
        <StoreLayout><NotFound /></StoreLayout>
      </Route>
    </Switch>
  );
}

import { GoogleOAuthProvider } from "@react-oauth/google";

function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <QueryClientProvider client={queryClient}>
        <SettingsProvider>
          <AuthProvider>
            <CartProvider>
              <TooltipProvider>
                <Router />
                <Toaster />
                <FactorPrompt />
                <TurnstilePrompt />
              </TooltipProvider>
            </CartProvider>
          </AuthProvider>
        </SettingsProvider>
      </QueryClientProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
