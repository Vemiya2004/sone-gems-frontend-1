import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

type Kind = "wishlist" | "compare";
type Selections = Record<Kind,string[]>;
export const compareLimit = 3;
const fallback = new Map<string,string>();
const eventName = "sone-selection-change";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(eventName, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(eventName, refresh);
  };
}
function read(key:string) {
  if (fallback.has(key)) return fallback.get(key);
  try { return localStorage.getItem(key); } catch { return null; }
}
function parse(value?:string|null): Selections {
  const ids = (items: unknown) => Array.isArray(items)
    ? [...new Set(items.filter((id): id is string => typeof id === "string" && /^[\w-]{1,100}$/.test(id)))] : [];
  try {
    const saved = JSON.parse(value || "{}");
    return { wishlist: ids(saved.wishlist), compare: ids(saved.compare).slice(0,compareLimit) };
  } catch { return { wishlist: [], compare: [] }; }
}
const Context = createContext<(Selections & {toggle:(kind:Kind,id:string)=>void}) | null>(null);
export function SelectionProvider({children}:{children:ReactNode}) {
  const {user} = useAuth();
  const {toast} = useToast();
  const key = "sone.selections." + (user ? "user."+user.id : "guest");
  const raw = useSyncExternalStore(subscribe, ()=>read(key));
  const selection = useMemo(()=>parse(raw),[raw]);
  function toggle(kind:Kind,id:string) {
    const next = parse(read(key));
    const list = next[kind];
    if (list.includes(id)) next[kind] = list.filter(x=>x!==id);
    else if (kind==="compare" && list.length>=compareLimit) {
      toast({title:"Compare up to three gemstones",description:"Remove one from Compare before adding another."});
      return;
    } else if(kind==="wishlist") list.unshift(id);
    else list.push(id);
    const value = JSON.stringify(next);
    try {
      localStorage.setItem(key,value);
      fallback.delete(key);
    } catch {
      fallback.set(key,value);
      toast({title:"Browser storage unavailable",description:"Your selection will last until you reload."});
    }
    window.dispatchEvent(new Event(eventName));
  }
  return <Context.Provider value={{...selection,toggle}}>{children}</Context.Provider>;
}
export function useSelections(){
  const value=useContext(Context);
  if(!value) throw new Error("SelectionProvider missing");
  return value;
}
