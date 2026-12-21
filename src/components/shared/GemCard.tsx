import { StoreImage } from "@/components/shared/StoreImage";
import { SaveStone, CompareStone } from "@/components/shared/StoneActions";
import { useState } from "react";
import { Link } from "wouter";
import { Eye, ArrowUpRight, Gem as Stone } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import type { Gem } from "@/api-client";

export function sellingPrice(gem: Gem) {
  return gem.discountedPrice != null && gem.discountedPrice < gem.price ? gem.discountedPrice : gem.price;
}

function Photo({ gem, hover = false }: { gem: Gem; hover?: boolean }) {

  const [failed, setFailed] = useState<string[]>([]);
  const [first, second] = (gem.images ?? []).filter(src => src && !failed.includes(src));
  if (!first) return <div className="grid size-full place-items-center bg-[#f2f0eb] text-primary"><Stone aria-label="Photo unavailable" size={32}/></div>;
  return (
    <div className="relative size-full overflow-hidden bg-[#f2f0eb]">
      <StoreImage sizes={hover ? "(min-width: 1024px) 25vw, 50vw" : "420px"} src={first} alt={gem.name} loading="lazy" onError={() => setFailed(old => [...old, first])}
        className="size-full object-cover motion-safe:transition-transform duration-500 group-hover:scale-105" />
      {hover && second && <StoreImage sizes="(min-width: 1024px) 25vw, 50vw" fetchPriority="low" src={second} alt="" loading="lazy" onError={() => setFailed(old => [...old, second])}
        className="absolute inset-0 size-full object-cover opacity-0 motion-safe:transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100" />}
    </div>
  );
}

export function GemCard({ gem, list = false, onAdd }: { gem: Gem; list?: boolean; onAdd?: () => void }) {
  const [hovered, setHovered] = useState(false);
  const format = useFormatCurrency();
  const price = sellingPrice(gem);
  const badge = gem.soldOut ? "Sold out" : price < gem.price ? Math.round(100 * (1 - price / gem.price)) + "% off" : gem.isFeatured ? "Featured" : "";
  const weight = gem.weight?.trim().replace(/^([\d.]+)$/, "$1 ct");
  const details = [weight, gem.shapeAndCut].filter(Boolean).join(" · ");
  const origin = [gem.country, gem.treatment].filter(Boolean).join(" · ");
  const href = "/gems/" + gem.id;
  const pricing = (
    <div className="flex flex-wrap items-baseline gap-x-2 text-sm font-bold text-primary sm:text-base">
      <span>{format(price)}</span>
      {price < gem.price && <del className="text-xs font-normal text-stone-500">{format(gem.price)}</del>}
    </div>
  );
  return (
    <article onPointerEnter={e=>{if(e.pointerType==="mouse") setHovered(true)}} className="group relative flex h-full min-w-0 flex-col border border-border bg-white transition-colors hover:border-[#b89554]">
      <div className={list ? "flex flex-1 items-center" : "flex flex-1 flex-col"}>
        <div className={list ? "relative aspect-square w-[35%] max-w-52 shrink-0" : "relative aspect-square w-full"}>
          <Photo gem={gem} hover={hovered}/>
          <div className="absolute right-1.5 top-1.5"><SaveStone gem={gem} icon/></div>
          {badge && <span className="absolute left-1 top-2 max-w-[calc(100%-48px)] truncate bg-[#003c2e] px-2 py-1 text-[11px] font-medium text-white">{badge}</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3 [overflow-wrap:anywhere] sm:p-5">
          <h3 className="font-serif text-xl font-semibold leading-tight text-primary sm:text-2xl">
            <Link href={href} className="line-clamp-2 after:absolute after:inset-0 after:z-[1] focus-visible:after:ring-2" title={gem.name}>{gem.name}</Link>
          </h3>
          {details && <p className="text-xs font-semibold sm:text-sm">{details}</p>}
          {origin && <p className="text-xs leading-5 text-stone-600">{origin}</p>}
          {list && gem.colour && <p className="text-xs text-stone-600">{gem.colour}</p>}
          <div className="mt-auto pt-2">{pricing}</div>
          <div className="relative z-[2] -my-1 w-fit text-xs font-semibold"><CompareStone gem={gem}/></div>
        </div>
      </div>
      <div className="relative z-[2] flex border-t">
        <Dialog>
          <DialogTrigger className="flex min-h-11 flex-1 items-center justify-center gap-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white" aria-label={"Quick view " + gem.name}>
            <Eye size={16}/> Quick view
          </DialogTrigger>
          <DialogContent aria-describedby={undefined} className="storefront [&>button]:grid [&>button]:size-9 [&>button]:place-items-center [&>button]:rounded-full [&>button]:bg-white [&>button]:text-primary [&>button]:opacity-100 max-h-[90dvh] w-[94vw] max-w-3xl overflow-y-auto p-5 md:grid-cols-2 md:items-center md:gap-7">
            <div className="mx-auto aspect-square w-full max-w-[min(34vh,340px)] md:max-w-none"><Photo gem={gem}/></div>
            <div className="min-w-0 space-y-4 [overflow-wrap:anywhere]">
              <DialogTitle className="pr-5 font-serif text-3xl text-primary">{gem.name}</DialogTitle>
              {gem.soldOut && <p>Sold out</p>}
              {pricing}
              <dl className="text-sm">
                {[["Weight",weight],["Cut",gem.shapeAndCut],["Colour",gem.colour],["Clarity",gem.clarity],["Dimensions",gem.size],["Origin",gem.country],["Treatment",gem.treatment]].map(([key,value]) =>
                  value && <div key={key} className="flex justify-between gap-4 border-b py-2"><dt className="text-stone-600">{key}</dt><dd className="text-right">{value}</dd></div>)}
              </dl>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm"><SaveStone gem={gem}/><CompareStone gem={gem}/></div>
              <Link href={href} className="flex items-center justify-center gap-3 bg-primary py-3 text-sm font-semibold text-white">View details <ArrowUpRight size={17}/></Link>
            </div>
          </DialogContent>
        </Dialog>
        {list && onAdd && <button disabled={gem.soldOut} onClick={onAdd} className="flex-1 bg-primary text-xs font-semibold text-white disabled:opacity-60">{gem.soldOut ? "Sold out" : "Add to cart"}</button>}
      </div>
    </article>
  );
}
