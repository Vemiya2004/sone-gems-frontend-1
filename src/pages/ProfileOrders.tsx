import { getGetUserOrdersQueryKey } from "@/api-client";
import React from "react";
import { Star } from "lucide-react";
import { sessionFetch } from "@/lib/sessionFetch";
import { Link } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useGetUserOrders } from "@/api-client";
import { formatDate, getStatusColor } from "@/lib/formatters";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { ProfileLayout } from "@/components/layout/ProfileLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingBag, ChevronRight } from "lucide-react";

export default function ProfileOrders() {
  const { user, token } = useAuth();
  const [eligible, setEligible] = React.useState<Purchase[]>([]);
  const [error, setError] = React.useState(false);
  React.useEffect(() => {
    let active = true;
    setError(false);
    setEligible([]);
    if (token && user?.role === "customer") {
      sessionFetch(reviewUrl + "/eligible", {headers: {"X-Sone-Session": token}})
        .then(response => {
          if (!response.ok) throw Error();
          return response.json();
        })
        .then(items => { if (active) setEligible(items); })
        .catch(() => { if (active) setError(true); });
    }
    return () => { active = false; };
  }, [token, user?.role]);
  const formatCurrency = useFormatCurrency();
  const { data: orders, isLoading } = useGetUserOrders(user?.id || "", { 
    query: { queryKey: getGetUserOrdersQueryKey(user?.id || ""), enabled: !!user?.id }
  });

  return (
    <ProfileLayout>
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Order History</CardTitle>
        </CardHeader>
        <CardContent>
          {error && <p role="status">Review options are temporarily unavailable. Please refresh to retry.</p>}
          {isLoading ? (
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-md" />
              ))}
            </div>
          ) : orders && orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map(order => (
                <section key={order.id}>
                <Link href={`/profile/orders/${order.id}`}>
                  <div className="group border border-border/50 bg-muted/10 hover:bg-muted/30 rounded-lg p-4 sm:p-6 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-semibold bg-primary/10 text-primary px-2 py-1 rounded">
                          {order.orderId}
                        </span>
                        <Badge className={`${getStatusColor(order.status)}`} variant="outline">
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-4">
                        <span>{formatDate(order.createdAt)}</span>
                        <span>•</span>
                        <span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-1/3">
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground mb-1">Total</div>
                        <div className="font-bold text-foreground">{formatCurrency(order.total)}</div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                </Link>
                {token && order.isPaid && String(order.status) === "delivered" &&
                  eligible.filter(item => item.purchase_id === order.id).map(item =>
                    <WriteReview key={item.id} item={item} token={token} onSaved={() =>
                      setEligible(items => items.filter(other => other.id !== item.id || other.purchase_id === order.id))} />
                  )}
                </section>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="font-medium text-lg mb-2">No orders yet</h3>
              <p className="text-muted-foreground">When you purchase gems, they will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </ProfileLayout>
  );
}

type Purchase = {id:string; name:string; purchase_id:string};
const reviewUrl = (import.meta.env.VITE_API_URL || "https://api.sonegems.store") + "/api/reviews";

function WriteReview({item,token,onSaved}:{item:Purchase;token:string;onSaved:()=>void}) {
  const [open,setOpen] = React.useState(false);
  const [stars,rate] = React.useState(0);
  const [body,write] = React.useState("");
  const [state,update] = React.useState<"idle"|"sending"|"saved"|"error">("idle");
  const busy = state === "sending";
  async function submit(event:React.FormEvent) {
    event.preventDefault();
    if (busy || !stars || !body.trim()) return;
    update("sending");
    try {
      const response = await sessionFetch(reviewUrl, {
        method:"POST",
        headers:{"X-Sone-Session":token,"Content-Type":"application/json"},
        body:JSON.stringify({gem:item.id,purchaseId:item.purchase_id,stars,body:body.trim()})
      });
      if (!response.ok) throw Error();
      update("saved");
      onSaved();
    } catch { update("error"); }
  }
  if (state === "saved") return <p className="py-4 text-primary" role="status">Thank you. Your review of {item.name} is awaiting approval.</p>;
  return <div className="border-b px-4 py-3">
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-medium">{item.name}</span>
      <button type="button" aria-expanded={open} disabled={busy} className="rounded-md border border-primary px-4 py-2 text-sm text-primary hover:bg-primary hover:text-white" onClick={()=>setOpen(!open)}>{open?"Cancel":"Review"}</button>
    </div>
    {open && <form onSubmit={submit} className="mt-4 grid gap-4">
      <fieldset disabled={busy}>
        <legend className="text-sm">Your rating {stars>0 && ("· "+stars+"/5")}</legend>
        <div className="flex">{[1,2,3,4,5].map(n=>
          <label key={n} className="cursor-pointer p-2">
            <input className="peer sr-only" type="radio" name="rating" required aria-label={n===1?"1 star":n+" stars"} checked={stars===n} onChange={()=>rate(n)}/>
            <Star aria-hidden="true" size={26} className={"peer-focus-visible:ring-2 "+(stars>=n?"fill-amber-400 text-amber-500":"text-stone-400")}/>
          </label>)}</div>
      </fieldset>
      <label className="text-sm">Your review
        <textarea required disabled={busy} maxLength={600} value={body} onChange={e=>write(e.target.value)} rows={4} className="mt-2 block w-full rounded-md border p-3" placeholder="How did the gem look in person? Please leave out personal details."/>
      </label>
      {state==="error" && <p role="alert">Could not save your review. Check your order and try again.</p>}
      <button disabled={busy||!stars||!body.trim()} className="justify-self-start rounded-md bg-primary px-5 py-3 text-white disabled:opacity-50">{busy?"Submitting…":"Submit review"}</button>
    </form>}
  </div>;
}
