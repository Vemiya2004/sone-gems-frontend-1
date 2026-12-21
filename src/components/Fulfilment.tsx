import {useState} from "react";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import {customFetch,ApiError} from "@/api-client/custom-fetch";
import {useShop} from "@/lib/storeContact";

type Delivery={countryCode?:string;region?:string;trackingNumber?:string;reportSentAt?:string;fullName?:string;address?:string;addressLine2?:string;city?:string;postalCode?:string;phone1?:string};
type Sale={id:string;orderId:string;shippingDetails?:Delivery|null;items:{name:string;quantity:number;price:number;weight?:string;origin?:string}[];total:number;shippingCost?:number;isPaid:boolean;status:string;createdAt:string};
const country=(code="LK")=>new Intl.DisplayNames(["en"],{type:"region"}).of(code);
export function Shipment({id,details}:{id:string;details:Delivery}){
  const number=details.trackingNumber;
  const {data,isFetching}=useQuery({
    queryKey:["tracking",id,number],enabled:!!number,retry:false,refetchInterval:300000,staleTime:120000,
    queryFn:()=>customFetch<{latest?:{status:string;time?:string;eta?:string}}>("/api/orders/"+id+"/tracking")
  });
  return <div className="space-y-2">
    <p>{[details.region,country(details.countryCode)].filter(Boolean).join(", ")}</p>
    {number && <div className="border-l-2 border-primary pl-3">
      <a target="_blank" rel="noreferrer" className="underline" href={"https://www.dhl.com/global-en/home/tracking.html?tracking-id="+encodeURIComponent(number)}>DHL Express · {number}</a>
      <p>{data?.latest?.status || (isFetching?"Checking shipment…":"Open DHL for the latest update.")}</p>
      {data?.latest?.time && <small>{data.latest.time}</small>}
      {data?.latest?.eta && <p>Estimated delivery · {data.latest.eta.slice(0,10)}</p>}
    </div>}
    {details.reportSentAt && <p>Lab report submitted for email delivery to your account.</p>}
  </div>
}

function paperwork(o:Sale,shop:ReturnType<typeof useShop>,number:string){
  const d=o.shippingDetails!;
  const win=window.open("","_blank");
  if(!win){window.alert("Allow pop-ups to print the documents.");return}
  win.opener=null;
  const doc=win.document;
  doc.title="Export drafts "+o.orderId;
  const add=(tag:string,value:string,parent:HTMLElement=doc.body)=>{
    const n=doc.createElement(tag);n.textContent=value;parent.appendChild(n);return n;
  };
  add("style","body{font:14px system-ui;color:#14392f;margin:5%}table{width:100%;border-collapse:collapse}td,th{border:1px solid #bbb;padding:8px;text-align:left}tr{break-inside:avoid}h1{font-family:Georgia} @media print{button{display:none}}",doc.head);
  add("button","Print / Save PDF").onclick=()=>win.print();
  for(const invoice of [true,false]){
    const title=add("h1",invoice?"Commercial invoice":"Packing list");
    if(!invoice)title.style.breakBefore="page";
    add("strong","DRAFT · Verify export details before use");
    add("p",o.orderId+" · Order date "+o.createdAt.slice(0,10)+" · DHL Express "+(number||"____________"));
    add("p","Seller · "+[shop.name,shop.location,shop.email,shop.phone].join(" · "));
    add("p","Consignee · "+[d.fullName,d.address,d.addressLine2,d.city,d.region,d.postalCode,country(d.countryCode),d.phone1].filter(Boolean).join(", "));
    const table=add("table","");
    const row=(cells:string[],tag="td")=>{const tr=add("tr","",table);cells.forEach(cell=>add(tag,cell,tr))};
    row(["Description","Listed origin","Unit weight","Qty",...(invoice?["Unit LKR","Total LKR","HS code"]:["Package"])],"th");
    for(const i of o.items)row([i.name,i.origin||"Verify",i.weight||"Verify",String(i.quantity),...(invoice?[i.price.toFixed(2),(i.price*i.quantity).toFixed(2),"________"]:["____"])]);
    if(invoice){
      add("p","Goods LKR "+o.items.reduce((a,i)=>a+i.price*i.quantity,0).toFixed(2)+" · Freight LKR "+(o.shippingCost||0).toFixed(2)+" · Total LKR "+o.total.toFixed(2));
      add("p","Terms __________   Export licence __________   Invoice date __________");
    }else add("p","Units "+o.items.reduce((a,i)=>a+i.quantity,0)+" · Packages ____   Net kg ____   Gross kg ____   Dimensions __________");
    add("p","Verified by ____________________   Date __________");
  }
}

export function Dispatch({order:o}:{order:Sale}){
  const shop=useShop();
  const client=useQueryClient();
  const d=o.shippingDetails||{};
  const [number,setNumber]=useState(d.trackingNumber||"");
  const [file,setFile]=useState<File>();
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(d.reportSentAt);
  const [msg,setMsg]=useState("");
  async function save(){
    setBusy(true);setMsg("");
    try{
      let pdf:string|undefined;
      if(file && !sent){
        if(file.size>5242880 || !file.size) throw Error();
        pdf=await new Promise<string>((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(String(reader.result).split(",")[1]);
          reader.onerror=reject; reader.readAsDataURL(file);
        });
      }
      const result=await customFetch<Delivery>("/api/orders/"+o.id+"/dispatch",{method:"POST",body:JSON.stringify({number,pdf})});
      setSent(result.reportSentAt);setMsg("Tracking saved. Update the order status when handed to the courier.");
      void client.invalidateQueries({queryKey:["/api/orders"]});
    }catch(e){setMsg(e instanceof ApiError && e.data?.error || "Could not save. Check your PDF and connection.")}
    finally{setBusy(false)}
  }
  return <section className="rounded-lg border border-slate-700 p-4 space-y-3 text-sm">
    <h3 className="font-semibold">Delivery · {[d.region,country(d.countryCode)].filter(Boolean).join(", ")}</h3>
    {d.countryCode && d.countryCode!=="LK" && <button className="underline text-amber-300" type="button" onClick={()=>paperwork(o,shop,number)}>Prepare commercial invoice &amp; packing list</button>}
    {o.isPaid && ["confirmed","shipped","delivered"].includes(o.status)?<>
      <label className="block">DHL Express waybill<input className="block bg-slate-950 w-full p-2 mt-1" value={number} inputMode="numeric" maxLength={10} placeholder="10 digits" onChange={e=>setNumber(e.target.value)}/></label>
      {sent?<p>Report accepted for email delivery · {sent.slice(0,10)}</p>:<label className="block">Optional · combined lab reports (PDF up to 5 MB). Saving emails the file to the verified buyer.
        <input className="block max-w-full mt-2" type="file" accept="application/pdf" onChange={e=>setFile(e.target.files?.[0])}/></label>}
      <button type="button" disabled={busy||!/^\d{10}$/.test(number)} className="bg-amber-400 text-black px-4 py-2 disabled:opacity-50" onClick={save}>{busy?"Saving…":file&&!sent?"Save & email report":"Save tracking"}</button>
      <p role="status">{msg}</p>
    </>:<p>Tracking and report delivery unlock after payment and order confirmation.</p>}
  </section>
}
