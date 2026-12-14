import { PasswordInput } from "@/components/ui/password-input";
import { useEffect, useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck } from "lucide-react";
import { customFetch } from "@/api-client/custom-fetch";
import type { AuthResponse } from "@/api-client";
import { registerPrompt, requestFactor, type Challenge, type Prompt } from "@/lib/factorPrompt";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

export function FactorPrompt() {
  const [prompt,setPrompt] = useState<Prompt|null>(null);
  useEffect(() => registerPrompt(setPrompt), []);
  return prompt ? <Verification prompt={prompt} close={() => setPrompt(null)} /> : null;
}

function Verification({prompt,close}:{prompt:Prompt; close:()=>void}) {
  const {ticket,uri,codes,bootstrap} = prompt.challenge;
  const [setupCode,setSetupCode] = useState("");
  const [saved,setSaved] = useState(false);
  const [code,setCode] = useState("");
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const [recovery,setRecovery] = useState(false);
  function cancel() {
    prompt.reject(new Error("Verification cancelled. Sign in again to restart."));
    close();
  }
  useEffect(() => {
    const timer = window.setTimeout(() => {
      prompt.reject(new Error("Verification expired. Please try again."));
      close();
    }, 300000);
    return () => window.clearTimeout(timer);
  }, [prompt]);

  async function verify(e:FormEvent) {
    e.preventDefault();
    if (busy || (uri && !saved)) return;
    setBusy(true);
    try {
      const result = await customFetch<AuthResponse>("/api/auth/mfa/verify", {
        method:"POST", body:JSON.stringify({ticket,code:code.trim(),setupCode:setupCode.trim()}),
      });
      prompt.resolve(result);
      close();
    } catch (err) {
      setCode("");
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={open=>{if(!open && !busy) cancel()}}>
    <DialogContent className="max-h-[92dvh] overflow-y-auto bg-slate-950 text-slate-100 border-slate-700"
      onInteractOutside={e=>e.preventDefault()}>
      <DialogTitle>{uri ? "Set up Google Authenticator" : "Two-step verification"}</DialogTitle>
      <DialogDescription className="text-slate-300">
        {uri ? "Open Google Authenticator, tap + and scan this QR code. Keep it private."
          : recovery ? "Enter one unused recovery code. Each code works once."
          : "Enter the six-digit code for Sone Gems from Google Authenticator."}
        {" "}Complete this step within 5 minutes.
      </DialogDescription>
      {uri && codes && <>
        <QRCodeSVG value={uri} size={196} marginSize={4} className="mx-auto" />
        <div className="space-y-2">
          <h3 className="font-semibold">Save your recovery codes now</h3>
          <p className="text-sm text-slate-300">Store these in your password manager. They will not be shown again.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 select-all gap-1 rounded bg-slate-900 p-3 text-xs text-amber-200">
            {codes.map((item,i)=><code key={i}>{item}</code>)}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={saved} onChange={e=>setSaved(e.target.checked)} />
            I saved my recovery codes securely
          </label>
        </div>
      </>}
      <form onSubmit={verify} className="space-y-3">
        {bootstrap && <label className="block text-sm">Initial admin setup code
          <Input type="password" autoComplete="off" className="mt-2 bg-slate-900 text-white" required
            placeholder="ADMIN_SETUP_CODE from Render" value={setupCode} maxLength={32}
            onChange={e=>setSetupCode(e.target.value)} />
        </label>}
        <label htmlFor="factor-code">{recovery ? "Recovery code" : "Authenticator code"}</label>
        <Input id="factor-code" autoComplete="one-time-code" inputMode={recovery?"text":"numeric"}
          maxLength={recovery?24:6} pattern={recovery?undefined:"[0-9]{6}"} required
          className="bg-slate-900 text-white font-mono" value={code} onChange={e=>setCode(e.target.value)} />
        {error && <p role="alert" className="text-red-300 text-sm">{error}</p>}
        <Button type="submit" disabled={busy || (!!uri && !saved)} className="w-full bg-amber-500 text-slate-950 hover:bg-amber-400">
          {busy ? "Checking…" : uri ? "Verify and activate" : "Verify and sign in"}
        </Button>
        {!uri && <button type="button" className="text-sm underline" onClick={()=>{
          setRecovery(!recovery);setCode("");setError("");
        }}>{recovery ? "Use Google Authenticator" : "Use a recovery code"}</button>}
      </form>
    </DialogContent>
  </Dialog>;
}

export function FactorSettings() {
  const {token,login,user} = useAuth();
  const {toast} = useToast();
  const [busy,setBusy] = useState(false);
  const [open,setOpen] = useState(false);
  const [password,setPassword] = useState("");
  const [code,setCode] = useState("");
  let enabled = false;
  try { enabled = !!JSON.parse(atob(token!.split(".")[1].replace(/-/g,"+").replace(/_/g,"/"))).factor; } catch {}
  async function setup(e:FormEvent) {
    e.preventDefault();
    if(busy) return;
    setBusy(true);
    try {
      const challenge = await customFetch<Challenge>("/api/auth/mfa/setup",{
        method:"POST",body:JSON.stringify({password,code:code.trim()}),
      });
      setPassword("");setCode("");setOpen(false);
      const result = await requestFactor(challenge);
      const current = JSON.parse(localStorage.getItem("wg_user") || "null");
      if (!localStorage.getItem("wg_session") || current?.id !== user?.id || result.user.id !== user?.id) return;
      login(result.token,result.user);
      toast({title:"Authenticator activated"});
    } catch(err) {
      toast({title:"Setup incomplete",description:err instanceof Error ? err.message : "Try again.",variant:"destructive"});
    } finally {setBusy(false)}
  }
  return <section className="md:col-span-2 mb-3 rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-100">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h3 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-amber-400"/>Two-step verification</h3>
        <p className="mt-1 text-sm text-slate-300">{enabled ? "Google Authenticator is active. Replacing it also replaces all recovery codes." : "Protect your staff account with Google Authenticator."}</p>
      </div>
      <Button variant="outline" className="bg-slate-950" onClick={()=>{setPassword("");setCode("");setOpen(!open)}}>
        {open ? "Cancel" : enabled ? "Replace authenticator" : "Set up authenticator"}
      </Button>
    </div>
    {open && <form onSubmit={setup} className="mt-4 space-y-3 max-w-md">
      <PasswordInput autoComplete="current-password" className="bg-slate-950" required aria-label="Current password" placeholder="Current password" value={password} onChange={e=>setPassword(e.target.value)} />
      {enabled && <Input required className="bg-slate-950" aria-label="Current code" placeholder="Current authenticator or recovery code" value={code} onChange={e=>setCode(e.target.value)} />}
      <Button disabled={busy}>Continue</Button>
    </form>}
  </section>;
}
