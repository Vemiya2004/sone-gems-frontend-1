import { useShop } from "@/lib/storeContact";
import { SaveStone, CompareStone } from "@/components/shared/StoneActions";
import { getGetGemQueryKey, getGetRelatedGemsQueryKey } from "@/api-client";
import { PasswordInput } from "@/components/ui/password-input";
import React, { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetGem, useGetRelatedGems, useLogin } from "@/api-client";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { GemGallery } from "@/components/shared/GemGallery";
import { RecentlyViewed } from "@/components/shared/RecentlyViewed";
import { GemCard, sellingPrice } from "@/components/shared/GemCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Truck, Link2, ArrowRight, Plus, Minus, ShoppingBag, Loader2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";
import { useSignup } from "@/api-client";
import { EmailCode } from "@/components/auth/EmailCode";

export default function GemDetail() {
  const { id } = useParams<{ id: string }>();
  return <Product key={id} id={id!} />;
}

function Product({id}: {id:string}) {
  const shop = useShop();
  const { data: gem, isLoading, isError, refetch } = useGetGem(id!, { query: { queryKey: getGetGemQueryKey(id), enabled: !!id } });
  const { data: relatedGems } = useGetRelatedGems(id!, { query: { queryKey: getGetRelatedGemsQueryKey(id), enabled: !!id } });
  const { addItem } = useCart();
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const formatCurrency = useFormatCurrency();

  const [quantity, setQuantity] = useState(1);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingAddToCart, setPendingAddToCart] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [signupForm, setSignupForm] = useState({ name: "", email: "", username: "", password: "" });

  const loginMutation = useLogin();
  const [code, setCode] = useState("");
  const registerMutation = useSignup({ mutation: { gcTime: 0 } });

  const handleAddToCart = () => {
    if (!gem || gem.soldOut || quantity > gem.stock) return;
    if (!isAuthenticated) {
      setPendingAddToCart(true);
      setShowAuthModal(true);
      return;
    }
    addItem(gem, quantity);
    toast({ title: "Added to Cart", description: `${quantity}x ${gem.name} added to your cart.` });
  };

  const handleAuthSuccess = (token: string, user: any) => {
    login(token, user);
    setCode("");
    setSignupForm({ name: "", email: "", username: "", password: "" });
    setLoginForm({ username: "", password: "" });
    setShowAuthModal(false);
    if (pendingAddToCart && gem && !gem.soldOut && quantity <= gem.stock) {
      addItem(gem, quantity);
      toast({ title: "Added to Cart", description: `${quantity}x ${gem.name} added to your cart.` });
      setPendingAddToCart(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ data: loginForm }, {
      onSuccess: (data: any) => handleAuthSuccess(data.token, data.user),
      onError: (err: any) => toast({ title: "Login failed", description: err.message, variant: "destructive" }),
    });
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (Array.from(signupForm.password).length < 12 || !signupForm.password.trim() ||
        new TextEncoder().encode(signupForm.password).length > 72) {
      toast({ title: "Use at least 12 characters and at most 72 bytes for your password.", variant: "destructive" });
      return;
    }
    registerMutation.mutate({ data: { ...signupForm, code } }, {
      onSuccess: (data: any) => handleAuthSuccess(data.token, data.user),
      onError: (err: any) => toast({ title: "Sign up failed", description: err.message, variant: "destructive" }),
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!gem) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold mb-4">{isError ? "Unable to load gemstone" : "Gemstone not found"}</h1>
        {isError && <Button className="mr-2" onClick={()=>refetch()}>Retry</Button>}
        <Button asChild><Link href="/gems">Back to Collection</Link></Button>
      </div>
    );
  }

  const price = sellingPrice(gem);
  const available = !gem.soldOut && gem.stock > 0;
  const weight = gem.weight?.trim().replace(/^([\d.]+)$/, "$1 ct");
  const facts = [
    ["Weight", weight], ["Shape & cut", gem.shapeAndCut],
    ["Colour", gem.colour], ["Clarity", gem.clarity],
    ["Origin", gem.country], ["Treatment", gem.treatment],
    ["Dimensions", gem.size], ["Gem type", gem.gemType],
  ].filter(([,value]) => value?.trim());
  const url = window.location.origin + window.location.pathname;
  const inquiry = (question: string) => shop.whatsapp + "?text=" +
    encodeURIComponent("Hello " + shop.name + ", I'm interested in " + gem.name + ". " + question + "\n" + url);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({title:"Product link copied"});
    } catch {
      window.prompt("Copy this product link", url);
    }
  };
  const cartButton = <Button className="h-12 min-w-0 flex-1 gap-2 text-sm" onClick={handleAddToCart}>
    <ShoppingBag size={17}/>Add to cart
  </Button>;
  const related = Array.isArray(relatedGems) ? relatedGems.filter(g=>g.id!==gem.id && !g.soldOut).slice(0,4) : [];

  return (
    <div className="detail-page mx-auto max-w-[1400px] px-4 pb-16 sm:px-8 lg:px-14">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 py-5 text-xs text-stone-600 md:py-8 md:text-sm">
        <Link href="/" className="hover:underline">Home</Link> /
        <Link href="/gems" className="hover:underline">Collections</Link> /
        <Link className="truncate text-primary hover:underline" href={"/gems?category="+encodeURIComponent(gem.category)}>{gem.category}</Link>
        <button onClick={copyLink} className="ml-auto inline-flex shrink-0 items-center gap-2 py-2 text-primary"><Link2 size={17}/>Copy link</button>
      </nav>
      <div className="grid items-start gap-6 md:grid-cols-[1.1fr_1fr] md:gap-9 lg:gap-16">
        <div className="min-w-0 md:sticky md:top-28">
          <GemGallery key={gem.id} gem={gem}/>
        </div>
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
            <span className={available?"size-2 rounded-full bg-emerald-700":"size-2 rounded-full bg-stone-400"}/>
            {available ? (gem.stock===1 ? "One available" : gem.stock+" in stock") : "Sold out"}
          </div>
          <h1 className="text-[36px] text-primary lg:text-[52px]">{gem.name}</h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <strong className="text-xl font-semibold md:text-2xl">{formatCurrency(price)}</strong>
            {price<gem.price && <><del className="text-stone-500">{formatCurrency(gem.price)}</del><span className="text-sm text-primary">{Math.round(100*(1-price/gem.price))}% off</span></>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-6 text-sm font-medium"><SaveStone gem={gem}/><CompareStone gem={gem}/></div>
          {facts.length>0 && <dl className="my-6 grid grid-cols-2 gap-x-4 gap-y-4 border-y py-5">
            {facts.map(([label,value])=><div key={label}>
              <dt className="mb-1 text-xs text-stone-600">{label}</dt>
              <dd className="text-sm font-semibold md:text-base">{value}</dd>
            </div>)}
          </dl>}
          {gem.description && <p className="my-5 whitespace-pre-line text-sm leading-6 text-stone-700">{gem.description}</p>}
          {available && <div className="mt-5 flex gap-3 max-md:[&>button]:hidden max-md:empty:hidden">
            {gem.stock>1 && <div className="flex items-center border bg-white">
              <Button variant="ghost" size="icon" aria-label="Decrease quantity" disabled={quantity<=1} onClick={()=>setQuantity(quantity-1)}><Minus/></Button>
              <span className="w-6 text-center">{quantity}</span>
              <Button variant="ghost" size="icon" aria-label="Increase quantity" disabled={quantity>=gem.stock} onClick={()=>setQuantity(quantity+1)}><Plus/></Button>
            </div>}
            {cartButton}
          </div>}
          <a target="_blank" rel="noopener noreferrer" href={inquiry(available?"Could you tell me more about this stone?":"Do you have a similar stone available?")} className="mt-3 flex min-h-12 items-center justify-center gap-2 border border-primary px-2 text-sm font-semibold text-primary hover:bg-primary/5">
            <FaWhatsapp size={19}/>{available?"Ask on WhatsApp":"Ask about similar stones"}
          </a>
          <div className="mt-6 border-t text-sm">
            <details className="group border-b">
              <summary className="flex cursor-pointer list-none items-center gap-3 py-4 font-medium"><FileText size={17}/>Gemstone report<Plus size={16} className="ml-auto group-open:rotate-45"/></summary>
              <p className="pb-4 leading-6 text-stone-600">Ask whether a laboratory report is available for this stone before ordering. <a className="text-primary underline underline-offset-4" href={inquiry("Is there a laboratory report for this stone? If so, could you send me a copy?")} target="_blank" rel="noopener noreferrer">Request a report</a></p>
            </details>
            <Link href="/shipping" className="flex items-center gap-3 border-b py-4 font-medium"><Truck size={17}/>Shipping &amp; returns<ArrowRight size={16} className="ml-auto"/></Link>
          </div>
        </div>
      </div>
      {related.length>0 && <section className="mt-14 border-t pt-9 md:mt-20">
        <h2 className="mb-6 text-4xl text-primary">Similar gemstones</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">{related.map(g=><GemCard key={g.id} gem={g}/>)}</div>
      </section>}
      <RecentlyViewed key={gem.id} id={gem.id} exclude={related.map(g=>g.id)}/>
      {available && <div className="purchase-bar fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
        <span className="max-w-[45%] text-sm font-semibold">{formatCurrency(price*quantity)}</span>{cartButton}
      </div>}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl">Sign in to Continue</DialogTitle>
            <p className="text-sm text-muted-foreground">Please log in or create an account to add items to your cart.</p>
          </DialogHeader>
          <Tabs value={authTab} onValueChange={(v) => setAuthTab(v as "login" | "signup")}>
            <TabsList className="grid grid-cols-2 w-full mb-4">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label>Username or Email</Label>
                  <Input required value={loginForm.username} onChange={e => setLoginForm(f => ({ ...f, username: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <PasswordInput required value={loginForm.password} onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))} />
                </div>
                <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                  {loginMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Login &amp; Add to Cart
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input required value={signupForm.name} onChange={e => setSignupForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" required value={signupForm.email} onChange={e => { setCode(""); setSignupForm(f => ({ ...f, email: e.target.value })); }} />
                </div>
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input required value={signupForm.username} onChange={e => setSignupForm(f => ({ ...f, username: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Password</Label>
                  <PasswordInput required value={signupForm.password} onChange={e => setSignupForm(f => ({ ...f, password: e.target.value }))} />
                </div>
                <EmailCode email={signupForm.email} purpose="signup" code={code} setCode={setCode} />
                <Button type="submit" className="w-full" disabled={registerMutation.isPending || !/^\d{8}$/.test(code)}>
                  {registerMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Create Account &amp; Add to Cart
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
