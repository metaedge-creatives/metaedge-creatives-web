import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BriefcaseBusiness, CheckCircle2, Download, FileText, Mail, MapPin, Phone, RefreshCw, Search, Send, UserRound } from "lucide-react";
import { CareersManager } from "@/components/admin/ContentManagers";
import { getApplicationUpdates, getResumeDownloadUrl, listJobApplications, updateJobApplication } from "@/lib/applications.functions";

const statuses = ["new", "reviewing", "shortlisted", "interview", "offered", "hired", "rejected"] as const;
type Status = typeof statuses[number];
type Application = {
  id: string; first_name: string; last_name: string; email: string; phone: string; address: string;
  position: string; portfolio_url: string | null; resume_path: string; resume_name: string; resume_type: string;
  resume_size: number; status: Status; admin_notes: string; created_at: string; updated_at: string;
};
type Update = { id: string; status: string; message: string; email_sent: boolean; created_at: string };
const statusLabel = (status: string) => status.charAt(0).toUpperCase() + status.slice(1);
const input = "w-full rounded-xl border border-border/60 bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";

export function CareerWorkspace() {
  const [tab, setTab] = useState<"jobs" | "applicants">("jobs");
  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-xl border border-border/60 bg-card p-1">
        <button onClick={() => setTab("jobs")} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "jobs" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Job openings</button>
        <button onClick={() => setTab("applicants")} className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "applicants" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Applicants & resumes</button>
      </div>
      {tab === "jobs" ? <CareersManager /> : <ApplicationManager />}
    </div>
  );
}

