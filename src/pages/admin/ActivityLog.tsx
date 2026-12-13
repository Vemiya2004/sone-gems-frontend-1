import { sessionFetch } from "@/lib/sessionFetch";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

type Entry = {
  id: string; occurred_at: string; username: string | null; actor_id: string;
  actor_role: string; action: string; target_id: string | null;
};

export function ActivityLog() {
  const { user } = useAuth();
  const [pages, setPages] = useState<string[]>([]);
  const cursor = pages[pages.length - 1];
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["admin-activity", user?.id, cursor],
    staleTime: 0, gcTime: 0, retry: false,
    queryFn: async ({signal}): Promise<{ entries: Entry[]; next: string | null }> => {
      const base = import.meta.env.VITE_API_URL || "https://api.sonegems.store";
      const response = await sessionFetch(base + "/api/admin/activity" + (cursor ? "?before=" + cursor : ""), {
        signal, cache: "no-store",
        headers: {"X-Sone-Session": (localStorage.getItem("wg_session") || "")},
      });
      if (!response.ok) throw new Error("Activity unavailable");
      return response.json();
    },
  });
  const older = data?.next;
  return (
    <Card className="min-w-0 bg-slate-900 border-slate-800 md:col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-slate-100">Activity log</CardTitle>
          <Button variant="outline" disabled={isFetching} onClick={() => pages.length ? setPages([]) : void refetch()}>
            {pages.length ? "Latest" : "Refresh"}
          </Button>
        </div>
        <CardDescription>Successful admin and staff changes. Times shown in Sri Lanka.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-slate-300">
        {isError ? <p role="alert">Could not load activity. Please try again.</p> :
          !data ? <p>Loading activity...</p> : !data.entries.length ? <p>No changes recorded yet.</p> :
          <ul className="max-h-96 overflow-y-auto divide-y divide-slate-800">
            {data.entries.map(row => (
              <li key={row.id} className="py-3 grid gap-1 sm:grid-cols-3 break-words">
                <time dateTime={row.occurred_at}>{new Date(row.occurred_at).toLocaleString("en-GB", {timeZone:"Asia/Colombo"})}</time>
                <span className="break-all">{row.username || row.actor_id} ({row.actor_role})</span>
                <div className="text-slate-100">{row.action}
                  {row.target_id && <div className="text-xs text-slate-400 break-all">{row.target_id}</div>}
                </div>
              </li>
            ))}
          </ul>}
        <div className="flex justify-between mt-3">
          <Button variant="outline" disabled={!pages.length || isFetching} onClick={() => setPages(pages.slice(0,-1))}>Newer</Button>
          <Button variant="outline" disabled={!older || isFetching} onClick={() => older && setPages([...pages, older])}>Older</Button>
        </div>
      </CardContent>
    </Card>
  );
}
