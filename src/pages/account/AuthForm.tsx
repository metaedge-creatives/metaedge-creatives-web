import { useState } from "react";
import { Link, useLocation } from "@/lib/wouter-compat";
import { supabase } from "@/integrations/supabase/client";
import { useClientAuth } from "@/hooks/use-client-auth";
import { requestPasswordReset } from "@/lib/password-reset.functions";

export const field = "w-full rounded-xl border border-border bg-white/70 px-4 py-3 text-sm outline-hidden backdrop-blur focus:ring-2 focus:ring-primary/40";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center px-4 pt-32 pb-20">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/4 top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute right-1/4 bottom-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      </div>
      <div className="w-full max-w-md rounded-3xl border border-white/60 bg-white/70 p-8 shadow-2xl backdrop-blur-xl">
        <h1 className="text-3xl font-bold text-foreground">{title}</h1>
        <p className="mt-2 mb-6 text-sm text-muted-foreground">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { login, signup } = useClientAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setMsg(""); setBusy(true);
    if (forgotMode) {
      try {
        await requestPasswordReset({ data: { email: email.trim(), portal: "client" } });
        navigate(`/reset-password?portal=client&email=${encodeURIComponent(email.trim())}`);
      } catch {
        setErr("A reset code could not be requested right now. Please try again.");
      }
    } else if (mode === "login") {
      const r = await login(email, password);
      if (r.success) navigate("/client/dashboard"); else setErr(r.error ?? "Could not sign in.");
    } else {
      const r = await signup(name, email, password);
      if (!r.success) setErr(r.error ?? "Could not create account.");
      else if (r.needsConfirm) setMsg("Check your email and click the link to confirm your account.");
      else navigate("/client/dashboard");
    }
    setBusy(false);
  }
  return (
    <AuthShell title={forgotMode ? "Reset your password" : mode === "login" ? "Client portal" : "Create your account"} subtitle={forgotMode ? "Enter your email and we'll send you a six-digit reset code." : mode === "login" ? "Sign in to follow your projects with MetaEdge Creatives." : "Join MetaEdge Creatives to follow your projects."}>
      <form onSubmit={submit} className="space-y-3">
        {mode === "signup" && <input required aria-label="Full name" placeholder="Full name" className={field} value={name} onChange={(e) => setName(e.target.value)} />}
        <input required type="email" aria-label="Email" placeholder="Email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} />
        {!forgotMode && <input required type="password" minLength={6} aria-label="Password" placeholder="Password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} />}
        {err && <p className="text-sm text-destructive">{err}</p>}
        {msg && <p className="text-sm text-primary">{msg}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/30 disabled:opacity-60">
          {busy ? "Please wait..." : forgotMode ? "Send 6-digit code" : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>
      <div className="mt-5 flex justify-between text-sm">
        {forgotMode ? (
          <button type="button" onClick={() => { setForgotMode(false); setErr(""); setMsg(""); }} className="text-muted-foreground hover:text-primary">← Back to sign in</button>
        ) : mode === "login" ? (
          <><button type="button" onClick={() => { setForgotMode(true); setErr(""); setMsg(""); }} className="text-muted-foreground hover:text-primary">Forgot password?</button>
          <Link href="/client/signup" className="font-medium text-primary">Create account</Link></>
        ) : (
          <span className="text-muted-foreground">Already have an account? <Link href="/client/login" className="font-medium text-primary">Sign in</Link></span>
        )}
      </div>
    </AuthShell>
  );
}
