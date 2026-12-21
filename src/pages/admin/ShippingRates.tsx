import {useEffect,useState} from "react";
import {customFetch} from "@/api-client/custom-fetch";

const names=new Intl.DisplayNames(["en"],{type:"region"});
const destinations="AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ").sort((a,b)=>names.of(a)!.localeCompare(names.of(b)!));
const url="/api/shipping/rates";
type Fees=Record<string,number>;

export function ShippingRates(){
  const [fees,setFees]=useState<Fees>();
  const [code,select]=useState("JP");
  const [amount,setAmount]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  useEffect(()=>{customFetch<Fees>(url).then(setFees).catch(()=>setMessage("Could not load rates. Refresh before editing."))},[]);
  async function save(next:Fees){
    setBusy(true);setMessage("");
    try{
      setFees(await customFetch<Fees>(url,{method:"PUT",body:JSON.stringify(next)}));
      setAmount("");setMessage("Checkout destinations updated.");
    }catch{setMessage("Could not save. Check your permissions and try again.")}
    finally{setBusy(false)}
  }
  return <section className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-100 space-y-4">
    <h2 className="text-lg font-semibold">International delivery</h2>
    <p className="text-sm text-slate-400">Add only approved destinations. One flat rate per order in LKR. Sri Lanka keeps its local rates.</p>
    {fees && <>
      {Object.entries(fees).map(([id,value])=><div key={id} className="flex flex-wrap gap-4 items-center">
        <span>{names.of(id)} · LKR {value.toLocaleString()}</span>
        <button className="text-amber-300 underline" disabled={busy} onClick={()=>{select(id);setAmount(String(value))}}>Edit</button>
        <button className="text-red-300" disabled={busy} onClick={()=>{if(confirm("Disable checkout for "+names.of(id)+"?")){const next={...fees};delete next[id];void save(next)}}}>Remove</button>
      </div>)}
      <form className="flex gap-3 flex-wrap" onSubmit={e=>{e.preventDefault();void save({...fees,[code]:Number(amount)})}}>
        <select aria-label="Country" className="bg-slate-950 p-2 max-w-full" value={code} onChange={e=>{select(e.target.value);setAmount("")}}>
          {destinations.map(id=><option key={id} value={id}>{names.of(id)}</option>)}
        </select>
        <input aria-label="Flat rate LKR" className="bg-slate-950 p-2" type="number" required min="1" max="10000000" placeholder="Rate in LKR" value={amount} onChange={e=>setAmount(e.target.value)}/>
        <button disabled={busy} className="bg-amber-400 text-black px-4 py-2">{fees[code]?"Update rate":"Enable destination"}</button>
      </form>
    </>}
    <p role="status">{message}</p>
  </section>
}
