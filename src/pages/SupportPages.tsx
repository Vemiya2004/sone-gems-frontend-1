import { useShop } from "@/lib/storeContact";
import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

function SupportShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const shop = useShop();
  return (
    <div className="min-h-screen bg-background">
      <section className="mx-auto max-w-4xl px-5 pt-10 md:pt-16">
        <div className="border-l-2 border-[#bd9753] pl-5 md:pl-8">
          <h1 className="font-serif text-4xl md:text-5xl text-primary mb-3">
            {title}
          </h1>
          <p className="text-muted-foreground text-base md:text-lg">{subtitle}</p>
        </div>
      </section>

      <section className="py-9 container mx-auto px-5 max-w-4xl [overflow-wrap:anywhere]">
        <Card className="border-y border-x-0 rounded-none bg-transparent shadow-none">
          <CardContent className="py-8 px-0 space-y-6 text-foreground/90 leading-relaxed [&_h2]:text-primary">
            {children}
            <div className="pt-6 border-t border-border flex flex-wrap gap-3 justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Need assistance? Contact us at{" "}
                <a href={"mailto:"+shop.email} className="text-primary hover:underline">
                  {shop.email}
                </a>{" "}
                or {shop.phone}.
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
  const shop = useShop();
  return (
    <SupportShell
      title="Shipping & Returns"
      subtitle="Insured island-wide delivery and transparent return policies for your peace of mind."
    >
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-foreground">Island-Wide Delivery</h2>
        <p>
          {shop.name} provides secure, tracked island-wide delivery across Sri Lanka. Orders are carefully packaged in tamper-evident boxes and dispatched with full insurance coverage until signed delivery at your pinned delivery location.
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
  const shop = useShop();
  return (
    <SupportShell
      title="Privacy Policy"
      subtitle={"How "+shop.name+" collects, uses, and protects your personal information."}
    >
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-foreground">Information We Collect</h2>
        <p>
          When you create an account, place an order, or book a showroom appointment, we collect your name, email address, phone number, and delivery location details solely to fulfill your order and provide customer support.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Payments & Security</h2>
        <p>
          Online card payments are processed securely through PayHere. {shop.name} does not store your full card numbers or CVV details on our servers.
        </p>
        <h2 className="font-serif text-2xl font-bold text-foreground pt-2">Your Rights</h2>
        <p>
          You may view or update your account information anytime from your Profile page, or contact us at {shop.email} to request data updates or deletion.
        </p>
      </div>
    </SupportShell>
  );
}

export function TermsOfServicePage() {
  const shop = useShop();
  return (
    <SupportShell
      title="Terms of Service"
      subtitle={"Terms and conditions governing purchases and use of the "+shop.name+" website."}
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
          All photography, text, and branding on {shop.name} belong to {shop.name} and may not be reproduced without written permission.
        </p>
      </div>
    </SupportShell>
  );
}
