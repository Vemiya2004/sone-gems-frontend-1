import { useEffect, useState } from "react";
import { customFetch } from "@/api-client/custom-fetch";

// Decode only for the countdown. The API verifies the signature and both deadlines.
export function deadlines(token: string) {
  try {
    const encoded = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp, sessionEnd, iat, role } = JSON.parse(atob(encoded));
    if (![exp, sessionEnd, iat].every(Number.isSafeInteger)) return null;
    return { expires: exp * 1000, end: sessionEnd * 1000, issued: iat * 1000, role };
  } catch {
    return null;
  }
}

export function useSession(token: string | null, replace: (token: string) => void, logout: () => void) {
  const [warning, setWarning] = useState("");
  useEffect(() => {
    setWarning("");
    if (!token) return;
    const timing = deadlines(token);
    if (!timing) { logout(); return; }
    const { expires, end, issued, role } = timing;
    const privileged = role === "staff" || role === "admin";
    let active = false;
    let busy = false;
    let closed = false;
    let retryAt = 0;
    let trailing: number | undefined;
    const current = () => !closed && localStorage.getItem("wg_session") === token;

    async function refresh() {
      if (!current() || busy || !active || expires >= end || Date.now() < retryAt) return;
      busy = true;
      try {
        const result = await customFetch<{token:string}>("/api/auth/session", { method: "POST" });
        if (current()) replace(result.token);
      } catch (err) {
        if (!current()) return;
        if ((err as {status?: number}).status === 401) logout();
        else retryAt = Date.now() + 15000;
      } finally { busy = false; }
    }

    function tick() {
      if (!current()) return;
      const left = expires - Date.now();
      if (left <= 0) { logout(); return; }
      if (!privileged) return;
      if (active && Date.now() >= issued + 60000) void refresh();
      if (left <= 120000) {
        const action = expires >= end ? "Sign in again when it ends." : "Interact with the page to stay signed in.";
        setWarning("Session ends in " + Math.ceil(left / 1000) + "s. " + action);
      }
    }

    function activity() {
      if (!current() || !privileged || expires >= end) return;
      if (Date.now() >= expires) { logout(); return; }
      active = true;
      // Batch continuous typing and scrolling; send a final update when activity stops.
      window.clearTimeout(trailing);
      trailing = window.setTimeout(refresh, 5000);
      if (Date.now() >= issued + 60000 || expires - Date.now() <= 120000) void refresh();
    }
    const events = ["pointerdown", "keydown", "wheel", "touchstart"];
    if (privileged) events.forEach(name => window.addEventListener(name, activity, {passive:true}));
    document.addEventListener("visibilitychange", tick);
    const timer = window.setInterval(tick, privileged ? 1000 : 15000);
    tick();
    return () => {
      closed = true;
      window.clearInterval(timer);
      window.clearTimeout(trailing);
      document.removeEventListener("visibilitychange", tick);
      events.forEach(name => window.removeEventListener(name, activity));
    };
  }, [token, replace, logout]);
  return warning;
}
