import { StoreImage } from "@/components/shared/StoreImage";
import { useShop } from "@/lib/storeContact";
import {Link} from "wouter";
import {ArrowRight} from "lucide-react";

export default function About(){
  const shop = useShop();
  return <div className="mx-auto max-w-[1390px] px-5 py-8 md:px-[5%] md:py-14">
    <section className="grid bg-[#003b2c] text-white md:grid-cols-[2fr_3fr]">
      <div className="self-center p-7 md:p-10 lg:p-14">
        <h1 className="text-5xl lg:text-6xl">Our story</h1>
        <p className="my-6 max-w-md leading-7 text-white/90 [overflow-wrap:anywhere]">{shop.story}</p>
        <Link href="/gems?view=all" className="inline-flex items-center gap-4 border-b border-[#edcf98] pb-2 text-sm">Explore the collection <ArrowRight size={16}/></Link>
      </div>
      <StoreImage sizes="(min-width: 768px) 55vw, 100vw" className="h-full min-h-52 w-full object-cover md:min-h-96" src="/images/banner3.png" alt="Examining the facets of a green stone through a loupe"/>
    </section>
    <section className="mx-auto grid max-w-5xl items-center gap-7 py-12 md:grid-cols-2 md:gap-16 md:py-20">
      <StoreImage loading="lazy" sizes="(min-width: 768px) 500px, 100vw" src="/images/banner1.png" alt="Gemstone display cases in a showroom" className="aspect-[4/3] w-full object-cover"/>
      <div>
        <h2 className="text-4xl text-primary md:text-5xl">See it in person</h2>
        <p className="my-5 leading-7 text-stone-700">Save the pieces you like, then compare their weight, cut and dimensions side by side. To see a particular stone, contact us to confirm availability before your visit.</p>
        <Link className="inline-flex items-center gap-4 bg-primary px-5 py-3 text-sm text-white" href="/contact">Plan a visit <ArrowRight size={16}/></Link>
      </div>
    </section>
  </div>
}
