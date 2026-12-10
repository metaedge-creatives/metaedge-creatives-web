import { useState } from "react";
import { useLocation } from "@/lib/wouter-compat";
import { supabase } from "@/integrations/supabase/client";
import { AuthShell, field } from "./AuthForm";

export default function ResetPassword() {
  const [, navigate] = useLocation();
  const [pw, setPw] = useState(""); const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) return setErr(error.message);
    const portal = new URLSearchParams(window.location.search).get("portal");
    navigate(portal === "admin" ? "/admin" : "/client/dashboard");
  }
  return (
    <AuthShell title="Set a new password" subtitle="Choose a new password for your account.">
      <form onSubmit={submit} className="space-y-3">
        <input required type="password" minLength={6} aria-label="New password" placeholder="New password" className={field} value={pw} onChange={(e) => setPw(e.target.value)} />
        {err && <p className="text-sm text-destructive">{err}</p>}
        <button className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground">Save password</button>
      </form>
    </AuthShell>
  );
}
