import { useEffect, useState } from "react";
import { useLocation } from "@/lib/wouter-compat";
import { supabase } from "@/integrations/supabase/client";
import { CodeResetForm } from "@/components/account/CodeResetForm";

export default function ResetPassword() {
  const [, navigate] = useLocation();
  const [portal, setPortal] = useState<"admin" | "client">("client");
  const [email, setEmail] = useState("");
  const [legacyRecovery, setLegacyRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setPortal(params.get("portal") === "admin" ? "admin" : "client");
    setEmail(params.get("email") || "");
    setLegacyRecovery(new URLSearchParams(window.location.hash.replace(/^#/, "")).get("type") === "recovery");
  }, []);

  async function updateLegacyPassword(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg("");
    if (password.length < 8) return setErr("Password must be at least 8 characters.");
    if (password !== confirm) return setErr("Passwords do not match.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setErr(error.message);
    setMsg("Password updated. You can now sign in with your new password.");
    setTimeout(() => navigate(portal === "admin" ? "/admin" : "/client/login"), 1500);
  }

  const input = "w-full rounded-xl border border-border/60 bg-background px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <div className="w-full max-w-md rounded-2xl border border-border/50 bg-card p-8 shadow-lg">
        <h1 className="mb-1 text-xl font-bold text-foreground">Reset your password</h1>
        <p className="mb-6 text-sm text-muted-foreground">{legacyRecovery ? "Choose a new password for your account." : "Use the six-digit code from your email."}</p>
        {legacyRecovery ? (
          <form onSubmit={updateLegacyPassword} className="space-y-4">
            <div><label className="mb-1.5 block text-xs font-medium text-foreground">New password</label><input required type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} placeholder="At least 8 characters" /></div>
            <div><label className="mb-1.5 block text-xs font-medium text-foreground">Confirm password</label><input required type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} placeholder="Repeat new password" /></div>
            {err && <p className="text-xs text-destructive">{err}</p>}
            {msg && <p className="text-xs text-primary">{msg}</p>}
            <button disabled={busy} className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">{busy ? "Updating…" : "Update password"}</button>
          </form>
        ) : <CodeResetForm portal={portal} initialEmail={email} onSuccess={() => setTimeout(() => navigate(portal === "admin" ? "/admin" : "/client/login"), 1500)} />}
      </div>
    </div>
  );
}
