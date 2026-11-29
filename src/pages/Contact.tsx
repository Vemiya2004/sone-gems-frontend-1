import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Contact() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast({
        title: "Please fill required fields",
        description: "Name, email and your message are required.",
        variant: "destructive"
      });
      return;
    }

    setSubmitted(true);
    toast({
      title: "Inquiry Sent Successfully",
      description: "Our gemological concierge will contact you within 24 hours.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-20 bg-gradient-to-b from-primary/10 via-background to-background border-b border-border text-center">
        <div className="container mx-auto px-4 max-w-4xl">
          <span className="text-secondary font-semibold tracking-widest text-sm uppercase mb-3 inline-block">
            Concierge & Inquiries
          </span>
          <h1 className="font-serif text-4xl md:text-6xl font-bold text-foreground mb-4 tracking-tight">
            Connect With Our Gemologists
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
            Whether you seek a bespoke sapphire commission, certification verification, or a private showroom appointment, we are at your service.
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="py-16 container mx-auto px-4 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Details */}
          <div className="space-y-8">
            <div>
              <h2 className="font-serif text-3xl font-bold text-foreground mb-3">Sone Gems Headquarters</h2>
              <p className="text-muted-foreground leading-relaxed">
                Visit our premier showroom or connect with our dedicated team of international gemstone consultants.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Boutique & Showroom</h4>
                  <p className="text-sm text-muted-foreground mt-1">45 Gem Merchants St, Colombo 03, Sri Lanka</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Phone & WhatsApp Concierge</h4>
                  <p className="text-sm text-muted-foreground mt-1">+94 11 234 5678 / +94 77 123 4567</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Direct Email</h4>
                  <p className="text-sm text-muted-foreground mt-1">concierge@sonegems.store</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Operating Hours</h4>
                  <p className="text-sm text-muted-foreground mt-1">Monday – Saturday: 9:30 AM – 6:30 PM (IST)<br />Sunday: By Private Appointment</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <Card className="bg-card border-border shadow-lg">
            <CardContent className="p-8">
              {submitted ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold">Thank You for Inquiring</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto text-sm">
                    Your message has been assigned to a senior gemological advisor. We will get back to you promptly.
                  </p>
                  <Button variant="outline" onClick={() => { setSubmitted(false); setFormData({ name: "", email: "", phone: "", subject: "", message: "" }); }}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="font-serif text-2xl font-bold mb-2">Send an Inquiry</h3>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Your Name *</label>
                    <Input
                      placeholder="e.g. Alexander Wright"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Email Address *</label>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase">Phone / WhatsApp</label>
                      <Input
                        placeholder="+94 77 123 4567"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Subject</label>
                    <Input
                      placeholder="e.g. Custom Royal Blue Sapphire inquiry"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase">Message *</label>
                    <Textarea
                      rows={5}
                      placeholder="Detail your desired gemstone type, carat weight, budget, or certification preferences..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-2 mt-4">
                    <Send className="h-4 w-4" /> Send Inquiry
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
