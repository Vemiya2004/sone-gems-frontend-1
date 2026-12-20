import { Heart, Check, Scale } from "lucide-react";
import { Link } from "wouter";
import type { Gem } from "@/api-client";
import { useSelections } from "@/context/Selections";

export function SaveStone({gem,icon=false}:{gem:Gem;icon?:boolean}) {
  const {wishlist,toggle}=useSelections();
  const saved=wishlist.includes(gem.id);
  return <button type="button" aria-label={(saved?"Remove from wishlist: ":"Save to wishlist: ")+gem.name} aria-pressed={saved}
    onClick={()=>toggle("wishlist",gem.id)}
    className={icon?"relative z-[3] grid size-9 place-items-center rounded-full bg-white/95 text-primary shadow-sm hover:bg-white":"inline-flex min-h-10 items-center gap-2 text-sm font-medium text-primary hover:underline"}>
    <Heart size={18} className={saved?"fill-current text-rose-700":""}/>
    {!icon && (saved?"Saved":"Save to wishlist")}
  </button>;
}
export function CompareStone({gem}:{gem:Gem}) {
  const {compare,toggle}=useSelections();
  const selected=compare.includes(gem.id);
  return <button type="button" onClick={()=>toggle("compare",gem.id)} aria-pressed={selected}
    aria-label={(selected?"Remove from comparison: ":"Compare: ")+gem.name}
    className="inline-flex min-h-10 items-center justify-center gap-1.5 text-primary hover:underline">
    {selected?<Check size={16}/>:<Scale size={16}/>}{selected?"Selected":"Compare"}
  </button>;
}
export function CollectionLinks(){
  const {wishlist,compare}=useSelections();
  return <div className="mb-6 flex flex-wrap gap-6 border-b text-sm font-semibold text-primary">
    {[{href:"/wishlist",title:"Wishlist",count:wishlist.length,icon:Heart},{href:"/compare",title:"Compare",count:compare.length,icon:Scale}].map(({href,title,count,icon:Icon})=>
      <Link key={href} href={href} className="inline-flex items-center gap-2 border-b-2 border-transparent pb-3 aria-[current=page]:border-primary hover:border-secondary" aria-current={window.location.pathname===href?"page":undefined}>
        <Icon size={17}/>{title} ({count})
      </Link>)}
  </div>
}
