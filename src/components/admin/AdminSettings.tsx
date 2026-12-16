import { useState } from "react";
import {
  UserRound,
  LockKeyhole,
  Globe,
  ExternalLink,
  Mail,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useClientAuth } from "@/hooks/use-client-auth";
import { CRM_URL, WORKSPACE_HUB_URL } from "@/lib/integrations";
export default function AdminSettings({
  website,
  children,
}: {
  website: () => void;
  children: React.ReactNode;
}) {
  const { user, logout } = useClientAuth();
  const [tab, setTab] = useState("account");
  const [name, setName] = useState(user?.name ?? "");
  const [password, setPassword] = useState("");
  const [current, setCurrent] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      if (tab === "security") {
        if (password !== confirm) throw new Error("Passwords do not match.");
        if (!user?.email) throw new Error("Sign in again.");
        const login = await supabase.auth.signInWithPassword({
          email: user.email,
          password: current,
        });
        if (login.error) throw new Error("Current password is incorrect.");
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setPassword("");
        setCurrent("");
        setConfirm("");
      } else {
        const { error } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
        if (error) throw error;
      }
      setNotice("Settings saved");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  };
  const field = "w-full rounded-lg border border-border bg-background p-3 text-sm";
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase text-primary">Admin portal</p>
        <h1 className="mt-2 text-3xl font-bold">Settings</h1>
      </div>
      <nav className="flex flex-wrap gap-2" aria-label="Settings sections">
        {[
          { id: "account", icon: UserRound, label: "Profile" },
          { id: "security", icon: LockKeyhole, label: "Security" },
          { id: "website", icon: Globe, label: "Website" },
          { id: "connections", icon: Mail, label: "Connections" },
        ].map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "default" : "outline"}
            onClick={() => {
              setTab(t.id);
              setNotice("");
            }}
          >
            <t.icon />
            {t.label}
          </Button>
        ))}
      </nav>
      {notice && (
        <p role="status" className="rounded-lg border border-border p-3 text-sm">
          {notice}
        </p>
      )}
      {(tab === "account" || tab === "security") && (
        <form className="max-w-2xl space-y-5" onSubmit={save}>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            {tab === "account" ? <UserRound /> : <ShieldCheck />}
            {tab === "account" ? "Your profile" : "Change password"}
          </h2>
          {tab === "account" ? (
            <>
              <label className="grid gap-2 text-sm">
                Display name
                <input
                  required
                  className={field}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Email
                <input disabled className={field} value={user?.email ?? ""} />
              </label>
              <p className="text-sm text-muted-foreground">Administrator access</p>
            </>
          ) : (
            <>
              {[
                { label: "Current password", value: current, set: setCurrent },
                { label: "New password", value: password, set: setPassword },
                { label: "Confirm new password", value: confirm, set: setConfirm },
              ].map((v) => (
                <label key={v.label} className="grid gap-2 text-sm">
                  {v.label}
                  <input
                    required
                    type="password"
                    minLength={v.label === "Current password" ? 1 : 8}
                    autoComplete={
                      v.label === "Current password" ? "current-password" : "new-password"
                    }
                    className={field}
                    value={v.value}
                    onChange={(e) => v.set(e.target.value)}
                  />
                </label>
              ))}
            </>
          )}
          <Button disabled={busy} type="submit">
            {busy ? "Saving…" : "Save changes"}
          </Button>
        </form>
      )}
      {tab === "website" && (
        <div className="space-y-5">
          {children}
          <Button variant="outline" onClick={website}>
            <Globe />
            Website settings
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <a href="/sitemap.xml" target="_blank" rel="noreferrer">
                Sitemap
                <ExternalLink />
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href="/robots.txt" target="_blank" rel="noreferrer">
                Robots.txt
                <ExternalLink />
              </a>
            </Button>
          </div>
        </div>
      )}
      {tab === "connections" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { name: "Website Leads in CRM", href: `${CRM_URL}/leads` },
            { name: "Job Applicants in CRM", href: `${CRM_URL}/website` },
            { name: "General Applicants in CRM", href: `${CRM_URL}/website` },
            { name: "Resumes in Workspace Hub", href: WORKSPACE_HUB_URL },
            { name: "Website Connection in CRM", href: `${CRM_URL}/settings/website` },
          ].map((v) => (
            <Button variant="outline" className="h-24 justify-between p-5" key={v.name} asChild>
              <a href={v.href} target="_blank" rel="noreferrer">
                {v.name}
                <ExternalLink />
              </a>
            </Button>
          ))}
        </div>
      )}
      <div className="border-t border-border pt-5">
        <Button variant="outline" onClick={() => void logout()}>
          <LogOut />
          Sign out
        </Button>
      </div>
    </div>
  );
}
