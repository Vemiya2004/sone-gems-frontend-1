import { useShop } from "@/lib/storeContact";
import { ArrowUpRight, Mail, Phone, MapPin } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

import { Button } from "@/components/ui/button";

export default function Contact(){
  const shop = useShop();
  function draft(event: React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = [form.get("message"),"",form.get("name"),form.get("email"),form.get("phone")].filter(v=>v!==null).join("\n");
    window.location.href="mailto:"+shop.email+"?subject="+encodeURIComponent(String(form.get("subject")||"Gemstone enquiry"))+"&body="+encodeURIComponent(body);
  }
  return <section className="mx-auto grid max-w-[1220px] items-start gap-8 px-5 py-10 md:grid-cols-[2fr_3fr] md:gap-14 md:px-10 md:py-16">
    <div className="min-w-0">
      <h1 className="text-5xl text-primary lg:text-6xl">Contact us</h1>
      <p className="my-6 max-w-sm leading-7 text-stone-600">Interested in a gemstone? Include its name or product link so we can check the exact piece for you.</p>
      <a className="inline-flex items-center gap-3 bg-primary px-5 py-3 text-sm font-semibold text-white" href={shop.whatsapp} target="_blank" rel="noopener noreferrer"><FaWhatsapp size={19}/>Chat on WhatsApp <ArrowUpRight size={16}/></a>
      <div className="mt-8 divide-y border-y text-sm [overflow-wrap:anywhere] [&>*]:flex [&>*]:items-center [&>*]:gap-3 [&>*]:py-4 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-primary">
        <a href={shop.tel}><Phone/>{shop.phone}</a>
        <a className="[overflow-wrap:anywhere]" href={"mailto:"+shop.email}><Mail/>{shop.email}</a>
        <p><MapPin/>{shop.location}</p>
      </div>
      <p className="mt-4 text-sm text-stone-600">Please confirm a time and directions before visiting.</p>
    </div>
    <form onSubmit={draft} className="grid min-w-0 gap-5 border bg-white p-5 text-sm sm:grid-cols-2 lg:p-9 [&_input]:mt-2 [&_input]:h-11 [&_input]:w-full [&_input]:border [&_input]:px-3">
      <h2 className="text-3xl text-primary sm:col-span-2">Email an enquiry</h2>
      <label className="min-w-0">Name<input name="name" required autoComplete="name"/></label>
      <label className="min-w-0">Email address<input name="email" type="email" required autoComplete="email"/></label>
      <label className="min-w-0">Phone (optional)<input name="phone" type="tel" autoComplete="tel"/></label>
      <label className="min-w-0">Subject<input name="subject" placeholder="Showroom visit"/></label>
      <label className="sm:col-span-2">Message<textarea className="mt-2 block w-full border p-3" name="message" rows={5} required placeholder="Which gemstone would you like to see?"/></label>
      <div className="sm:col-span-2">
        <Button type="submit" className="h-12 w-full">Open email draft <ArrowUpRight size={16}/></Button>
        <p className="mt-3 text-xs leading-5 text-stone-600">Review and send the draft in your email app. If it doesn’t open, email {shop.email} directly.</p>
      </div>
    </form>
  </section>
}
