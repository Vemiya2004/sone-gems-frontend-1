import {useEffect,useState} from "react"
import {useAuth} from "@/context/AuthContext"
import {sessionFetch} from "@/lib/sessionFetch"
import {AdminLayout} from "@/components/layout/AdminLayout"

type Entry={id:string,name:string,stars:number,body:string,visible:boolean}
const endpoint=(import.meta.env.VITE_API_URL||"https://api.sonegems.store")+"/api/reviews"
export function ReviewPanel({admin=false}){
 const {token,user}=useAuth()
 const [rows,setRows]=useState<Entry[]>([])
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
   setRows([])
   request(admin?"/admin":"").then(v=>{if(active)setRows(v)}).catch(()=>{if(active)say("Reviews are temporarily unavailable.")})
   return ()=>{active=false}
 },[admin,token,user?.role,revision])
 async function save(path:string,data:unknown){
   setBusy(true)
   try{await request(path,path?"PATCH":"POST",data);say(path?"Visibility updated.":"Thank you. Your review is awaiting approval.");refresh(r=>r+1)}
   catch{say("Could not save. Please refresh and try again.")}
   finally{setBusy(false)}
 }
 if(!admin&&!rows.length)return null
 const panel=<section className="container mx-auto px-5 py-14">
   <h2 className="text-3xl font-semibold">{admin?"Reviews":"From our customers"}</h2>
   <p role="status" className="my-3">{message}</p>
   {!rows.length&&!message&&<p>No reviews yet.</p>}
   <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{rows.map(r=><article key={r.id} className="rounded-xl border p-6">
    <strong>{r.name}</strong><div className="my-2 text-amber-600" aria-label={r.stars+" out of 5"}>{"★".repeat(r.stars)}</div>
    <p className="break-words">{r.body}</p><small>Verified purchase</small>
    {admin&&<button disabled={busy} role="switch" aria-checked={r.visible} className="mt-4 block rounded-full border px-4 py-2 aria-checked:bg-green-700 aria-checked:text-white" onClick={()=>save("/"+r.id,{visible:!r.visible})}>{r.visible?"Published · On":"Hidden · Off"}</button>}
   </article>)}</div>

 </section>
 return admin?<AdminLayout>{panel}</AdminLayout>:panel
}