export function ApplicationManager() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updates, setUpdates] = useState<Update[]>([]);
  const [status, setStatus] = useState<Status>("new");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [notifyCandidate, setNotifyCandidate] = useState(true);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState("");
  const list = useServerFn(listJobApplications);
  const loadUpdates = useServerFn(getApplicationUpdates);
  const resume = useServerFn(getResumeDownloadUrl);
  const update = useServerFn(updateJobApplication);

  async function refresh() {
    setLoading(true); setError("");
    try {
      const rows = await list({ data: statusFilter ? { status: statusFilter as Status } : {} }) as unknown as Application[];
      setApplications(rows);
      if (!selectedId && rows[0]) setSelectedId(rows[0].id);
      if (selectedId && !rows.some((row) => row.id === selectedId)) setSelectedId(rows[0]?.id || "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Applications could not be loaded");
    }
    setLoading(false);
  }
  useEffect(() => { void refresh(); }, [statusFilter]);

  const selected = applications.find((application) => application.id === selectedId) || null;
  useEffect(() => {
    if (!selected) { setUpdates([]); return; }
    setStatus(selected.status); setNotes(selected.admin_notes || ""); setMessage(""); setResult("");
    loadUpdates({ data: { applicationId: selected.id } }).then((rows) => setUpdates(rows as Update[])).catch(() => setUpdates([]));
  }, [selectedId, selected?.updated_at]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return applications.filter((application) => !q || `${application.first_name} ${application.last_name} ${application.email} ${application.position}`.toLowerCase().includes(q));
  }, [applications, query]);

  async function openResume() {
    if (!selected) return;
    setError("");
    try {
      const { url } = await resume({ data: { applicationId: selected.id } });
      const anchor = document.createElement("a");
      anchor.href = url; anchor.target = "_blank"; anchor.rel = "noreferrer"; anchor.click();
    } catch { setError("The secure resume link could not be created. Please try again."); }
  }

  async function saveUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true); setError(""); setResult("");
    try {
      const response = await update({ data: { applicationId: selected.id, status, notes, message, notifyCandidate } });
      setResult(response.emailSent ? "Update saved and candidate email sent." : notifyCandidate ? "Update saved. The candidate email could not be sent or notifications are disabled." : "Update saved without sending an email.");
      await refresh();
      const rows = await loadUpdates({ data: { applicationId: selected.id } });
      setUpdates(rows as Update[]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The update could not be saved"); }
    setSaving(false);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold">Applicants & private resumes</h2>
          <p className="text-sm text-muted-foreground">Review applications, download resumes, record progress and email candidates.</p>
        </div>
        <button onClick={refresh} className="inline-flex items-center gap-2 self-start rounded-xl border border-border/60 px-3 py-2 text-sm"><RefreshCw className="h-4 w-4" />Refresh</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-[1fr_190px]">
        <div className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email or position" className={`${input} pl-9`} /></div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={input}><option value="">All statuses</option>{statuses.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}</select>
      </div>
      {error && <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <div className="max-h-[760px] space-y-2 overflow-y-auto rounded-2xl border border-border/60 bg-card p-2">
          {loading ? <p className="p-6 text-sm text-muted-foreground">Loading applications…</p> : filtered.length === 0 ? <div className="p-8 text-center"><UserRound className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><p className="text-sm text-muted-foreground">No applications here yet.</p></div> : filtered.map((application) => (
            <button key={application.id} onClick={() => setSelectedId(application.id)} className={`w-full rounded-xl border p-3.5 text-left ${selectedId === application.id ? "border-primary/40 bg-primary/5" : "border-transparent hover:bg-muted/60"}`}>
              <div className="flex items-start justify-between gap-2"><p className="font-medium">{application.first_name} {application.last_name}</p><span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{statusLabel(application.status)}</span></div>
              <p className="mt-1 truncate text-xs text-muted-foreground">{application.position}</p>
              <p className="mt-2 text-[11px] text-muted-foreground">{new Date(application.created_at).toLocaleDateString()}</p>
            </button>
          ))}
        </div>
        {selected ? (
          <div className="space-y-5 rounded-2xl border border-border/60 bg-card p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div><h3 className="text-xl font-semibold">{selected.first_name} {selected.last_name}</h3><p className="mt-1 text-sm text-primary">{selected.position}</p><p className="mt-1 text-xs text-muted-foreground">Applied {new Date(selected.created_at).toLocaleString()}</p></div>
              <button onClick={openResume} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Download className="h-4 w-4" />View resume</button>
            </div>
            <div className="grid gap-3 text-sm md:grid-cols-2">
              <a href={`mailto:${selected.email}`} className="flex items-center gap-2 rounded-xl bg-muted/60 p-3"><Mail className="h-4 w-4 text-primary" />{selected.email}</a>
              <a href={`tel:${selected.phone}`} className="flex items-center gap-2 rounded-xl bg-muted/60 p-3"><Phone className="h-4 w-4 text-primary" />{selected.phone}</a>
              <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 md:col-span-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{selected.address}</p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border/50 p-3 text-sm"><FileText className="h-5 w-5 text-primary" /><div><p className="font-medium">{selected.resume_name}</p><p className="text-xs text-muted-foreground">{(selected.resume_size / 1024 / 1024).toFixed(2)} MB · private, secure link expires in 5 minutes</p></div></div>
            {selected.portfolio_url && <a href={selected.portfolio_url} target="_blank" rel="noreferrer" className="text-sm text-primary underline">{selected.portfolio_url}</a>}
            <form onSubmit={saveUpdate} className="space-y-4 border-t border-border/60 pt-5">
              <div><label className="mb-1.5 block text-xs font-medium">Application status</label><select value={status} onChange={(e) => setStatus(e.target.value as Status)} className={input}>{statuses.map((item) => <option key={item} value={item}>{statusLabel(item)}</option>)}</select></div>
              <div><label className="mb-1.5 block text-xs font-medium">Private admin notes</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={input} placeholder="Interview notes, next steps…" /></div>
              <div><label className="mb-1.5 block text-xs font-medium">Message to candidate</label><textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className={input} placeholder="Write a personal update. If empty, the status change is emailed automatically." /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={notifyCandidate} onChange={(e) => setNotifyCandidate(e.target.checked)} className="h-4 w-4 accent-primary" />Email this update to the candidate</label>
              {result && <p className="flex items-center gap-2 text-sm text-primary"><CheckCircle2 className="h-4 w-4" />{result}</p>}
              <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"><Send className="h-4 w-4" />{saving ? "Saving…" : "Save update"}</button>
            </form>
            <div className="border-t border-border/60 pt-5"><h4 className="mb-3 flex items-center gap-2 text-sm font-semibold"><BriefcaseBusiness className="h-4 w-4" />Update history</h4>{updates.length === 0 ? <p className="text-xs text-muted-foreground">No updates recorded yet.</p> : <div className="space-y-3">{updates.map((item) => <div key={item.id} className="rounded-xl bg-muted/50 p-3"><div className="flex justify-between gap-3 text-xs"><span className="font-semibold text-primary">{statusLabel(item.status)}</span><span className="text-muted-foreground">{new Date(item.created_at).toLocaleString()}</span></div>{item.message && <p className="mt-2 whitespace-pre-wrap text-sm">{item.message}</p>}<p className="mt-2 text-[11px] text-muted-foreground">{item.email_sent ? "Candidate emailed" : "No candidate email sent"}</p></div>)}</div>}</div>
          </div>
        ) : <div className="rounded-2xl border border-dashed border-border/70 p-12 text-center text-sm text-muted-foreground">Select an applicant to see their details and resume.</div>}
      </div>
    </section>
  );
}
