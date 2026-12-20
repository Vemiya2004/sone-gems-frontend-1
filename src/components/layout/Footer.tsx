import { useShop } from "@/lib/storeContact";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";


const groups = [
  {title:"Shop", links:[["All gemstones","/gems?view=all"],["Sapphires","/gems?category=Sapphire"],["Rubies","/gems?category=Ruby"],["Emeralds","/gems?category=Emerald"],["Alexandrite","/gems?category=Alexandrite"]]},
  {title:"Discover",links:[["Our story","/about"],["Gemstones A–Z","/educational"],["Blog","/blog"],["Wishlist","/wishlist"],["Compare","/compare"]]},
  {title:"Help",links:[["Shipping & returns","/shipping"],["Gem reports","/certification"],["Jewellery care","/care"],["Contact us","/contact"]]},
];
export function Footer(){
  const shop = useShop();
  return <footer className="bg-[#003b2c] text-white">
    <div className="mx-auto max-w-[1440px] px-6 pt-11 pb-20 md:px-[6%] md:pt-16 md:pb-9">
      <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 lg:grid-cols-[1.65fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex min-w-0 flex-col items-start gap-2 text-sm md:col-span-3 lg:col-span-1">
          <Link href="/" className="font-serif text-4xl font-semibold">{shop.name}</Link>
          <p className="mb-3 text-white/75">{shop.location}</p>
          <a href={shop.tel}>{shop.phone}</a>
          <a className="[overflow-wrap:anywhere]" href={"mailto:"+shop.email}>{shop.email}</a>
          <a className="mt-2 inline-flex items-center gap-2 border-b border-[#d8ba80] pb-1" href={shop.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={15}/></a>
        </div>
        {groups.map(group=><div key={group.title} className="last:col-span-2 md:last:col-span-1">
          <h2 className="mb-4 font-serif text-2xl font-semibold text-[#edcf98]">{group.title}</h2>
          <ul className="space-y-3 text-sm text-white/85">{group.links.map(([label,path])=><li key={path}><Link href={path} className="hover:text-white hover:underline underline-offset-4">{label}</Link></li>)}</ul>
        </div>)}
      </div>
      <div className="mt-10 flex flex-wrap gap-5 border-t border-white/20 pt-6 text-xs text-white/80 md:pr-16">
        <span className="mr-auto">© {new Date().getFullYear()} {shop.name}</span>
        <Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms of service</Link>
      </div>
    </div>
  </footer>;
}
