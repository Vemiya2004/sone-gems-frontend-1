import { customFetch } from "@/api-client/custom-fetch";
import { useShop } from "@/lib/storeContact";
import { PurchaseSummary } from "./Cart";
import { sessionFetch } from "@/lib/sessionFetch";
import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { DeliveryLocationPicker, isValidCoordinates } from "@/components/DeliveryLocationPicker";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useCreateOrder } from "@/api-client";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useSettings } from "@/context/SettingsContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, ChevronRight, Loader2, Truck, CreditCard, Store, MapPin, Banknote } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

import { CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";

type PaymentFlow = "delivery" | "shop" | null;
type ShopSubFlow = "pay_now" | "appointment" | null;

export default function Checkout() {
  const shop = useShop();
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createOrderMutation = useCreateOrder();

  const checkout = React.useRef({signature:"",key:"",busy:false});
  const [paying,setPaying] = useState(false);
  const [flow, setFlow] = useState<PaymentFlow>(null);
  const [shopSubFlow, setShopSubFlow] = useState<ShopSubFlow>(null);
  const [step, setStep] = useState(0);
  const [successOrder, setSuccessOrder] = useState<any>(null);
  const [locationError, setLocationError] = useState("");
  const [deliveryPayment, setDeliveryPayment] = useState<"card" | "cod">("card");
  const formatCurrency = useFormatCurrency();
  const { t } = useSettings();

  const [details, setDetails] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone1: "",
    phone2: "",
    whatsapp: "",
    address: "",
    addressLine2: "",
    city: "",
    postalCode: "",
    locationLat: "",
    locationLng: "",
    deliveryAddress: "",
    locationText: "",
    appointmentDate: "",
    appointmentTime: "",
  });

  const [fees,setFees]=useState<Record<string,number>>({});
  const [country,setCountry]=useState("LK");
  const [region,setRegion]=useState("");
  const foreign=flow==="delivery" && country!=="LK";
  const countries=new Intl.DisplayNames(["en"],{type:"region"});
  React.useEffect(()=>{
    customFetch<Record<string,number>>("/api/shipping/rates").then(setFees).catch(()=>setFees({}));
  },[]);
  const shippingCost = foreign ? fees[country] : flow === "delivery" ? (deliveryPayment === "cod" ? 19900 : (total > 100000 ? 0 : 1500)) : 0;
  const finalTotal = total + shippingCost;

  React.useEffect(() => {
    if (!items.length && !successOrder) setLocation("/cart");
  }, [items.length, successOrder, setLocation]);
  React.useEffect(() => { window.scrollTo({ top:0, behavior:"instant" }); },[step]);
  if (!items.length && !successOrder) return null;

  const updateDetail = (key: keyof typeof details) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDetails(d => ({ ...d, [key]: e.target.value }));
  };

  const handleSelectFlow = (f: PaymentFlow) => {
    setFlow(f);
    setStep(1);
  };

  const handleCreateOrder = () => {
    if (checkout.current.busy || paying) return;
    let paymentMethod = "";
    let pickupType = "";

    if (flow === "delivery") {
      paymentMethod = deliveryPayment;
      pickupType = "shipping";
    } else {
      if (shopSubFlow === "pay_now") {
        paymentMethod = "card";
        pickupType = "pickup";
      } else {
        paymentMethod = "shop";
        pickupType = "appointment";
      }
    }

    // Never reserve stock while the payment library is still unavailable.
    if (paymentMethod === "card" && typeof (window as any).payhere?.startPayment !== "function") {
      toast({ title: "Payment service is not ready", description: "Please wait a moment and try again. No order was placed.", variant: "destructive" });
      return;
    }

    const shippingDetails = {
      fullName: details.fullName,
      email: details.email,
      phone1: details.phone1,
      phone2: details.phone2 || undefined,
      whatsapp: details.whatsapp || undefined,
      ...(flow === "delivery" ? {
        countryCode:country, region:region.trim(), address: details.address,
        addressLine2: details.addressLine2 || undefined,
        city: details.city,
        postalCode: details.postalCode,
        locationLat: parseFloat(details.locationLat) || undefined,
        locationLng: parseFloat(details.locationLng) || undefined,
        deliveryAddress: details.deliveryAddress || undefined,
        locationText: details.locationText || undefined,
      } : {}),
      ...(shopSubFlow === "appointment" ? {
        appointmentDate: details.appointmentDate,
        appointmentTime: details.appointmentTime,
      } : {}),
    };

    const data = {
        items,
        shippingDetails,
        paymentMethod: paymentMethod as any,
        pickupType: pickupType as any,
        total: finalTotal,
        shippingCost: flow === "delivery" ? shippingCost : 0,
    };
    const signature = JSON.stringify(data);
    if (signature !== checkout.current.signature) {
      checkout.current = {signature,key:crypto.randomUUID(),busy:false};
    }
    checkout.current.busy = true;
    const request = {...data,checkoutKey:checkout.current.key};
    createOrderMutation.mutate({data:request}, {
      onSuccess: (order) => {
        if (paymentMethod === "card" && !order.isPaid) {
          if ((order as any).paymentReview) {
            toast({title:"Payment under review",description:"Please check My Orders before paying again."});
            setLocation("/profile/orders");
            return;
          }
          setPaying(true);
          initiatePayHere(order, finalTotal);
        } else {
          clearCart();
          setSuccessOrder(order);
          setStep(99);
        }
      },
      onSettled: () => { checkout.current.busy=false; },
      onError: (err: any) => {
        if (err.status === 409) checkout.current.signature = "";
        toast({ title: "Order failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const initiatePayHere = async (order: any, amount: number) => {
    try {
      toast({ title: "Initiating Payment...", description: "Connecting to PayHere secure gateway." });

      const baseUrl = import.meta.env.VITE_API_URL || "https://api.sonegems.store";
      const res = await sessionFetch(`${baseUrl}/api/payment/initiate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Sone-Session": `${localStorage.getItem("wg_session")}`
        },
        body: JSON.stringify({
          orderId: order.orderId,
          amount: amount.toString(),
          currency: "LKR", // Ensure we send LKR to PayHere
          customerName: details.fullName,
          customerEmail: details.email,
          customerPhone: details.phone1,
          itemName: `Order ${order.orderId}`
        })
      });

      if (!res.ok) throw new Error((await res.json()).error || "Failed to initialize payment");

      const paymentData = await res.json();

      if (!(window as any).payhere) {
        throw new Error("PayHere is not loaded. Please check your internet connection or disable adblockers.");
      }

      (window as any).payhere.onCompleted = async function onCompleted(payhereOrderId: string) {
        toast({ title: "Verifying Payment...", description: "Please wait while we confirm your payment." });

        let attempts = 0;
        const checkPayment = async () => {
          try {
            const res = await sessionFetch(`${baseUrl}/api/orders/${order.id}`, {
              headers: { "X-Sone-Session": `${localStorage.getItem("wg_session")}` }
            });
            if (!res.ok) throw new Error("Order status unavailable");
            const dbOrder = await res.json();
            if (dbOrder.isPaid) {
              toast({ title: "Payment Successful", description: `Order ${payhereOrderId} has been paid.` });
              clearCart();
              setSuccessOrder(dbOrder);
              setStep(99);
            } else if (attempts < 5) {
              attempts++;
              setTimeout(checkPayment, 2000);
            } else {
              toast({ title: "Payment not yet confirmed", description: "Check My Orders before paying again." });
              setLocation("/profile/orders");
            }
          } catch (e) {
            toast({ title: "Error", description: "Could not verify payment status.", variant: "destructive" });
            setLocation("/profile/orders");
          }
        };
        checkPayment();
      };

      (window as any).payhere.onDismissed = function onDismissed() {
        toast({ title: "Payment Dismissed", description: "You closed the payment popup.", variant: "destructive" });
        setLocation("/cart");
      };

      (window as any).payhere.onError = function onError(error: string) {
        toast({ title: "Card Decline Try Again", description: error, variant: "destructive" });
        setLocation("/cart");
      };

      (window as any).payhere.startPayment(paymentData);
    } catch (err: any) {
      setPaying(false);
      toast({ title: "Payment Initiation Failed", description: err.message, variant: "destructive" });
    }
  };

  const labels = step===0 ? ["Method","Details","Options","Review"] : flow==="shop" ? ["Method","Options","Details","Review"] : ["Method","Details","Location","Review"];

  return (
    <div className="checkout-page mx-auto min-h-[70vh] max-w-[1340px] px-4 py-7 md:px-10 md:py-12">
      {step<99 && <>
        <h1 className="mb-7 text-4xl text-primary md:text-5xl">Checkout</h1>
        <ol aria-label="Checkout progress" className="mb-7 flex border-b">
          {labels.map((label,i)=><li key={i} aria-current={step===i?"step":undefined} className={`flex flex-1 items-center justify-center gap-2 border-b-2 pb-3 text-xs sm:text-sm ${step>=i?"border-primary font-semibold text-primary":"border-transparent text-stone-500"}`}>
            {step>i?<CheckCircle2 size={16}/>:<span className="hidden sm:inline">{i+1}.</span>}{label}
          </li>)}
        </ol>
      </>}
      <div className={step<3?"grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-10":"mx-auto max-w-4xl"}>
        <div className="min-w-0 border bg-white [overflow-wrap:anywhere] [&_input]:min-w-0 [&_input]:h-11">
          {step === 0 && (
            <div className="p-5 sm:p-8 xl:p-10">
              <h2 className="text-3xl text-primary mb-2">Delivery or collection?</h2>
              <p className="text-muted-foreground mb-8">Choose how you would like to receive your gemstones.</p>

              <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                {[
                  {
                    id: "delivery" as const,
                    icon: Truck,
                    title: "Home delivery",
                    desc: "Pay by card or on delivery. See shipping fees in the next step.",
                  },
                  {
                    id: "shop" as const,
                    icon: Store,
                    title: "Visit the showroom",
                    desc: "Pay online for collection or arrange a visit to see the stones first.",
                  },
                ].map(({ id, icon: Icon, title, desc }) => (
                  <button
                    key={id}
                    onClick={() => handleSelectFlow(id)}
                    className="group flex flex-col items-start border bg-background p-5 text-left hover:border-primary hover:bg-primary/5 transition-colors relative"
                  >
                    <Icon className="mb-4 h-8 w-8 text-primary stroke-[1.4]" />
                    <span className="mb-2 flex w-full items-center justify-between gap-1 font-semibold text-primary">{title}<ChevronRight size={16}/></span>
                    <span className="text-sm text-muted-foreground leading-snug">{desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && flow === "shop" && (
            <div className="p-5 sm:p-8 xl:p-10">
              <h2 className="text-3xl text-primary mb-2">How would you like to proceed?</h2>
              <p className="text-muted-foreground mb-8">Choose to pay now or reserve an appointment to view the gem in person.</p>

              <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto mb-8">
                <button
                  onClick={() => { setShopSubFlow("pay_now"); setStep(2); }}
                  className="group flex flex-col items-start border bg-background p-5 text-left hover:border-primary hover:bg-primary/5 transition-colors"
                >
                  <CreditCard className="mb-4 h-8 w-8 text-primary stroke-[1.4]" />
                  <span className="font-semibold text-lg mb-2">Pay Now</span>
                  <span className="text-sm text-muted-foreground leading-snug">Use your order ID to collect your purchase in store.</span>
                </button>
                <button
                  onClick={() => { setShopSubFlow("appointment"); setStep(2); }}
                  className="group flex flex-col items-start border bg-background p-5 text-left hover:border-primary hover:bg-primary/5 transition-colors"
                >
                  <CalendarIcon className="mb-4 h-8 w-8 text-primary stroke-[1.4]" />
                  <span className="font-semibold text-lg mb-2">Book an Appointment</span>
                  <span className="text-sm text-muted-foreground leading-snug">Choose a date and time to view the stone and pay in person.</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button type="button" variant="outline" onClick={() => { setStep(0); setShopSubFlow(null); }}>Back</Button>
              </div>
            </div>
          )}

          {step === 1 && flow === "delivery" && (
            <form onSubmit={e => { e.preventDefault(); setStep(2); }} className="p-5 sm:p-8 xl:p-10">
              <h2 className="text-3xl text-primary mb-6">Customer Details</h2>
              <div className="grid md:grid-cols-2 gap-5 mb-8">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="country">Delivery country</Label>
                  <select id="country" className="w-full border bg-background p-3" value={country} onChange={e=>{
                    setCountry(e.target.value); setDeliveryPayment("card"); setRegion("");
                    setDetails(d=>({...d,locationLat:"",locationLng:"",locationText:"",deliveryAddress:"",postalCode:"",city:"",address:"",addressLine2:""}));
                  }}>
                    <option value="LK">Sri Lanka</option>
                    {Object.keys(fees).sort().map(code=><option key={code} value={code}>{countries.of(code)}</option>)}
                  </select>
                  <p className="text-sm text-muted-foreground">Destination missing? <Link href="/contact" className="underline">Request a shipping quote</Link></p>
                  {foreign && <><Label htmlFor="region">State, province or prefecture</Label><Input id="region" value={region} onChange={e=>setRegion(e.target.value)} /></>}
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input id="fullName" required value={details.fullName} onChange={updateDetail("fullName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" required value={details.email} onChange={updateDetail("email")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone1">Primary Phone *</Label>
                  <Input id="phone1" type="tel" pattern={foreign?"[+][1-9][0-9]{6,14}":undefined} title={foreign?"Use + and country code, digits only":undefined} required value={details.phone1} onChange={updateDetail("phone1")} placeholder={foreign?"+818012345678":"+94 7X XXX XXXX"} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone2">Secondary Phone</Label>
                  <Input id="phone2" type="tel" value={details.phone2} onChange={updateDetail("phone2")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp Number</Label>
                  <Input id="whatsapp" type="tel" value={details.whatsapp} onChange={updateDetail("whatsapp")} placeholder="+94 7X XXX XXXX" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address Line 1 *</Label>
                  <Input id="address" required value={details.address} onChange={updateDetail("address")} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="addressLine2">Address Line 2 (Optional)</Label>
                  <Input id="addressLine2" value={details.addressLine2} onChange={updateDetail("addressLine2")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" required value={details.city} onChange={updateDetail("city")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Postal Code {foreign && country!=="JP"?"(if applicable)":"*"}</Label>
                  <Input id="postalCode" required={!foreign || country==="JP"} value={details.postalCode} onChange={updateDetail("postalCode")} />
                </div>

                <div className="space-y-4 md:col-span-2 mt-4 pt-4 border-t border-border">
                  <h3 className="font-semibold text-lg">Payment Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      type="button"
                      aria-pressed={deliveryPayment==="card"} onClick={() => setDeliveryPayment("card")}
                      className={`flex flex-col items-start p-4 border text-left transition-all ${deliveryPayment === "card" ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"}`}
                    >
                      <CreditCard className="h-6 w-6 mb-2 text-primary" />
                      <span className="font-semibold">Card Payment</span>
                      <span className="text-xs text-muted-foreground mt-1">{foreign ? "Shipping · "+formatCurrency(shippingCost)+". Import charges excluded." : "Standard shipping fee (Rs. 1,500). Free for orders over Rs. 100,000."}</span>
                    </button>
                    {!foreign && <button
                      type="button"
                      aria-pressed={deliveryPayment==="cod"} onClick={() => setDeliveryPayment("cod")}
                      className={`flex flex-col items-start p-4 border text-left transition-all ${deliveryPayment === "cod" ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"}`}
                    >
                      <Banknote className="h-6 w-6 mb-2 text-primary" />
                      <span className="font-semibold">Cash On Delivery</span>
                      <span className="text-xs text-muted-foreground mt-1">Special shipping fee of Rs. 19,900 applies for this option.</span>
                    </button>}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(0)}>Back</Button>
                <Button type="submit" size="lg">Continue <ChevronRight className="ml-2 h-4 w-4" /></Button>
              </div>
            </form>
          )}

          {step === 2 && flow === "shop" && (
            <form onSubmit={e => { e.preventDefault(); setStep(3); }} className="p-5 sm:p-8 xl:p-10">
              <h2 className="text-3xl text-primary mb-6">Your Details</h2>
              <div className="grid md:grid-cols-2 gap-5 mb-8">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input id="fullName" required value={details.fullName} onChange={updateDetail("fullName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" required value={details.email} onChange={updateDetail("email")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone1">Phone Number *</Label>
                  <Input id="phone1" type="tel" required value={details.phone1} onChange={updateDetail("phone1")} placeholder="+94 7X XXX XXXX" />
                </div>

                {shopSubFlow === "appointment" && (
                  <>
                    <div className="space-y-2 md:col-span-2 mt-4 pt-4 border-t border-border">
                      <h3 className="font-semibold text-lg">Appointment Details</h3>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="appointmentDate">Preferred Date *</Label>
                  <Input id="appointmentDate" type="date" required min={new Date().toISOString().split('T')[0]} value={details.appointmentDate} onChange={updateDetail("appointmentDate")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="appointmentTime">Preferred Time *</Label>
                  <Input id="appointmentTime" type="time" required value={details.appointmentTime} onChange={updateDetail("appointmentTime")} />
                    </div>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button type="submit" size="lg">Continue <ChevronRight className="ml-2 h-4 w-4" /></Button>
              </div>
            </form>
          )}

          {step === 2 && flow === "delivery" && (
            <div className="p-5 sm:p-8 xl:p-10">
              <h2 className="text-3xl text-primary mb-2">Confirm Delivery Location</h2>
              {foreign ? <div className="border p-5 space-y-2"><strong>{details.fullName}</strong><p>{[details.address,details.addressLine2,details.city,region,details.postalCode,countries.of(country)].filter(Boolean).join(", ")}</p><p>{details.phone1}</p><p>Check the address and country code before continuing. Import duties and taxes may be payable on arrival.</p></div> : <><p className="text-muted-foreground mb-6">
                Search for your area or tap on the map to pin your exact delivery location.
              </p>

              <DeliveryLocationPicker
                latitude={details.locationLat}
                longitude={details.locationLng}
                detectedAddress={details.deliveryAddress}
                locationText={details.locationText}
                onLocationChange={(lat, lng) => {
                  setLocationError("");
                  setDetails((d) => ({ ...d, locationLat: lat, locationLng: lng }));
                }}
                onDetectedAddressChange={(addr) =>
                  setDetails((d) => ({ ...d, deliveryAddress: addr }))
                }
                onLocationTextChange={(val) =>
                  setDetails((d) => ({ ...d, locationText: val }))
                }
                errorMessage={locationError}
              /></>}

              <div className="flex justify-between mt-6">
                <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
                <Button
                  onClick={() => {
                    if (!foreign && !isValidCoordinates(details.locationLat, details.locationLng)) {
                      setLocationError("Please select a valid delivery location on the map before continuing.");
                      return;
                    }
                    setLocationError("");
                    setStep(3);
                  }}
                  size="lg"
                >
                  Confirm Location <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {((step === 3 && flow === "delivery") || (step === 3 && flow === "shop")) && (
            <div className="p-5 sm:p-8 xl:p-10">
              <h2 className="text-3xl text-primary mb-6">Review Your Order</h2>

              <div className="grid md:grid-cols-2 gap-10 mb-8">
                <div>
                  <h3 className="font-semibold text-base mb-3 pb-2 border-b">
                    {flow === "delivery" ? "Shipping Details" : "Contact Details"}
                  </h3>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p className="font-medium text-foreground">{details.fullName}</p>
                    {flow === "delivery" && (
                      <>
                        <p>{details.address}</p>
                        {details.addressLine2 && <p>{details.addressLine2}</p>}
                        <p>{[details.city,region,details.postalCode,countries.of(country)].filter(Boolean).join(", ")}</p>
                      </>
                    )}
                    <p className="mt-2">{details.phone1}</p>
                    <p>{details.email}</p>
                  </div>

                  <h3 className="font-semibold text-base mt-6 mb-3 pb-2 border-b">Payment Method</h3>
                  <div className="flex items-center gap-3 text-sm font-medium">
                    {flow === "delivery" && deliveryPayment === "card" && <><CreditCard className="h-4 w-4 text-primary" /> Card Payment (Delivery)</>}
                    {flow === "delivery" && deliveryPayment === "cod" && <><Banknote className="h-4 w-4 text-primary" /> Cash on delivery · Rs. 19,900 shipping</>}
                    {flow === "shop" && shopSubFlow === "pay_now" && <><CreditCard className="h-4 w-4 text-primary" /> Card via PayHere (Shop Pickup)</>}
                    {flow === "shop" && shopSubFlow === "appointment" && <><Store className="h-4 w-4 text-primary" /> Pay at Shop (In Person)</>}
                  </div>

                  {flow === "shop" && shopSubFlow === "appointment" && (
                    <>
                      <h3 className="font-semibold text-base mt-6 mb-3 pb-2 border-b">Appointment</h3>
                      <div className="text-sm font-medium text-amber-600 bg-amber-50 p-3 rounded-md border border-amber-200">
                        <p className="flex items-center gap-2"><CalendarIcon className="h-4 w-4" /> {details.appointmentDate}</p>
                        <p className="flex items-center gap-2 mt-1"><Clock className="h-4 w-4" /> {details.appointmentTime}</p>
                      </div>
                    </>
                  )}
                </div>

                <div className="bg-background p-4 border border-border">
                  <h3 className="font-semibold text-base mb-4 pb-2 border-b">{t("Order Summary")}</h3>
                  <div className="space-y-3 mb-4">
                    {items.map(item => (
                      <div key={item.gemId} className="flex justify-between gap-3 text-sm">
                        <span>{item.quantity}× {item.name}</span>
                        <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <Separator className="my-3" />
                  <div className="space-y-2 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-muted-foreground">{t("Subtotal")}</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                    {flow === "delivery" && (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-muted-foreground">{t("Shipping")}</span>
                        <span>{shippingCost === 0 ? t("Free") : formatCurrency(shippingCost)}</span>
                      </div>
                    )}
                  </div>
                  <Separator className="my-3" />
                  <div className="flex justify-between text-lg font-bold">
                    <span>{shopSubFlow==="appointment"?"Item value":t("Total")}</span>
                    <span className="text-primary">{formatCurrency(finalTotal)}</span>
                  </div>
                </div>
              </div>

              {shopSubFlow==="appointment" && <p className="mb-4 text-sm text-primary">No payment due when booking.</p>}
              {((flow === "delivery" && deliveryPayment === "card") || (flow === "shop" && shopSubFlow === "pay_now")) && (
                <p className="text-sm text-muted-foreground">Card orders reserve stock for 30 minutes. If payment is pending, check My Orders before trying again.</p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="outline" onClick={() => {
                  if (flow === "delivery") setStep(2);
                  else setStep(2);
                }}>Back</Button>
                <Button
                  size="lg"
                  onClick={handleCreateOrder}
                  disabled={paying || createOrderMutation.isPending}
                  className="px-4"
                >
                  {paying || createOrderMutation.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                  ) : flow==="shop" && shopSubFlow==="appointment" ? "Request appointment" : flow==="delivery" && deliveryPayment==="cod" ? "Place order" : "Proceed to payment"}
                </Button>
              </div>
            </div>
          )}

          {step === 99 && successOrder && (
            <div className="p-5 md:p-14 flex flex-col items-center justify-center text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="mb-8 relative"
              >
                <div className="absolute inset-0 rounded-full bg-primary/5" />
                <CheckCircle2 className="h-16 w-16 text-primary relative z-10" />
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <h2 className="text-3xl font-serif font-bold mb-3">
                  {shopSubFlow==="appointment" ? "Appointment requested" : "Order received"}
                </h2>
                <p className="text-muted-foreground mb-4 max-w-md">
                  {flow === "shop"
                    ? "Keep your reference number for your showroom visit."
                    : "Thank you for choosing " + shop.name + ". Your order has been received and is being processed."}
                </p>

                <div className="inline-flex flex-wrap items-center gap-3 bg-muted border border-border rounded-lg px-6 py-3 mb-8">
                  <span className="text-sm text-muted-foreground">
                    {shopSubFlow === "appointment" ? "Appointment ID:" : "Order ID:"}
                  </span>
                  <span className="font-mono font-bold text-primary text-lg">{successOrder.orderId}</span>
                </div>



                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild variant="outline" size="lg">
                    <Link href="/profile/orders">View My Orders</Link>
                  </Button>
                  <Button asChild size="lg">
                    <Link href="/gems">Continue Shopping</Link>
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </div>
        {step<3 && <PurchaseSummary checkout shipping={step===0?undefined:shippingCost} appointment={flow==="shop" && shopSubFlow==="appointment"}/>}
      </div>
    </div>
  );
}
