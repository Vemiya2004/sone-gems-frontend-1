import { useShop } from "@/lib/storeContact";
import { SelectionProvider } from "@/context/Selections";
const SavedStones = React.lazy(() => import("@/pages/SavedStones"));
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
const GemsList = React.lazy(() => import("@/pages/GemsList"));
const GemDetail = React.lazy(() => import("@/pages/GemDetail"));
const Auth = React.lazy(() => import("@/pages/Auth"));
const Cart = React.lazy(() => import("@/pages/Cart"));
const Checkout = React.lazy(() => import("@/pages/Checkout"));
const Profile = React.lazy(() => import("@/pages/Profile"));
const ProfileOrders = React.lazy(() => import("@/pages/ProfileOrders"));
const ProfileOrderDetail = React.lazy(() => import("@/pages/ProfileOrderDetail"));
const About = React.lazy(() => import("@/pages/About"));
const Birthstones = React.lazy(() => import("@/pages/Birthstones"));
import {Education,GemChat} from "./pages/Education";
const Blog = React.lazy(() => import("@/pages/Blog"));
const Contact = React.lazy(() => import("@/pages/Contact"));
import {
  ShippingPage,
  CertificationPage,
  JewelryCarePage,
  PrivacyPolicyPage,
  TermsOfServicePage,
} from "@/pages/SupportPages";

const AdminLogin = React.lazy(() => import("@/pages/admin/AdminLogin"));
const AdminDashboard = React.lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminOrders = React.lazy(() => import("@/pages/admin/AdminOrders"));
const AdminAnalytics = React.lazy(() => import("@/pages/admin/AdminAnalytics"));
const AdminAppointments = React.lazy(() => import("@/pages/admin/AdminAppointments"));
const AdminMenu = React.lazy(() => import("@/pages/admin/AdminMenu"));
import {ReviewPanel} from "./components/ReviewPanel";
const AdminBlogs = React.lazy(() => import("@/pages/admin/AdminBlogs"));
const AdminSeason = React.lazy(() => import("@/pages/admin/AdminSeason"));
const AdminRevenue = React.lazy(() => import("@/pages/admin/AdminRevenue"));
const AdminStaff = React.lazy(() => import("@/pages/admin/AdminStaff"));
const AdminSettings = React.lazy(() => import("@/pages/admin/AdminSettings"));

import NotFound from "@/pages/not-found";

function StoreLayout({ children }: { children: React.ReactNode }) {
  const shop = useShop();
  return (
    <div className="storefront flex flex-col min-h-[100dvh]">
      <ChristmasEffects />
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />{shop.chat && <GemChat />}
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
      <Route path="/wishlist"><StoreLayout><SavedStones kind="wishlist"/></StoreLayout></Route>
      <Route path="/compare"><StoreLayout><SavedStones kind="compare"/></StoreLayout></Route>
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

class PageBoundary extends React.Component<React.PropsWithChildren, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="mx-auto max-w-lg px-6 py-24 text-center">
      <h1 className="text-3xl text-primary">This page couldn’t load</h1>
      <p className="my-5">Check your connection and reload the page.</p>
      <button className="bg-primary px-6 py-3 text-white" onClick={()=>window.location.reload()}>Reload page</button>
    </main>;
  }
}

function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <QueryClientProvider client={queryClient}>
        <SettingsProvider>
          <AuthProvider>
            <CartProvider>
              <TooltipProvider>
                <SelectionProvider>
                  <PageBoundary>
                    <React.Suspense fallback={<div role="status" className="grid min-h-[60vh] place-items-center text-primary">Loading…</div>}>
                      <Router />
                    </React.Suspense>
                  </PageBoundary>
                </SelectionProvider>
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
