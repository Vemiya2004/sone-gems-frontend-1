import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Truck, ShieldCheck, Sparkles, Lock, FileText, ArrowRight } from "lucide-react";

function SupportShell({
  icon: Icon,
  badge,
  title,
  subtitle,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <section className="py-16 bg-gradient-to-b from-primary/10 via-background to-background border-b border-border text-center">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-xs font-semibold uppercase tracking-wider mb-4">
            <Icon className="h-3.5 w-3.5" />
            <span>{badge}</span>
          </div>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
            {title}
          </h1>
          <p className="text-muted-foreground text-base md:text-lg">{subtitle}</p>
        </div>
      </section>

      <section className="py-12 container mx-auto px-4 max-w-4xl">
        <Card className="border-border shadow-sm">
          <CardContent className="p-6 sm:p-10 space-y-6 text-foreground/90 leading-relaxed">
            {children}
            <div className="pt-6 border-t border-border flex flex-wrap gap-3 justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Need assistance? Contact us at{" "}
                <a href="mailto:sonezbusiness@gmail.com" className="text-primary hover:underline">
                  sonezbusiness@gmail.com
                </a>{" "}
                or +94 77 490 2168.
              </span>
              <Button asChild>
                <Link href="/gems">
                  Explore Gemstones <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

export function ShippingPage() {
  return (
    <SupportShell
      icon={Truck}
      badge="Delivery & Returns"
      title="Shipping & Returns"
      subtitle="Insured island-wide delivery and transparent return policies for your peace of mind."
    >
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-foreground">Island-Wide Delivery</h2>
        <p>
          Sone Gems provides secure, tracked island-wide delivery across Sri Lanka. Orders are carefully packaged in tamper-evident boxes and dispatched with full insurance coverage until signed delivery at your pinned delivery location.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Store Pickup & Appointments</h2>
        <p>
          Customers may also choose to inspect and collect their gemstones in person at our Colombo 03 showroom by scheduling an appointment during checkout.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Returns & Exchanges</h2>
        <p>
          If a gemstone does not match its described specifications or certification, you may request a return or exchange within 7 days of delivery, provided the stone and its original laboratory certificate remain unaltered and in original condition.
        </p>
      </div>
    </SupportShell>
  );
}

export function CertificationPage() {
  return (
    <SupportShell
      icon={ShieldCheck}
      badge="Authenticity Guarantee"
      title="Gem Certification"
      subtitle="Every natural gemstone is backed by independent gemological verification."
    >
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-foreground">Verified Natural Origins</h2>
        <p>
          We guarantee the authenticity, natural origin, and disclosed treatment status of every gemstone in our collection. Investment-grade stones are accompanied by reports from recognized gemological laboratories.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Full Disclosure</h2>
        <p>
          Whether a stone is completely unheated or gently heat-treated, all treatments, carat weights, dimensions, and clarity characteristics are transparently stated on each product page and certificate.
        </p>
      </div>
    </SupportShell>
  );
}

export function JewelryCarePage() {
  return (
    <SupportShell
      icon={Sparkles}
      badge="Care Guide"
      title="Jewelry & Gemstone Care"
      subtitle="Preserve the natural brilliance and longevity of your fine gemstones."
    >
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-foreground">Cleaning Your Gemstones</h2>
        <p>
          Clean sapphires, rubies, and spinels gently using lukewarm water, mild soap, and a soft brush. Rinse thoroughly and dry with a lint-free microfiber cloth. Avoid harsh chemical cleaners or ultrasonic machines for emeralds and included stones.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Safe Storage</h2>
        <p>
          Store each gemstone or jewelry piece separately in a soft-lined pouch or compartmentalized box so harder stones (like corundum) do not scratch softer gems.
        </p>
      </div>
    </SupportShell>
  );
}

export function PrivacyPolicyPage() {
  return (
    <SupportShell
      icon={Lock}
      badge="Legal"
      title="Privacy Policy"
      subtitle="How Sone Gems collects, uses, and protects your personal information."
    >
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-foreground">Information We Collect</h2>
        <p>
          When you create an account, place an order, or book a showroom appointment, we collect your name, email address, phone number, and delivery location details solely to fulfill your order and provide customer support.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Payments & Security</h2>
        <p>
          Online card payments are processed securely through PayHere. Sone Gems does not store your full card numbers or CVV details on our servers.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Your Rights</h2>
        <p>
          You may view or update your account information anytime from your Profile page, or contact us at sonezbusiness@gmail.com to request data updates or deletion.
        </p>
      </div>
    </SupportShell>
  );
}

export function TermsOfServicePage() {
  return (
    <SupportShell
      icon={FileText}
      badge="Legal"
      title="Terms of Service"
      subtitle="Terms and conditions governing purchases and use of the Sone Gems website."
    >
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-foreground">Orders & Pricing</h2>
        <p>
          All prices are displayed in your selected currency based on current exchange rates and are subject to availability. Because natural gemstones are unique one-of-a-kind specimens, an item is reserved once your order is confirmed.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Delivery & Inspection</h2>
        <p>
          Customers are responsible for providing accurate contact details and confirming their delivery location pin during checkout. Please inspect packages upon arrival.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Intellectual Property</h2>
        <p>
          All photography, text, and branding on Sone Gems belong to Sone Gems and may not be reproduced without written permission.
        </p>
      </div>
    </SupportShell>
  );
}
