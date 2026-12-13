const api = new URL(import.meta.env.VITE_API_URL || "https://api.sonegems.store", location.origin);

export function sessionFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const target = new URL(input instanceof Request ? input.url : String(input), location.origin);
  if (target.origin !== api.origin || !target.pathname.startsWith("/api/")) {
    throw new Error("Unexpected session request destination");
  }
  return fetch(input, { ...init, credentials: "include", redirect: "error" });
}

export function closeSession(marker: string) {
  void sessionFetch(new URL("/api/auth/logout", api), {
    method: "POST", headers: { "X-Sone-Session": marker }, keepalive: true,
  }).catch(() => { /* Local logout also works offline. */ });
}
