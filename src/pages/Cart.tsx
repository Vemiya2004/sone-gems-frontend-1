import { StoreImage } from "@/components/shared/StoreImage";
import { Link } from "wouter";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useSettings } from "@/context/SettingsContext";
import { Button } from "@/components/ui/button";

export function PurchaseSummary({shipping,checkout=false,appointment=false}:{shipping?:number;checkout?:boolean;appointment?:boolean}) {
  const {items,total,itemCount}=useCart();
  const format=useFormatCurrency();
  const {t}=useSettings();
  return <aside className="min-w-0 border bg-white p-5 sm:p-7 lg:sticky lg:top-28">
    <div className="flex items-center justify-between gap-2 border-b pb-5">
      <h2 className="text-3xl text-primary">{t("Order Summary")}</h2>
      {checkout && <Link href="/cart" className="text-sm underline underline-offset-4">Edit</Link>}
    </div>
    {checkout && <ul className="space-y-4 border-b py-5">
      {items.map(item=><li key={item.gemId} className="flex items-center gap-3 text-sm">
        {item.image && <StoreImage sizes="144px" loading="lazy" src={item.image} alt="" className="size-14 shrink-0 object-cover"/>}
        <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">{item.name}<div className="mt-1 text-xs text-stone-600">Qty {item.quantity}</div></div>
        <span className="font-semibold">{format(item.price*item.quantity)}</span>
      </li>)}
    </ul>}
    <dl className="space-y-4 py-5 text-sm">
      <div className="flex flex-wrap justify-between gap-2"><dt>{t("Subtotal")} ({itemCount})</dt><dd>{format(total)}</dd></div>
      <div className="flex flex-wrap justify-between gap-2"><dt>{t("Shipping")}</dt><dd>{shipping===undefined ? (checkout?"Choose a method":t("Calculated at checkout")) : shipping===0?t("Free"):format(shipping)}</dd></div>
      <div className="flex flex-wrap justify-between gap-2 border-t pt-5 text-lg font-semibold text-primary">
        <dt>{appointment?"Item value":shipping===undefined?t("Estimated Total"):t("Total")}</dt><dd>{format(total+(shipping??0))}</dd>
      </div>
    </dl>
    {appointment && <p className="text-sm text-stone-600">No payment due when booking.</p>}
    {!checkout && <>
      <Button asChild className="h-12 w-full"><Link href="/checkout">Proceed to checkout <ArrowRight size={17}/></Link></Button>
      <Link href="/shipping" className="mt-5 block text-center text-sm text-primary underline underline-offset-4">Shipping &amp; returns</Link>
    </>}
  </aside>;
}

export default function Cart() {
  const {items,updateQuantity,removeItem,itemCount}=useCart();
  const format=useFormatCurrency();
  if(!items.length) return <div className="mx-auto grid min-h-[58vh] max-w-xl place-content-center gap-5 px-5 text-center">
    <ShoppingBag size={40} strokeWidth={1.25} className="mx-auto text-primary"/>
    <h1 className="text-4xl text-primary sm:text-5xl">Your cart is empty</h1>
    <Button asChild className="mx-auto h-12 px-7"><Link href="/gems?view=all">Explore gemstones <ArrowRight size={16}/></Link></Button>
    <Link href="/wishlist" className="text-sm underline underline-offset-4">View wishlist</Link>
  </div>;
  return <section className="mx-auto min-h-[65vh] max-w-[1340px] px-4 py-8 md:px-10 md:py-14">
    <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-4xl text-primary md:text-5xl">Shopping cart <span className="text-2xl text-stone-500">({itemCount})</span></h1>
      <Link className="text-sm font-medium text-primary underline underline-offset-4" href="/gems?view=all">Continue shopping</Link>
    </div>
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
      <ul className="min-w-0 divide-y border-y">
        {items.map(item=><li key={item.gemId} className="flex items-start gap-4 py-5 sm:gap-6 sm:py-7">
          <Link href={"/gems/"+item.gemId} aria-label={"View "+item.name} className="grid size-20 shrink-0 place-items-center bg-muted min-[375px]:size-24 sm:size-36">
            {item.image?<StoreImage sizes="144px" loading="lazy" src={item.image} alt="" className="size-full object-cover"/>:<ShoppingBag/>}
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-1 sm:gap-4">
              <Link href={"/gems/"+item.gemId} className="font-serif text-xl font-semibold leading-tight text-primary [overflow-wrap:anywhere] hover:underline sm:text-3xl">{item.name}</Link>
              <strong className="text-sm sm:text-base">{format(item.price*item.quantity)}</strong>
            </div>
            {item.quantity>1 && <p className="mt-2 text-xs text-stone-600">{format(item.price)} each</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:mt-7">
              <div className="flex items-center border bg-white text-sm">
                <button aria-label={"Decrease quantity of "+item.name} className="grid size-9 place-items-center disabled:opacity-30" disabled={item.quantity<=1} onClick={()=>updateQuantity(item.gemId,item.quantity-1)}><Minus size={14}/></button>
                <span aria-live="polite" className="w-6 text-center">{item.quantity}</span>
                <button aria-label={"Increase quantity of "+item.name} className="grid size-9 place-items-center disabled:opacity-30" disabled={item.stock!=null && item.quantity>=item.stock} onClick={()=>updateQuantity(item.gemId,item.quantity+1)}><Plus size={14}/></button>
              </div>
              <button aria-label={"Remove "+item.name} className="flex items-center gap-1 py-2 text-xs text-stone-600 hover:text-destructive" onClick={()=>removeItem(item.gemId)}><Trash2 size={14}/>Remove</button>
            </div>
          </div>
        </li>)}
      </ul>
      <PurchaseSummary/>
    </div>
  </section>;
}
