import {useEffect,useState} from "react"
import stones from "../stones.json"
import {Link} from "wouter"
import {MessageCircle,X} from "lucide-react"
import {useListGems} from "@/api-client"
import {useFormatCurrency} from "@/hooks/useFormatCurrency"

const list=[...stones].sort((a,b)=>a.name.localeCompare(b.name))
export function Education(){
 useEffect(()=>{
   const original=document.title
   document.title="Gemstones A–Z | Sone Gems"
   return ()=>{ document.title=original }
 },[])
 const [q,set]=useState("")
 const [letter,pick]=useState("")
 const results=list.filter(s=>s.name.startsWith(letter)&&s.name.toLowerCase().includes(q.trim().toLowerCase()))
 return <section className="container mx-auto px-5 py-16">
 <p className="uppercase tracking-widest text-xs text-primary">Educational · Sone Gems</p>
 <h1 className="my-4 font-serif text-5xl">Gemstones A–Z</h1>
 <p>Explore gem materials, varieties and minerals. Reference images may show rough specimens.</p>
 <input type="search" aria-label="Search gemstone names" className="my-6 w-full max-w-md rounded-full border px-5 py-3" placeholder="Search by name" value={q} onChange={e=>{set(e.target.value);pick("")}}/>
 <div className="flex flex-wrap gap-1">{["",..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map(l=><button key={l} disabled={!list.some(s=>s.name.startsWith(l))} aria-pressed={l===letter} className="rounded-full min-w-9 p-2 disabled:opacity-30 aria-pressed:bg-primary aria-pressed:text-white" onClick={()=>{pick(l);set("")}}>{l||"All"}</button>)}</div>
 <p className="my-5">{results.length} entries · Descriptions from Wikipedia contributors, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. See each photo for credit and licence.</p>
 <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{results.map(s=><article key={s.name} className="overflow-hidden rounded-xl border bg-white">
 <a href={s.file}><img loading="lazy" referrerPolicy="no-referrer" className="aspect-[4/3] w-full object-contain bg-stone-100" alt={s.name} src={s.img}/></a>
 <div className="p-5"><h2 className="text-2xl font-semibold">{s.name}</h2><p className="my-3">{s.detail}</p>
 <a className="underline" href={s.url}>Read more ↗</a> <p className="mt-3 text-xs break-words text-stone-600"><a className="underline" href={s.file}>Photo · {s.credit||"Wikimedia Commons"}</a> · <a className="underline" href={s.terms?.startsWith("https://")?s.terms:s.file}>{s.license}</a></p></div></article>)}</div></section>
}

function Answers(){
 const [query,set]=useState("")
 const {data,isError}=useListGems({limit:100},{query:{staleTime:0,refetchOnMount:"always"}})
 const format=useFormatCurrency()
 const si=/[\u0d80-\u0dff]/.test(query)
 const q=query.toLowerCase()
 const stone=/නිල්|සැෆයර්/.test(q)?"sapphire":/රතු මැණික්/.test(q)?"ruby":/පච්ච/.test(q)?"emerald":list.find(s=>q.includes(s.name.toLowerCase()))?.name.toLowerCase()
 const blue=/blue|නිල්/.test(q)
 const items=data?.gems.filter(g=>stone&&g.name.toLowerCase().includes(stone)&&(!blue||/blue/i.test(g.name))&&!g.soldOut && (g.stock??1)>0)
 return <><p>Ask about a gem · English / සිංහල</p>
 <form className="flex gap-1 my-3" onSubmit={e=>{e.preventDefault();set(String(new FormData(e.currentTarget).get("q")).trim())}}>
 <input required maxLength={180} className="min-w-0 flex-1 rounded border p-2" name="q" aria-label="Gem question" placeholder="Blue sapphire prices?"/><button className="rounded bg-primary px-3 text-white">Ask</button></form>
 <div aria-live="polite">{query&&<>
 <p className="break-words font-medium">{query}</p>
 {stone==="sapphire"&&<p className="my-3">{si?"නිල් මැණික් ශ්‍රී ලංකාව, මැඩගස්කරය සහ මියන්මාරය වැනි රටවලින් ලැබෙනවා. නිශ්චිත ගලේ රට වාර්තාවෙන් බලන්න.":"Sapphires occur in Sri Lanka, Madagascar and Myanmar, among other places. Check the individual stone’s report for origin."}</p>}
 {items?.length?<><p>{si?"අපේ වෙළඳසැලේ මිල උදාහරණ":"Examples from our shop"}</p>{items.slice(0,4).map(g=><Link className="block border-b py-2 underline" key={g.id} href={"/gems/"+g.id}>{g.name} {g.country} · {format(g.discountedPrice||g.price)}</Link>)}</>:<p>{!data&&!isError?"…":si?"ගැළපෙන මිලක් සොයාගත නොහැක.":"No matching price found in this selection."}</p>}
 </>}</div>
 <Link href="/educational" className="underline">Gem guide</Link> · <Link href="/contact" className="underline">Contact us</Link></>
}
export function GemChat(){
 const [open,toggle]=useState(false)
 return <aside className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3">
 {open&&<section className="max-h-[65dvh] w-[min(22rem,90vw)] overflow-auto rounded-2xl border bg-white p-5 text-sm text-green-950 shadow-xl"><h2 className="mb-3 text-xl font-semibold">Sone Gems · Quick help</h2><Answers/></section>}
 <button aria-label={open?"Close chat":"Open gem chat"} aria-expanded={open} className="rounded-full border-2 border-amber-300 bg-primary p-4 text-white shadow-lg" onClick={()=>toggle(!open)}>{open?<X/>:<MessageCircle/>}</button></aside>
}
