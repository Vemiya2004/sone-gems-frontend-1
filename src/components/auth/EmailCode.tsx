import { PasswordInput } from "@/components/ui/password-input";
import { sessionFetch } from "@/lib/sessionFetch";
import React,{useEffect,useState} from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";

const base=(import.meta.env.VITE_API_URL || "https://api.sonegems.store").replace(/\/$/,"");

async function post(path:string, data:object, token?:string|null) {
  const response=await sessionFetch(base+"/api/"+path,{
    method:"POST",cache:"no-store",redirect:"error",
    headers:{"Content-Type":"application/json",...(token ? {"X-Sone-Session":""+token}:{})},
    body:JSON.stringify(data),
  });
  if(!response.ok) {
    const body=await response.json().catch(()=>null);
    throw new Error(body?.error || "Request failed. Please try again.");
  }
}

export function EmailCode({email,purpose,code,setCode}:{
  email:string;purpose:"signup"|"profile"|"reset";code:string;setCode:(value:string)=>void;
}) {
  const {token}=useAuth();
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [seconds,setSeconds]=useState(0);
  const id=purpose+"-email-code";
  useEffect(()=>{
    if(seconds<1)return;
    const timer=setTimeout(()=>setSeconds(seconds-1),1000);
    return ()=>clearTimeout(timer);
  },[seconds]);
  async function send(){
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){
      setMessage("Enter your email address first.");return;
    }
    setBusy(true);setMessage("");setCode("");
    try {
      await post(purpose==="profile"?"users/me/email-code":"auth/email-code",
        {email:email.trim(),purpose},purpose==="profile"?token:null);
      setSeconds(60);
      setMessage(purpose==="reset"?"If this address has a password account, look for an 8-digit code. Check spam too.":
        purpose==="signup"?"Check your inbox and spam for a code. Already registered? Use Login or Forgot password.":"Check your inbox and spam for a verification code.");
    }catch(e){setMessage(e instanceof Error?e.message:"Could not request a code.")}
    finally{setBusy(false)}
  }
  return <div className="space-y-2">
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <Label htmlFor={id}>{purpose==="reset"?"Reset code":"Email verification code"}</Label>
      <Button type="button" variant="outline" size="sm" onClick={send} disabled={busy||seconds>0}>
        {busy?"Sending...":seconds?"Resend in "+seconds+"s":"Send code"}
      </Button>
    </div>
    <Input id={id} value={code} required inputMode="numeric" autoComplete="one-time-code"
      placeholder="8 digits" maxLength={8} pattern="[0-9]{8}"
      onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,""))} />
    <p className="text-xs text-muted-foreground" role="status">{message} Codes expire in 10 minutes.</p>
  </div>;
}

export function ForgotPassword({back}:{back:()=>void}) {
  const {logout}=useAuth();
  const [email,setEmail]=useState("");
  const [code,setCode]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const password=String(form.get("password"));
    if(password!==form.get("repeat")){setMessage("Passwords do not match.");return}
    if(Array.from(password).length<12 || !password.trim() || new TextEncoder().encode(password).length>72){
      setMessage("Use at least 12 characters and at most 72 UTF-8 bytes.");return;
    }
    setBusy(true);setMessage("");
    try{
      await post("auth/reset-password",{email:email.trim(),code,password});
      setDone(true);setCode("");logout();
    }catch(e){setMessage(e instanceof Error?e.message:"Please try again.")}
    finally{setBusy(false)}
  }
  return <div className="space-y-4">
    <h2 className="font-serif text-xl">{done?"Password changed":"Reset your password"}</h2>
    {done?<p role="status">Previous sessions have ended. Sign in with your new password.</p>:
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-4">
        <p className="text-sm text-muted-foreground">Enter your account email, then select Send code. For Google-only accounts, use Google sign-in.</p>
        <div className="space-y-2"><Label htmlFor="reset-email">Email</Label>
          <Input type="email" autoComplete="email" id="reset-email" required value={email}
            onChange={e=>{setCode("");setEmail(e.target.value)}} /></div>
        <EmailCode email={email} purpose="reset" code={code} setCode={setCode}/>
        <div className="space-y-2"><Label htmlFor="reset-password">New password</Label>
          <PasswordInput id="reset-password" name="password" autoComplete="new-password" required />
          <p className="text-xs text-muted-foreground">At least 12 characters, up to 72 UTF-8 bytes.</p></div>
        <div className="space-y-2"><Label htmlFor="reset-repeat">Confirm new password</Label>
          <PasswordInput id="reset-repeat" name="repeat" autoComplete="new-password" required /></div>
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        <Button type="submit" className="w-full">{busy?"Resetting...":"Reset password"}</Button>
      </fieldset>
    </form>}
    <Button variant="outline" disabled={busy} type="button" onClick={back} className="w-full">Back to login</Button>
  </div>;
}
