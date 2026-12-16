import { useState, type FormEvent, type ReactNode } from "react";
import { ShieldCheck, Lock, Mail, ArrowLeft, KeyRound, Eye, EyeOff, ArrowRight, MessageSquare, FolderKanban, LayoutTemplate, Sparkles } from "lucide-react";
import { Link, useLocation } from "@/lib/wouter-compat";
import { useClientAuth } from "@/hooks/use-client-auth";
import { requestPasswordReset } from "@/lib/password-reset.functions";
import logo from "@/assets/logo-metaedge.webp";

const input =
  "w-full rounded-2xl border border-border bg-background/80 py-3.5 pl-11 pr-11 text-sm text-foreground placeholder:text-muted-foreground/70 outline-hidden transition focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10";

const capabilities = [
  { icon: MessageSquare, title: "Live Client Chats", desc: "Reply to incoming website leads in real time." },
  { icon: FolderKanban, title: "Portfolio & Products", desc: "Publish case studies and templates without code." },
  { icon: LayoutTemplate, title: "Visual Page Builder", desc: "Launch custom landing pages and toggle modules." },
];

/** Full-screen light-mode wrapper for the admin portal, separate from the client portal. */
export function AdminScreen({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12 text-foreground">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(700px circle at 12% 8%, hsl(var(--primary) / 0.10), transparent 55%), radial-gradient(600px circle at 88% 92%, hsl(var(--primary) / 0.08), transparent 55%)",
        }}
      />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <img src={logo} alt="MetaEdge Creatives" className="h-20 w-auto max-w-[65%] object-contain sm:h-24" />
          <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Admin
          </span>
        </div>
        <div className="rounded-3xl border border-border/80 bg-card/95 p-8 shadow-2xl shadow-primary/5 backdrop-blur-xl">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">Restricted area · Authorized MetaEdge Creatives staff only</p>
      </div>
    </main>
  );
}

export default function AdminLogin() {
  const { login, signup } = useClientAuth();
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<"login" | "forgot" | "activate">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setBusy(true);
    if (mode === "login") {
      const r = await login(email, password);
      if (!r.success) setErr(r.error ?? "Could not sign in.");
    } else if (mode === "activate") {
      const r = await signup("MetaEdge Creatives Admin", email, password);
      if (!r.success) setErr(r.error ?? "Could not activate.");
      else if (r.needsConfirm) setMsg("Check your inbox and confirm your email, then sign in here.");
    } else {
      try {
        await requestPasswordReset({ data: { email: email.trim(), portal: "admin" } });
        navigate(`/reset-password?portal=admin&email=${encodeURIComponent(email.trim())}`);
      } catch {
        setErr("A reset code could not be requested right now. Please try again.");
      }
    }
    setBusy(false);
  }

  function switchMode(next: "login" | "forgot" | "activate") {
    setMode(next);
    setErr("");
    setMsg("");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground sm:px-6 lg:px-8">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(800px circle at 10% 10%, hsl(var(--primary) / 0.11), transparent 55%), radial-gradient(700px circle at 90% 85%, hsl(var(--primary) / 0.08), transparent 55%), radial-gradient(hsl(var(--foreground) / 0.06) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 24px 24px",
        }}
      />

      <div className="relative grid w-full max-w-5xl items-stretch gap-6 lg:grid-cols-12">
        <section className="relative hidden flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-card/80 p-10 shadow-xl shadow-primary/5 backdrop-blur-xl lg:col-span-5 lg:flex">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full"
            aria-hidden
            style={{ background: "radial-gradient(circle, hsl(var(--primary) / 0.14), transparent 70%)" }}
          />
          <div>
            <div className="flex items-center gap-3">
              <img src={logo} alt="MetaEdge Creatives" className="h-24 w-auto max-w-[65%] object-contain" />
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-3 w-3" /> Admin
              </span>
            </div>
            <h2 className="mt-10 text-3xl font-bold leading-tight tracking-tight text-foreground">
              Command center for your digital studio.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Sign in to manage live visitor conversations, publish portfolio case studies, and update pages in seconds.
            </p>
            <div className="mt-8 space-y-4">
              {capabilities.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3.5 rounded-2xl border border-border/60 bg-background/70 p-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-8 text-xs text-muted-foreground">Restricted workspace · Authorized MetaEdge Creatives staff only</p>
        </section>

        <section className="flex flex-col justify-center rounded-3xl border border-border/80 bg-card/95 p-7 shadow-2xl shadow-primary/5 backdrop-blur-xl sm:p-10 lg:col-span-7">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <img src={logo} alt="MetaEdge Creatives" className="h-20 w-auto max-w-[65%] object-contain" />
            <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              Admin
            </span>
          </div>

          <div className="mb-7 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
              {mode !== "forgot" ? <ShieldCheck className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {mode === "login" ? "Admin sign in" : mode === "activate" ? "Activate admin account" : "Reset admin password"}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {mode === "login"
                  ? "Welcome back. Enter your credentials to open the workspace."
                  : mode === "activate"
                    ? "First time here? Set a password for your approved admin email."
                    : "We'll email you a six-digit code to set a new password."}
              </p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="admin-email"
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="info@metaedgecreatives.com"
                  className={input}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="admin-password" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Password
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="admin-password"
                    required
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder="Enter your password"
                    minLength={mode === "activate" ? 8 : undefined}
                    className={input}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted-foreground transition hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {err && (
              <div className="rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                {err}
              </div>
            )}
            {msg && (
              <div className="rounded-xl border border-primary/25 bg-primary/10 px-4 py-2.5 text-sm text-foreground">
                {msg}
              </div>
            )}

            <button
              disabled={busy}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-primary/90 disabled:opacity-60"
            >
              <span>
                {busy ? "Please wait..." : mode === "login" ? "Sign in to admin" : mode === "activate" ? "Activate account" : "Send 6-digit code"}
              </span>
              {!busy && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5 text-sm">
            {mode !== "login" ? (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition hover:text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchMode("activate")}
                className="font-medium text-muted-foreground transition hover:text-foreground"
              >
                First time? Activate account
              </button>
            )}
            <Link href="/" className="font-medium text-muted-foreground transition hover:text-primary">
              Back to website
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
