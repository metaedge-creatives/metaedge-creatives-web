import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bell, CheckCheck, MailCheck, Palette, RefreshCw, Send } from "lucide-react";
import { getAdminNotificationPreferences, listAdminNotifications, markAdminNotificationRead, markAllAdminNotificationsRead, saveAdminNotificationPreferences, sendTestAdminEmail } from "@/lib/notifications.functions";

type Preferences = { form: boolean; application: boolean; chat: boolean; applicant_update: boolean };
type Notice = { id: string; kind: string; title: string; body: string; read_at: string | null; created_at: string };
const labels: Record<keyof Preferences, [string, string]> = {
  form: ["Form submissions", "Email admins when a contact, newsletter or other website form arrives."],
  application: ["New applications", "Email admins when a candidate submits a resume."],
  chat: ["New live chats", "Email admins when a visitor starts a conversation."],
  applicant_update: ["Candidate updates", "Allow candidate emails when an application status changes."],
};

export function NotificationCenter({ openEmailStudio }: { openEmailStudio: () => void }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [preferences, setPreferences] = useState<Preferences>({ form: true, application: true, chat: true, applicant_update: true });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);
  const list = useServerFn(listAdminNotifications);
  const getPreferences = useServerFn(getAdminNotificationPreferences);
  const savePreferences = useServerFn(saveAdminNotificationPreferences);
  const markRead = useServerFn(markAdminNotificationRead);
  const markAll = useServerFn(markAllAdminNotificationsRead);
  const testEmail = useServerFn(sendTestAdminEmail);

  async function refresh() {
    setLoading(true); setError("");
    try {
      const [rows, prefs] = await Promise.all([list(), getPreferences()]);
      setNotices(rows as Notice[]); setPreferences(prefs);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Notifications could not be loaded"); }
    setLoading(false);
  }
  useEffect(() => { void refresh(); }, []);

  async function toggle(key: keyof Preferences) {
    const next = { ...preferences, [key]: !preferences[key] };
    setPreferences(next); setError("");
    try { await savePreferences({ data: next }); setMessage("Notification preference saved."); }
    catch { setPreferences(preferences); setError("That preference could not be saved."); }
  }

  async function sendTest() {
    setTesting(true); setMessage(""); setError("");
    try { const result = await testEmail(); setMessage(`Test email sent to ${result.email}.`); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The test email could not be sent"); }
    setTesting(false);
  }

  async function read(id: string) {
    setNotices((items) => items.map((item) => item.id === id ? { ...item, read_at: new Date().toISOString() } : item));
    await markRead({ data: { id } }).catch(() => undefined);
  }

  const unread = notices.filter((notice) => !notice.read_at).length;
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-lg font-semibold">Notification center</h2><p className="text-sm text-muted-foreground">Website activity, email alerts and delivery controls in one place.</p></div><button onClick={refresh} className="inline-flex items-center gap-2 self-start rounded-xl border border-border/60 px-3 py-2 text-sm"><RefreshCw className="h-4 w-4" />Refresh</button></div>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <section className="rounded-2xl border border-border/60 bg-card">
          <div className="flex items-center justify-between border-b border-border/60 p-4"><div className="flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold">Recent activity {unread > 0 && <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">{unread} new</span>}</h3></div>{unread > 0 && <button onClick={async () => { await markAll(); setNotices((items) => items.map((item) => ({ ...item, read_at: new Date().toISOString() }))); }} className="flex items-center gap-1.5 text-xs text-primary"><CheckCheck className="h-3.5 w-3.5" />Mark all read</button>}</div>
          <div className="max-h-[650px] divide-y divide-border/50 overflow-y-auto">{loading ? <p className="p-6 text-sm text-muted-foreground">Loading activity…</p> : notices.length === 0 ? <div className="p-10 text-center"><Bell className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><p className="text-sm text-muted-foreground">New applications, enquiries and chats will appear here.</p></div> : notices.map((notice) => <button key={notice.id} onClick={() => read(notice.id)} className={`block w-full p-4 text-left hover:bg-muted/40 ${!notice.read_at ? "bg-primary/5" : ""}`}><div className="flex items-start justify-between gap-3"><p className="text-sm font-medium">{notice.title}</p>{!notice.read_at && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />}</div><p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-muted-foreground">{notice.body}</p><p className="mt-2 text-[11px] text-muted-foreground">{new Date(notice.created_at).toLocaleString()}</p></button>)}</div>
        </section>
        <div className="space-y-5">
          <section className="rounded-2xl border border-border/60 bg-card p-5"><div className="mb-4 flex items-center gap-2"><MailCheck className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold">Email alerts</h3></div><div className="space-y-4">{(Object.keys(labels) as (keyof Preferences)[]).map((key) => <label key={key} className="flex cursor-pointer items-start justify-between gap-3"><span><span className="block text-sm font-medium">{labels[key][0]}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{labels[key][1]}</span></span><input type="checkbox" checked={preferences[key]} onChange={() => toggle(key)} className="mt-1 h-4 w-4 accent-primary" /></label>)}</div></section>
          <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5"><h3 className="text-sm font-semibold">Email design & delivery</h3><p className="mt-2 text-xs leading-5 text-muted-foreground">Send yourself a branded test, or edit the email subjects and content.</p><div className="mt-4 flex flex-wrap gap-2"><button disabled={testing} onClick={sendTest} className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60"><Send className="h-3.5 w-3.5" />{testing ? "Sending…" : "Send test email"}</button><button onClick={openEmailStudio} className="inline-flex items-center gap-2 rounded-xl border border-primary/25 px-3 py-2 text-xs font-semibold text-primary"><Palette className="h-3.5 w-3.5" />Open Email Studio</button></div></section>
        </div>
      </div>
      {message && <p className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm text-primary">{message}</p>}
      {error && <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    </div>
  );
}
