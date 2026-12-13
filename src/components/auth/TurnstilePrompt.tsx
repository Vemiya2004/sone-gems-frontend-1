import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type Widget = {
  render: (node: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
type Challenge = { sitekey: string; action: string; finish: (token?: string) => void };
let show: ((challenge: Challenge | null) => void) | undefined;
let pending: Challenge | undefined;
let loading: Promise<Widget> | undefined;

function loadWidget() {
  if (!loading) {
    loading = new Promise<Widget>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const fail = () => { clearTimeout(timer); script.remove(); reject(new Error("Verification unavailable")); };
      const timer = window.setTimeout(fail, 15000);
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timer);
        const api = (window as Window & {turnstile?: Widget}).turnstile;
        if (api) resolve(api); else fail();
      };
      document.head.append(script);
    }).catch(error => { loading = undefined; throw error; });
  }
  return loading;
}

export function challengeToken(sitekey: string, action: string, signal?: AbortSignal | null) {
  return new Promise<string>((resolve, reject) => {
    if (!show || pending || signal?.aborted) return reject(new Error("Please retry verification."));
    const cancel = () => finish();
    function finish(token?: string) {
      if (pending?.finish !== finish) return;
      signal?.removeEventListener("abort", cancel);
      clearTimeout(timer);
      pending = undefined;
      show?.(null);
      if (token) resolve(token);
      else reject(new Error("Verification incomplete. Please try again."));
    }
    const timer = window.setTimeout(cancel, 120000);
    signal?.addEventListener("abort", cancel, {once:true});
    pending = {sitekey, action, finish};
    show(pending);
  });
}

export function TurnstilePrompt() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  useEffect(() => {
    show = setChallenge;
    return () => { show = undefined; pending?.finish(); };
  }, []);
  return challenge ? <ChallengeDialog challenge={challenge} /> : null;
}

function WidgetContainer({challenge}: {challenge: Challenge}) {
  const node = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    loadWidget().then(api => {
      if (disposed || !node.current) return;
      const cancel = () => { challenge.finish(); return true; };
      const id = api.render(node.current, {
        sitekey: challenge.sitekey, action: challenge.action, size: "flexible",
        callback: challenge.finish, "error-callback": cancel, "expired-callback": cancel,
        "timeout-callback": cancel, "response-field": false,
      });
      cleanup = () => api.remove(id);
    }).catch(() => { if (!disposed) challenge.finish(); });
    return () => { disposed = true; cleanup?.(); };
  }, [challenge]);
  return <div ref={node} className="min-h-16" />;
}

function ChallengeDialog({challenge}: {challenge: Challenge}) {
  return <Dialog open onOpenChange={open => { if (!open) challenge.finish(); }}>
    <DialogContent className="max-w-sm">
      <DialogTitle>Security check</DialogTitle>
      <DialogDescription>Complete the check to continue with Sone Gems.</DialogDescription>
      <WidgetContainer challenge={challenge} />
    </DialogContent>
  </Dialog>;
}
