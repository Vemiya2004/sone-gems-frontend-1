import {useEffect,useState} from "react"
import {useAuth} from "@/context/AuthContext"
import {sessionFetch} from "@/lib/sessionFetch"
import {AdminLayout} from "@/components/layout/AdminLayout"
import {Link} from "wouter"

type Entry={id:string,name:string,stars:number,body:string,visible:boolean}
const endpoint=(import.meta.env.VITE_API_URL||"https://api.sonegems.store")+"/api/reviews"
export function ReviewPanel({admin=false}){
 const {token,user}=useAuth()
 const [rows,setRows]=useState<Entry[]>([])
 const [choices,setChoices]=useState<Pick<Entry,"id"|"name">[]>([])
 const [message,say]=useState("")
 const [busy,setBusy]=useState(false)
 const [revision,refresh]=useState(0)
 async function request(path:string,method="GET",data?:unknown){
   const res=await sessionFetch(endpoint+path,{method,headers:{...(token?{"X-Sone-Session":token}:{}),...(data?{"Content-Type":"application/json"}:{})},body:JSON.stringify(data)})
   if(!res.ok)throw Error()
   return method==="GET"?res.json():null
 }
 useEffect(()=>{
   let active=true
   setChoices([]);setRows([])
   request(admin?"/admin":"").then(v=>{if(active)setRows(v)}).catch(()=>{if(active)say("Reviews are temporarily unavailable.")})
   if(!admin&&user?.role==="customer")request("/eligible").then(v=>{if(active)setChoices(v)}).catch(()=>{if(active)say("Could not check purchases.")})
   return ()=>{active=false}
 },[admin,token,user?.role,revision])
 async function save(path:string,data:unknown){
   setBusy(true)
   try{await request(path,path?"PATCH":"POST",data);say(path?"Visibility updated.":"Thank you. Your review is awaiting approval.");refresh(r=>r+1)}
   catch{say("Could not save. Please refresh and try again.")}
   finally{setBusy(false)}
 }
 const panel=<section className="container mx-auto px-5 py-14">
   <h2 className="text-3xl font-semibold">{admin?"Reviews":"From our customers"}</h2>
   <p role="status" className="my-3">{message}</p>
   {!rows.length&&!message&&<p>{admin?"No reviews yet.":"Purchased a gem? Share your experience with other buyers."}</p>}
   <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{rows.map(r=><article key={r.id} className="rounded-xl border p-6">
    <strong>{r.name}</strong><div className="my-2 text-amber-600" aria-label={r.stars+" out of 5"}>{"★".repeat(r.stars)}</div>
    <p className="break-words">{r.body}</p><small>Verified purchase</small>
    {admin&&<button disabled={busy} role="switch" aria-checked={r.visible} className="mt-4 block rounded-full border px-4 py-2 aria-checked:bg-green-700 aria-checked:text-white" onClick={()=>save("/"+r.id,{visible:!r.visible})}>{r.visible?"Published · On":"Hidden · Off"}</button>}
   </article>)}</div>
   {!admin&&!token&&<Link className="underline" href="/auth">Sign in to review a purchase</Link>}
   {!!choices.length&&<form className="mt-5 grid max-w-lg gap-3" onSubmit={e=>{
    e.preventDefault();const f=new FormData(e.currentTarget);void save("",{gem:f.get("gem"),stars:Number(f.get("stars")),body:f.get("body")})
   }}>
    <select className="border p-3" aria-label="Purchased gem" name="gem">{choices.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select>
    <select required name="stars" aria-label="Rating" className="border p-3"><option value="">Choose rating</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}</select>
    <textarea required name="body" maxLength={600} className="border p-3" placeholder="Public review · Please omit personal details" />
    <button disabled={busy} className="bg-primary p-3 text-primary-foreground">Submit review</button>
   </form>}
 </section>
 return admin?<AdminLayout>{panel}</AdminLayout>:panel
}
