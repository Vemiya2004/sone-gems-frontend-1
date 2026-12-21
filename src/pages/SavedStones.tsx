import { StoreImage } from "@/components/shared/StoreImage";
import { useState, useLayoutEffect } from "react";
import { Link } from "wouter";
import { ArrowRight, Heart, Scale, X } from "lucide-react";
import { useQueries } from "@tanstack/react-query";
import { getGem, getGetGemQueryKey, type Gem } from "@/api-client";
import { useFormatCurrency } from "@/hooks/useFormatCurrency";
import { useSelections,compareLimit } from "@/context/Selections";
import { GemCard, sellingPrice } from "@/components/shared/GemCard";
import { CollectionLinks, SaveStone } from "@/components/shared/StoneActions";

const browse="/gems?view=all";
function Comparison({gems}:{gems:Gem[]}) {
  const {compare,toggle}=useSelections();
  const format=useFormatCurrency();
  const [differences,setDifferences]=useState(false);
  const rows:[string,(g:Gem)=>string|null|undefined][]=[
    ["Price",g=>format(sellingPrice(g))],
    ["Weight",g=>g.weight?.trim().replace(/^([\d.]+)$/, "$1 ct")],
    ["Shape & cut",g=>g.shapeAndCut],["Colour",g=>g.colour],["Clarity",g=>g.clarity],
    ["Origin",g=>g.country],["Treatment",g=>g.treatment],["Dimensions",g=>g.size],
    ["Gem type",g=>g.gemType||g.category],["Availability",g=>g.soldOut||g.stock===0?"Sold out":"In stock"]
  ];
  const visible=rows.map(([title,get])=>({title,values:gems.map(g=>get(g)?.trim()||"—")}))
    .filter(({values})=>values.some(v=>v!=="—") && (gems.length<2 || !differences || new Set(values).size>1));
  return <>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
      {gems.length>1 ? <label className="inline-flex cursor-pointer items-center gap-2"><input type="checkbox" className="size-4 accent-primary" checked={differences} onChange={e=>setDifferences(e.target.checked)}/>Show differences only</label>
        : <p>Choose another gemstone to compare the two.</p>}
      {compare.length<compareLimit && <Link className="font-semibold text-primary underline underline-offset-4" href={browse}>+ Add gemstone</Link>}
    </div>
    {gems.length>1 && <p className="mb-3 text-xs text-stone-600 sm:hidden">Swipe to compare all {gems.length} stones →</p>}<div className="overflow-x-auto border bg-white">
      <table className="w-full table-fixed text-left text-sm [overflow-wrap:anywhere]" style={{minWidth:100+gems.length*130}}>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-10 w-[100px] bg-[#f3f1eb] px-3 text-sm font-semibold text-primary md:w-44 md:px-6">Gemstone</th>
            {gems.map(g=><th key={g.id} scope="col" className="relative border-l p-2 align-top md:p-5">
              <button aria-label={"Remove from comparison: "+g.name} className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white text-primary shadow-sm md:right-6 md:top-6" onClick={()=>toggle("compare",g.id)}><X size={16}/></button>
              <Link href={"/gems/"+g.id} className="block hover:underline">
                {g.images?.[0] && <StoreImage sizes="(min-width: 960px) 320px, 48vw" className="mb-3 aspect-square w-full bg-muted object-cover md:aspect-[1.45]" src={g.images[0]} alt=""/>}
                <span className="font-serif text-lg font-semibold leading-tight text-primary md:text-2xl">{g.name}</span>
              </Link>
              <SaveStone gem={g}/>
            </th>)}
          </tr>
        </thead>
        <tbody>
          {visible.map(({title,values})=><tr key={title} className="border-t">
            <th scope="row" className="sticky left-0 bg-[#f3f1eb] p-3 text-xs font-medium md:px-6 md:text-sm">{title}</th>
            {values.map((v,i)=><td key={gems[i].id} className={"border-l px-3 py-4 md:px-5 "+(title==="Price"?"font-bold text-primary md:text-lg":"")}>{v}</td>)}
          </tr>)}
          {!visible.length && <tr><td colSpan={1+gems.length} className="p-5">No differences in the listed details.</td></tr>}
          <tr className="border-t"><td className="sticky left-0 bg-[#f3f1eb]"/>{gems.map(g=><td className="border-l p-2 md:p-5" key={g.id}>
            <Link className="block bg-primary py-3 text-center font-semibold text-white" href={"/gems/"+g.id}>View details</Link>
          </td>)}</tr>
        </tbody>
      </table>
    </div>
    <p className="mt-4 text-xs text-stone-600">A dash means the detail is unavailable.</p>
  </>;
}

export default function SavedStones({kind}:{kind:"wishlist"|"compare"}) {
  useLayoutEffect(()=>{ window.scrollTo({top:0,behavior:"instant"}); },[kind]);
  const selections=useSelections();
  const ids=selections[kind];
  const wish=kind==="wishlist";
  const [limit,setLimit]=useState(12);
  const results=useQueries({queries:ids.slice(0,limit).map(id=>({
    queryKey:getGetGemQueryKey(id), queryFn:({signal}: {signal:AbortSignal})=>getGem(id,{signal}), retry:false, staleTime:0
  }))});
  const gems=results.flatMap(r=>r.data?[r.data]:[]);
  return <section className="mx-auto max-w-[1360px] px-4 py-8 md:px-12 md:py-14">
    <CollectionLinks/>
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-4xl text-primary md:text-5xl">{wish?"My wishlist":"Compare gemstones"}</h1>
      <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline" href={browse}>Browse gemstones <ArrowRight size={17}/></Link>
    </div>
    {!ids.length && <div className="grid min-h-72 place-items-center border bg-white p-6 text-center"><div className="space-y-5">
      {wish?<Heart className="mx-auto text-primary" size={36}/>:<Scale className="mx-auto text-primary" size={36}/>}
      <h2 className="text-3xl">{wish?"Your wishlist is empty":"Select up to three gemstones"}</h2>
      <p className="text-sm">{wish?"Tap the heart on a gemstone to save it here.":"Select Compare on a gemstone to see its details here."}</p>
      <Link href={browse} className="inline-block bg-primary px-6 py-3 text-sm text-white">Explore collection</Link>
    </div></div>}
    {results.some(r=>r.isLoading) && <p role="status" className="py-4">Loading gemstones…</p>}
    {results.map((r,i)=>r.isError && !r.data && <div className="mb-4 flex flex-wrap gap-4 border p-4 text-sm" key={ids[i]}>
      Could not load gemstone {i+1}.
      <button className="underline" onClick={()=>r.refetch()}>Try again</button>
      <button className="underline" onClick={()=>selections.toggle(kind,ids[i])}>Remove</button>
    </div>)}
    {wish ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4">{gems.map(g=><GemCard key={g.id} gem={g}/>)}</div>
      : gems.length>0 && <Comparison gems={gems}/>}
    {ids.length>limit && <button className="mt-6 border px-5 py-3" onClick={()=>setLimit(n=>n+12)}>Show more</button>}
    <p className="mt-7 text-sm text-stone-600">Saved in this browser. Guest and account lists are separate.</p>
  </section>;
}
