import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Store as ShopIcon } from "lucide-react";
import { saveStore, storeKey, useStoreSettings, type Store } from "@/lib/storeContact";

const fields = [
  ["name","Display name",24],
  ["announcement","Delivery notice",45],
  ["phone","Phone & WhatsApp (+country code)",21],
  ["email","Public email",120],
  ["location","Location",100],
] as const;

export function StoreEditor() {
  const query = useStoreSettings();
  const client = useQueryClient();
  const [draft, setDraft] = useState<Store | null>(null);
  const [status, setStatus] = useState<"idle"|"saving"|"saved"|"error">("idle");
  const value = draft ?? query.data;
  if (!value) return <div className="mb-6 rounded-xl bg-slate-900 p-6" role="status">
    {query.isError ? <>Store details unavailable. <button className="underline" onClick={()=>query.refetch()}>Retry</button></> : "Loading store details…"}
  </div>;

  function change(update: Partial<Store>) {
    setDraft({...value!, ...update});
    setStatus("idle");
  }
  async function publish(event: React.FormEvent) {
    event.preventDefault();
    if (!draft || status==="saving") return;
    setStatus("saving");
    try {
      await client.cancelQueries({queryKey:storeKey});
      const saved = await saveStore(draft);
      client.setQueryData(storeKey,saved);
      setDraft(null);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }
  return <form onSubmit={publish} className="mb-8 rounded-xl border border-slate-800 bg-slate-900 p-5 lg:p-7">
    <h2 className="flex items-center gap-3 text-xl font-semibold"><ShopIcon size={21} className="text-[#efd19b]"/>Website customization</h2>
    <p className="mt-2 text-sm text-slate-400">These details appear publicly. The display name changes the storefront only. Payments and email sender settings stay the same.</p>
    <fieldset disabled={status==="saving"} className="mt-6 grid min-w-0 gap-7 xl:grid-cols-[1.6fr_1fr]">
      <div className="grid min-w-0 gap-4 text-sm text-slate-200 sm:grid-cols-2 [&_input]:mt-2 [&_input]:block [&_input]:w-full [&_input]:rounded-md [&_input]:border [&_input]:border-slate-700 [&_input]:bg-slate-950 [&_input]:p-3">
        {fields.map(([key,label,max])=><label key={key} className={key==="location"?"sm:col-span-2":"min-w-0"}>
          {label}
          <input required type={key==="email"?"email":key==="phone"?"tel":"text"} maxLength={max}
            pattern={key==="phone"?String.raw`\+[1-9][0-9 ]{6,20}`:undefined}
            value={value[key]} onChange={e=>change({[key]:e.target.value})}/>
        </label>)}
        <label className="sm:col-span-2">About us · Our story
          <textarea className="mt-2 block w-full rounded-md border border-slate-700 bg-slate-950 p-3" rows={4} required maxLength={450} value={value.story} onChange={e=>change({story:e.target.value})}/>
        </label>
        <label className="flex items-center gap-3 sm:col-span-2">
          <input className="!mt-0 !w-4 h-4 accent-emerald-500" type="checkbox" checked={value.chat} onChange={e=>change({chat:e.target.checked})}/>Show chat button
        </label>
      </div>
      <div className="min-w-0">
        <h3 className="mb-3 text-sm text-slate-300">Store preview</h3>
        <div className="overflow-hidden rounded-lg bg-[#faf9f6] text-center text-[#004b36] [overflow-wrap:anywhere]">
          <div className="bg-[#004b36] p-2 text-xs text-white">{value.announcement}</div>
          <div className="border-b p-4 font-serif text-2xl font-bold">{value.name}</div>
          <div className="p-6 text-left"><p className="mb-3 font-serif text-3xl">Our story</p><p className="text-sm leading-6 text-stone-700">{value.story}</p></div>
          <div className="space-y-2 bg-[#003b2c] p-5 text-left text-sm text-white"><p className="text-[#efd19b]">{value.location}</p><p>{value.phone}</p><p>{value.email}</p></div>
        </div>
      </div>
    </fieldset>
    <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-700 pt-5 text-sm">
      <button disabled={!draft||status==="saving"} className="rounded-md bg-[#efd19b] px-5 py-3 font-semibold text-slate-950 disabled:opacity-50">{status==="saving"?"Saving…":"Save changes"}</button>
      <button type="button" disabled={!draft||status==="saving"} className="disabled:opacity-50" onClick={()=>{setDraft(null);setStatus("idle")}}>Discard</button>
      <div role="status">
        {status==="saved" && <span className="flex gap-2 text-emerald-300"><Check size={18}/>Changes published</span>}
        {status==="error" && <span className="text-red-300">Save failed. Check your details and try again.</span>}
      </div>
    </div>
  </form>;
}
