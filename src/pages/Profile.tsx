import { PasswordInput } from "@/components/ui/password-input";
import { EmailCode } from "@/components/auth/EmailCode";
import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useUpdateUser } from "@/api-client";
import { ProfileLayout } from "@/components/layout/ProfileLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user, login, logout, token } = useAuth();
  const { toast } = useToast();
  const updateUserMutation = useUpdateUser({mutation:{gcTime:0}});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: ""
  });

  const [code,setCode]=useState("");
  const [verifying,setVerifying]=useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const changingEmail = !!user && formData.email.trim().toLowerCase() !== user.email?.toLowerCase();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (user && !initializedRef.current) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        username: user.username || ""
      });
      initializedRef.current = true;
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      toast({ title: "Please sign in again", description: "Your profile could not be loaded.", variant: "destructive" });
      return;
    }
    if (newPassword !== repeatPassword) {
      toast({title:"Passwords don't match", variant:"destructive"}); return;
    }
    if (newPassword && (Array.from(newPassword).length < 12 || !newPassword.trim() ||
        new TextEncoder().encode(newPassword).length > 72)) {
      toast({title:"Use at least 12 characters and at most 72 UTF-8 bytes.",variant:"destructive"}); return;
    }
    const data = {name:formData.name, username:formData.username,
      ...(changingEmail ? {email:formData.email.trim()} : {}),
      ...(changingEmail || verifying ? {code} : {}),
      ...(newPassword ? {password:newPassword} : {}),
      ...(changingEmail || newPassword ? {currentPassword} : {})};
    updateUserMutation.mutate({ id: user.id, data }, {
      onSuccess: (updatedUser) => {
        if (!token || token !== localStorage.getItem("wg_session") || updatedUser.id !== user.id) return;
        if (changingEmail || newPassword) {
          setCurrentPassword("");
          logout();
          window.location.replace("/auth");
          return;
        }
        setVerifying(false);setCode("");
        setFormData({name:updatedUser.name, username:updatedUser.username, email:updatedUser.email});
        login(token, updatedUser);
        toast({ title: "Profile updated", description: "Your details have been saved successfully." });
      },
      onSettled: () => updateUserMutation.reset(),
      onError: (err) => {
        setCurrentPassword("");
        toast({ title: "Update failed", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <ProfileLayout>
      <Card className="rounded-none shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-3xl text-primary">Personal information</CardTitle>
          <CardDescription>Update your account details and contact information.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="max-w-2xl">
            <fieldset className="grid min-w-0 gap-5 sm:grid-cols-2 [&>div]:min-w-0 [&>div:nth-child(n+3)]:col-span-full" disabled={updateUserMutation.isPending}>
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                readOnly={!!user?.googleId || user?.role !== "customer"}
                value={formData.email}
                onChange={e => {setCode("");setVerifying(false);setFormData(f => ({ ...f, email: e.target.value }))}}
                required
              />
              {user?.role==="customer" && !changingEmail && !user.googleId &&
                (user.emailVerified ? <p className="text-xs font-medium text-primary">✓ Email verified</p> :
                  <Button type="button" size="sm" variant="outline" onClick={()=>{setVerifying(!verifying);setCode("")}}>
                    {verifying?"Cancel verification":"Verify email"}
                  </Button>)}
              {(changingEmail || verifying) && <EmailCode email={formData.email} purpose="profile" code={code} setCode={setCode}/>}
              {user?.googleId && <p className="text-sm text-muted-foreground">Your email is linked to Google.</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={formData.username}
                onChange={e => setFormData(f => ({ ...f, username: e.target.value }))}
                required
              />
            </div>

            {(!user?.googleId || user.hasPassword) && <div className="space-y-3 border-t pt-4">
              <Label htmlFor="newPassword">New password (optional)</Label>
              <PasswordInput id="newPassword" autoComplete="new-password"
                value={newPassword} onChange={e => {setNewPassword(e.target.value); if (!e.target.value) setRepeatPassword("");}} />
              <p className="text-sm text-muted-foreground">Leave blank to keep your password. Use at least 12 characters and at most 72 UTF-8 bytes.</p>
              {newPassword && <>
                <Label htmlFor="repeatPassword">Confirm new password</Label>
                <PasswordInput id="repeatPassword" autoComplete="new-password" required
                  value={repeatPassword} onChange={e => setRepeatPassword(e.target.value)} />
              </>}
              {(changingEmail || newPassword) && <>
                <Label htmlFor="currentPassword">Current password</Label>
                <PasswordInput id="currentPassword" autoComplete="current-password" required
                  value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                <p className="text-sm text-muted-foreground">Changing your password or email signs you out on all devices.</p>
              </>}
            </div>}
            <div className="pt-4 border-t border-border">
              <Button type="submit" className="h-11 px-7" disabled={updateUserMutation.isPending}>
                {updateUserMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
            </fieldset>
          </form>
        </CardContent>
      </Card>
    </ProfileLayout>
  );
}