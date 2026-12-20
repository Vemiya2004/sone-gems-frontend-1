import { useEffect, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { getGem, getGetGemQueryKey } from "@/api-client";
import { GemCard } from "./GemCard";

const historyKey = "sone.recentStones";
export function RecentlyViewed({ id, exclude }: { id: string; exclude: string[] }) {
  const [ids] = useState<string[]>(() => {
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(historyKey) || "[]");
      if (!Array.isArray(stored)) return [];
      return Array.from(new Set(stored.filter((key): key is string =>
        typeof key === "string" && key !== id && /^[a-zA-Z0-9_-]{1,80}$/.test(key)))).slice(0,8);
    } catch { return []; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(historyKey, JSON.stringify([id, ...ids])); } catch { /* Browsing without storage */ }
  }, [id, ids]);
  const results = useQueries({ queries: ids.filter(key=>!exclude.includes(key)).slice(0,4).map(key=>({
    queryKey: getGetGemQueryKey(key),
    queryFn: ({signal}: {signal: AbortSignal})=>getGem(key,{signal}),
    staleTime: 60000,
    retry: false,
  })) });
  if (!results.some(r=>r.data)) return null;
  return (
    <section className="mt-12 border-t pt-9">
      <h2 className="mb-6 text-4xl text-primary">Recently viewed</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
        {results.map(({data})=>data && <GemCard key={data.id} gem={data}/>)}
      </div>
    </section>
  );
}
