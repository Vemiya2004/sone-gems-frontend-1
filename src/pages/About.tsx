import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Sparkles, Gem, Award, Globe, HeartHandshake } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 md:py-28 bg-gradient-to-b from-primary/10 via-background to-background border-b border-border">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <span className="text-secondary font-semibold tracking-widest text-sm uppercase mb-3 inline-block">
            Our Legacy & Passion
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground mb-6 tracking-tight">
            Purveyors of Ceylon’s Finest Gemstones
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl leading-relaxed">
            Since 1985, Sone Gems has been handcrafting memories and sourcing natural, unheated, certified gemstones directly from the historic mines of Sri Lanka to discerning clients worldwide.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 md:py-24 container mx-auto px-4 max-w-5xl">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-secondary">The Heritage</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground">
              From the Gem Capital of the World: Ratnapura
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Sri Lanka, historically known as <span className="text-foreground font-medium">Ratna-Dweepa</span> (Island of Gems), has bestowed royalty and collectors with exceptional sapphires, rubies, and alexandrites for over two millennia.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              At Sone Gems, we uphold this profound tradition. Every stone is ethically excavated, precision cut by master lapidarists, and inspected with the highest gemological standards.
            </p>
            <div className="pt-2">
              <Link href="/gems">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Explore The Collection
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border">
            <img
              src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=1000"
              alt="Jewelry artisan inspecting gemstones"
              className="w-full h-full object-cover aspect-[4/3] hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="py-16 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold text-foreground">Why Sone Gems</h2>
            <p className="text-muted-foreground mt-2">What sets our collection apart from the rest.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-xl font-bold">100% Certified Natural</h3>
                <p className="text-sm text-muted-foreground">
                  Every gemstone comes with authentic certifications from internationally recognized labs including GIA, GRS, and NGJA Sri Lanka.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-secondary/20 text-secondary flex items-center justify-center mx-auto">
                  <HeartHandshake className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-xl font-bold">Ethical & Direct Sourcing</h3>
                <p className="text-sm text-muted-foreground">
                  We work directly with local artisanal miners in Ratnapura and Elahera, ensuring fair compensation and eco-friendly mining.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardContent className="p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <Globe className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-xl font-bold">Worldwide Insured Delivery</h3>
                <p className="text-sm text-muted-foreground">
                  Complimentary fully-insured express worldwide shipping with dedicated concierge tracking on every precious order.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
