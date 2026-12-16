import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, MailCheck, RotateCcw } from "lucide-react";
import { requestPasswordReset, resetPasswordWithCode } from "@/lib/password-reset.functions";

export function CodeResetForm({ portal, initialEmail = "", onSuccess }: { portal: "admin" | "client"; initialEmail?: string; onSuccess?: () => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("Enter the six-digit code we emailed you, then choose a new password.");
  const [error, setError] = useState("");
  const request = useServerFn(requestPasswordReset);
  const reset = useServerFn(resetPasswordWithCode);

  useEffect(() => {
    if (initialEmail) setEmail(initialEmail);
  }, [initialEmail]);

  async function resend() {
    setError("");
    if (!email.trim()) return setError("Enter your email address first.");
    setResending(true);
    try {
      await request({ data: { email: email.trim(), portal } });
      setMessage("If that email has an account, a new six-digit code is on its way. It expires in 10 minutes.");
    } catch {
      setError("A code could not be requested right now. Please try again.");
    }
    setResending(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code)) return setError("Enter the six-digit code from your email.");
    if (password.length < 8) return setError("Use at least 8 characters for your new password.");
    if (password !== confirm) return setError("The passwords do not match.");
    setBusy(true);
    try {
      await reset({ data: { email: email.trim(), code, password, portal } });
      setMessage("Your password has been changed. You can now sign in with the new password.");
      setCode("");
      setPassword("");
      setConfirm("");
      onSuccess?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your password could not be changed. Please try again.");
    }
    setBusy(false);
  }

  const input = "w-full rounded-xl border border-border/60 bg-background px-3.5 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="text-xs leading-5 text-muted-foreground">{message}</p>
      </div>
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">Email address</label>
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} placeholder="you@example.com" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">Six-digit code</label>
          <input required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className={`${input} text-center text-xl font-bold tracking-[0.45em]`} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" maxLength={6} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">New password</label>
          <input required type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} placeholder="At least 8 characters" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-foreground">Confirm new password</label>
          <input required type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} placeholder="Repeat your new password" />
        </div>
        {error && <p className="text-xs leading-5 text-destructive">{error}</p>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">
          <KeyRound className="h-4 w-4" />{busy ? "Changing password…" : "Change password"}
        </button>
      </form>
      <button type="button" disabled={resending} onClick={resend} className="mx-auto flex items-center gap-2 text-xs font-medium text-primary disabled:opacity-60">
        <RotateCcw className="h-3.5 w-3.5" />{resending ? "Sending…" : "Send a new code"}
      </button>
    </div>
  );
}
