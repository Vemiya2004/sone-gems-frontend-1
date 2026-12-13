import { challengeToken } from "@/components/auth/TurnstilePrompt";
const api = new URL(import.meta.env.VITE_API_URL || "https://api.sonegems.store", location.origin);

export async function sessionFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const target = new URL(input instanceof Request ? input.url : String(input), location.origin);
  if (target.origin !== api.origin || !target.pathname.startsWith("/api/")) {
    throw new Error("Unexpected session request destination");
  }
  const action = target.pathname.match(/^\/api\/auth\/(login|admin-login|signup|email-code|reset-password)\/?$/i)?.[1];
  const method = init.method ?? (input instanceof Request ? input.method : "GET");
  if (action && method.toUpperCase() === "POST") {
    const config = await fetch(new URL("/api/security/turnstile", api), {
      cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(10000),
    });
    if (!config.ok) throw new Error("Verification unavailable. Please try again.");
    const {siteKey} = await config.json();
    if (siteKey) {
      const headers = new Headers(init.headers ?? (input instanceof Request ? input.headers : undefined));
      headers.set("X-Turnstile-Token", await challengeToken(siteKey, action.toLowerCase(), init.signal));
      init = {...init, headers};
    }
  }
  return fetch(input, { ...init, credentials: "include", redirect: "error" });
}

export function closeSession(marker: string) {
  void sessionFetch(new URL("/api/auth/logout", api), {
    method: "POST", headers: { "X-Sone-Session": marker }, keepalive: true,
  }).catch(() => { /* Local logout also works offline. */ });
}
