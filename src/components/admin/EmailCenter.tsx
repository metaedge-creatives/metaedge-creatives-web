import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bell, CheckCircle2, Inbox, LayoutTemplate, Mail, RefreshCw, Search, XCircle } from "lucide-react";
import EmailStudio from "@/components/admin/EmailStudio";
import { NotificationCenter } from "@/components/admin/NotificationCenter";
import { getEmailCenterSummary } from "@/lib/email-center.functions";

type EmailLog = {
  id: string;
  template: string;
  recipient: string;
  subject: string;
  status: "sent" | "failed";
  provider_id: string | null;
  error_message: string | null;
  created_at: string;
};
type Summary = {
  logs: EmailLog[];
  total: number;
  sent: number;
  failed: number;
  notificationsEnabled: number;
  notificationsTotal: number;
};
type Tab = "sent" | "notifications" | "templates";

const templateNames: Record<string, string> = {
  "contact-received": "Contact acknowledgement",
  "application-received": "Application acknowledgement",
  "application-update": "Application status update",
  "interview-invitation": "Interview invitation",
  "password-reset": "Password reset",
  "team-notification": "Admin activity notification",
  "chat-started": "Chat acknowledgement",
};

export default function EmailCenter() {
  const getSummary = useServerFn(getEmailCenterSummary);
  const [tab, setTab] = useState<Tab>("sent");
  const [summary, setSummary] = useState<Summary>({ logs: [], total: 0, sent: 0, failed: 0, notificationsEnabled: 4, notificationsTotal: 4 });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      setSummary(await getSummary() as Summary);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Email activity could not be loaded");
    }
    setLoading(false);
  }
  useEffect(() => { void refresh(); }, []);

  const logs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return summary.logs.filter((log) =>
      (!status || log.status === status) &&
      (!q || `${log.recipient} ${log.subject} ${log.template}`.toLowerCase().includes(q)),
    );
  }, [summary.logs, query, status]);

  const stats = [
    { label: "Total emails", value: summary.total, icon: Mail },
    { label: "Sent", value: summary.sent, icon: CheckCircle2 },
    { label: "Failed", value: summary.failed, icon: XCircle },
    { label: "Notifications on", value: `${summary.notificationsEnabled}/${summary.notificationsTotal}`, icon: Bell },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-3xl font-bold">Email center</h1>
          <p className="mt-1 text-sm text-muted-foreground">Every website email, which event sent it, and how it looks.</p>
        </div>
        <button type="button" onClick={refresh} className="inline-flex items-center gap-2 self-start rounded-xl border border-border/60 bg-card px-3 py-2 text-sm"><RefreshCw className="h-4 w-4" />Refresh</button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 rounded-2xl border border-border/60 bg-card p-5">
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${label === "Failed" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}><Icon className="h-5 w-5" /></span>
            <div><p className="text-2xl font-bold">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>
          </div>
        ))}
      </div>

      <div className="inline-flex flex-wrap rounded-xl bg-muted/70 p-1" role="tablist" aria-label="Email center sections">
        {([{ id: "sent", label: "Sent emails", icon: Inbox }, { id: "notifications", label: "Notifications", icon: Bell }, { id: "templates", label: "Templates", icon: LayoutTemplate }] as const).map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ${tab === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}><Icon className="h-4 w-4" />{label}</button>
        ))}
      </div>

      {error && <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

      {tab === "sent" && (
        <section className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
            <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input aria-label="Search sent emails" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search recipient or subject" className="w-full rounded-xl border border-border/60 bg-card py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary" /></div>
            <select aria-label="Filter email status" value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-border/60 bg-card px-3 py-2.5 text-sm"><option value="">All statuses</option><option value="sent">Sent</option><option value="failed">Failed</option></select>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border/60 text-xs text-muted-foreground"><tr><th className="px-5 py-4 font-medium">To</th><th className="px-5 py-4 font-medium">Subject</th><th className="px-5 py-4 font-medium">Template</th><th className="px-5 py-4 font-medium">Status</th><th className="px-5 py-4 font-medium">When</th></tr></thead>
              <tbody className="divide-y divide-border/50">
                {loading ? <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">Loading email activity…</td></tr> : logs.length === 0 ? <tr><td colSpan={5} className="p-10 text-center text-muted-foreground">No matching emails yet. New sends and failures will appear here.</td></tr> : logs.map((log) => (
                  <tr key={log.id}>
                    <td className="max-w-[230px] truncate px-5 py-4 font-medium" title={log.recipient}>{log.recipient}</td>
                    <td className="max-w-[320px] px-5 py-4"><p className="truncate" title={log.subject}>{log.subject}</p>{log.error_message && <p className="mt-1 truncate text-xs text-destructive" title={log.error_message}>{log.error_message}</p>}</td>
                    <td className="px-5 py-4 text-muted-foreground">{templateNames[log.template] ?? log.template}</td>
                    <td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${log.status === "sent" ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>{log.status === "sent" ? "Sent" : "Failed"}</span></td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {tab === "notifications" && <NotificationCenter openEmailStudio={() => setTab("templates")} />}
      {tab === "templates" && <EmailStudio />}
    </div>
  );
}
