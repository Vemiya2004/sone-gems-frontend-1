import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useListOrders } from "@/api-client";

type Entry = {
  pickupType?: string;
  paymentReview?: unknown;
  paymentMethod?: string;
  isPaid?: boolean;
  status?: string;
};

export function orderTab(order: Entry) {
  if (order.pickupType === "appointment") return null;
  if (order.paymentReview) return "review";
  if (order.paymentMethod === "card" && !order.isPaid) return null;
  return order.status;
}

// Keep the unlocked audio context across admin page changes.
let audio: AudioContext | undefined;
function ring() {
  if (!audio || audio.state !== "running") return;
  const now = audio.currentTime;
  for (const hz of [880, 1320, 1760]) {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = hz;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(70 / hz, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    tone.connect(gain).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 1.21);
  }
}

let previous: { owner: string; entries: Map<string, string> } | undefined;

export function useOrderAlerts(owner?: string) {
  const client = useQueryClient();
  const [ready, setReady] = useState(audio?.state === "running");
  const { data } = useListOrders({ read: "false" }, {
    query: {
      queryKey: ["/api/orders", owner, "unread"],
      enabled: !!owner,
      refetchInterval: 10000,
      refetchIntervalInBackground: true,
      staleTime: 0,
    },
  });

  useEffect(() => {
    if (!owner || !window.AudioContext) return;
    function unlock() {
      try {
        audio ??= new AudioContext();
        audio.onstatechange = () => setReady(audio?.state === "running");
        void audio.resume().then(() => setReady(audio?.state === "running")).catch(() => setReady(false));
      } catch { setReady(false); }
    }
    window.addEventListener("click", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("keydown", unlock);
      if (audio) audio.onstatechange = null;
    };
  }, [owner]);

  useEffect(() => {
    if (!owner || !data) return;
    const entries = new Map<string, string>();
    for (const order of data) {
      const tab = orderTab(order);
      if (tab && !order.isRead) entries.set(order.id, tab);
    }
    const old = previous?.owner === owner ? previous.entries : undefined;
    previous = { owner, entries };
    if (!old) return;
    const fresh = [...entries.keys()].some(id => !old.has(id));
    if (fresh || old.size !== entries.size || [...entries].some(([id, tab]) => old.get(id) !== tab)) {
      void client.invalidateQueries({ queryKey: ["orders", owner] });
    }
    if (fresh) ring();
  }, [owner, data, client]);

  const unread = owner ? data?.filter(o => !o.isRead) ?? [] : [];
  return {
    ready,
    count: unread.filter(o => orderTab(o)).length,
    appointments: unread.filter((o: Entry) => o.pickupType === "appointment").length,
  };
}

