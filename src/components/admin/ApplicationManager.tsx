import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BriefcaseBusiness, CalendarDays, CheckCircle2, Download, ExternalLink, FileText, Mail, MapPin, Phone, RefreshCw, Search, Send, UserRound, X } from "lucide-react";
import { CareersManager } from "@/components/admin/ContentManagers";
import { deleteJobApplication, getApplicationUpdates, getResumeDownloadUrl, listJobApplications, scheduleInterview, updateJobApplication } from "@/lib/applications.functions";
import { downloadCsv, filterJobApplications, formatFileSize, type JobApplicationTypeFilter, type ResumeFileFilter } from "@/lib/admin-workspace";
import { CRM_URL, WORKSPACE_HUB_URL } from "@/lib/integrations";

const statuses = ["new", "reviewing", "shortlisted", "interview", "offered", "hired", "rejected"] as const;
type Status = typeof statuses[number];
export type Application = {
  id: string; career_id: string | null; first_name: string; last_name: string; email: string; phone: string; address: string;
  position: string; portfolio_url: string | null; resume_path: string; resume_name: string; resume_type: string;
  resume_size: number; status: Status; admin_notes: string; created_at: string; updated_at: string;
  interview_at: string | null; interview_location: string | null; interview_message: string | null;
};
type Update = { id: string; status: string; message: string; email_sent: boolean; created_at: string };
export const statusLabels: Record<Status, string> = {
  new: "Pending",
  reviewing: "Reviewed",
  shortlisted: "Shortlisted",
  interview: "Interview",
  offered: "Offered",
  hired: "Hired",
  rejected: "Rejected",
};
export const statusLabel = (status: string) => statusLabels[status as Status] ?? status.charAt(0).toUpperCase() + status.slice(1);
const input = "w-full rounded-xl border border-border/60 bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";

export function CareerWorkspace() {
  return <CareersManager />;
}

function localDateParts(iso: string | null) {
  if (!iso) return { date: "", time: "" };
  const value = new Date(iso);
  if (Number.isNaN(value.getTime())) return { date: "", time: "" };
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60_000).toISOString();
  return { date: local.slice(0, 10), time: local.slice(11, 16) };
}

export function ApplicationManager() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [applicationType, setApplicationType] = useState<JobApplicationTypeFilter>("all");
  const [resumeType, setResumeType] = useState<ResumeFileFilter>("all");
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
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewTime, setInterviewTime] = useState("");
  const [interviewLocation, setInterviewLocation] = useState("");
  const [interviewMessage, setInterviewMessage] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const list = useServerFn(listJobApplications);
  const loadUpdates = useServerFn(getApplicationUpdates);
  const resume = useServerFn(getResumeDownloadUrl);
  const update = useServerFn(updateJobApplication);
  const schedule = useServerFn(scheduleInterview);
  const removeApplication = useServerFn(deleteJobApplication);

  async function refresh() {
    setLoading(true); setError("");
    try {
      const rows = await list({ data: {} }) as unknown as Application[];
      setApplications(rows);
      if (!selectedId && rows[0]) setSelectedId(rows[0].id);
      if (selectedId && !rows.some((row) => row.id === selectedId)) setSelectedId(rows[0]?.id || "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Applications could not be loaded");
    }
    setLoading(false);
  }
  useEffect(() => { void refresh(); }, []);

  const selected = applications.find((application) => application.id === selectedId) || null;
  useEffect(() => {
    if (!selected) { setUpdates([]); return; }
    setStatus(selected.status); setNotes(selected.admin_notes || ""); setMessage(""); setResult("");
    loadUpdates({ data: { applicationId: selected.id } }).then((rows) => setUpdates(rows as Update[])).catch(() => setUpdates([]));
  }, [selectedId, selected?.updated_at]);

  useEffect(() => {
    if (!interviewOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [interviewOpen]);

  const filtered = useMemo(() => filterJobApplications(applications, {
    applicationType,
    resumeType,
    status: statusFilter,
    query,
  }), [applications, applicationType, query, resumeType, statusFilter]);
  const resumeCount = applications.filter((application) => application.resume_path).length;
  const pdfCount = applications.filter((application) => application.resume_type === "application/pdf").length;
  const totalResumeBytes = applications.reduce((total, application) => total + application.resume_size, 0);

  async function openResume() {
    if (!selected) return;
    setError("");
    try {
      const { url } = await resume({ data: { applicationId: selected.id } });
      const anchor = document.createElement("a");
      anchor.href = url; anchor.target = "_blank"; anchor.rel = "noreferrer"; anchor.click();
    } catch { setError("The secure resume link could not be created. Please try again."); }
  }

  function openInterview() {
    if (!selected) return;
    const parts = localDateParts(selected.interview_at);
    setInterviewDate(parts.date);
    setInterviewTime(parts.time);
    setInterviewLocation(selected.interview_location || "");
    setInterviewMessage(selected.interview_message || "");
    setError("");
    setInterviewOpen(true);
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

  async function deleteSelected() {
    if (!selected || !confirm(`Delete the application from ${selected.first_name} ${selected.last_name}? This also removes their private CV.`)) return;
    setError(""); setResult("");
    try {
      await removeApplication({ data: { applicationId: selected.id } });
      setSelectedId("");
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The application could not be deleted");
    }
  }

  async function sendInterview(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setScheduling(true); setError(""); setResult("");
    try {
      const interviewAt = new Date(`${interviewDate}T${interviewTime}`).toISOString();
      const response = await schedule({ data: {
        applicationId: selected.id,
        interviewAt,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        location: interviewLocation,
        message: interviewMessage,
      } });
      setInterviewOpen(false);
      setResult(response.emailSent ? "Interview scheduled and invitation email sent." : "Interview scheduled. The invitation email was not sent because delivery failed or candidate emails are disabled.");
      await refresh();
      const rows = await loadUpdates({ data: { applicationId: selected.id } });
      setUpdates(rows as Update[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The interview could not be scheduled");
    }
    setScheduling(false);
  }

  function exportApplications() {
    downloadCsv(
      `job-applicants-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Applicant", "Email", "Phone", "Position", "Application type", "Status", "Resume", "Resume type", "Resume bytes", "Applied", "Interview"],
      filtered.map((application) => [
        `${application.first_name} ${application.last_name}`,
        application.email,
        application.phone,
        application.position,
        application.career_id ? "Job-specific" : "General application",
        statusLabel(application.status),
        application.resume_name,
        application.resume_type,
        application.resume_size,
        application.created_at,
        application.interview_at,
      ]),
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Job Applicants</p>
          <h1 className="mt-2 text-3xl font-bold">All applications and resumes</h1>
          <p className="mt-2 text-sm text-muted-foreground">Review job-specific and general applications, download private CVs, schedule interviews and email candidates—all in one place.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={refresh} className="inline-flex items-center gap-2 rounded-xl border border-border/60 px-3 py-2 text-sm"><RefreshCw className="h-4 w-4" />Refresh</button>
          <button type="button" onClick={exportApplications} disabled={!filtered.length} className="inline-flex items-center gap-2 rounded-xl border border-border/60 px-3 py-2 text-sm disabled:opacity-50"><Download className="h-4 w-4" />Export CSV</button>
          <a href={WORKSPACE_HUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-border/60 px-3 py-2 text-sm">Workspace Hub<ExternalLink className="h-4 w-4" /></a>
          <a href={`${CRM_URL}/website`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">Open CRM<ExternalLink className="h-4 w-4" /></a>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss"><FileText className="h-5 w-5 text-primary" /><p className="mt-4 text-3xl font-bold">{resumeCount}</p><p className="mt-1 text-xs text-muted-foreground">Private resume files</p></article>
        <article className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss"><p className="text-3xl font-bold">{pdfCount}</p><p className="mt-1 text-xs text-muted-foreground">PDF files · {resumeCount - pdfCount} Word files</p></article>
        <article className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss"><p className="text-3xl font-bold">{formatFileSize(totalResumeBytes)}</p><p className="mt-1 text-xs text-muted-foreground">Total stored file size</p></article>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Filter applications by status">
        <button type="button" onClick={() => setStatusFilter("")} className={`rounded-xl px-4 py-2 text-sm font-medium ${!statusFilter ? "bg-primary text-primary-foreground" : "border border-border/60 bg-card"}`}>All ({applications.length})</button>
        {statuses.map((item) => <button type="button" key={item} onClick={() => setStatusFilter(item)} className={`rounded-xl px-4 py-2 text-sm font-medium ${statusFilter === item ? "bg-primary text-primary-foreground" : "border border-border/60 bg-card"}`}>{statusLabels[item]} ({applications.filter((application) => application.status === item).length})</button>)}
      </div>
      <div className="grid gap-3 rounded-2xl border border-border/60 bg-card p-4 md:grid-cols-[minmax(240px,1fr)_190px_190px]">
        <label className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input aria-label="Search applicants and resumes" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search applicant, position or filename" className={`${input} pl-9`} /></label>
        <select aria-label="Filter application type" value={applicationType} onChange={(event) => setApplicationType(event.target.value as JobApplicationTypeFilter)} className={input}><option value="all">All application types</option><option value="job">Job-specific</option><option value="general">General applications</option></select>
        <select aria-label="Filter resume type" value={resumeType} onChange={(event) => setResumeType(event.target.value as ResumeFileFilter)} className={input}><option value="all">All resume files</option><option value="pdf">PDF</option><option value="word">Word documents</option></select>
      </div>
      {error && <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <div className="max-h-[760px] space-y-2 overflow-y-auto rounded-2xl border border-border/60 bg-card p-2">
          {loading ? <p className="p-6 text-sm text-muted-foreground">Loading applications…</p> : filtered.length === 0 ? <div className="p-8 text-center"><UserRound className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><p className="text-sm text-muted-foreground">No applications here yet.</p></div> : filtered.map((application) => (
            <button type="button" key={application.id} onClick={() => setSelectedId(application.id)} className={`w-full rounded-xl border p-3.5 text-left ${selectedId === application.id ? "border-primary/40 bg-primary/5" : "border-transparent hover:bg-muted/60"}`}>
              <div className="flex items-start justify-between gap-2"><p className="font-medium">{application.first_name} {application.last_name}</p><span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{statusLabel(application.status)}</span></div>
              <p className="mt-1 truncate text-xs text-muted-foreground">{application.position}</p>
              <p className="mt-1 text-[11px] font-medium text-primary">{application.career_id ? "Job-specific" : "General application"}</p>
              <p className="mt-2 text-[11px] text-muted-foreground">{new Date(application.created_at).toLocaleDateString()}</p>
            </button>
          ))}
        </div>
        {selected ? (
          <div className="space-y-5 rounded-2xl border border-border/60 bg-card p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div><h3 className="text-xl font-semibold">{selected.first_name} {selected.last_name}</h3><p className="mt-1 text-sm text-primary">{selected.position}</p><p className="mt-1 text-xs text-muted-foreground">Applied {new Date(selected.created_at).toLocaleString()}</p></div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={openInterview} className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/30 px-4 py-2.5 text-sm font-semibold text-primary"><CalendarDays className="h-4 w-4" />{selected.interview_at ? "Edit interview" : "Schedule interview"}</button>
                <button type="button" onClick={openResume} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Download className="h-4 w-4" />Download CV</button>
              </div>
            </div>
            <div className="grid gap-3 text-sm md:grid-cols-2">
              <a href={`mailto:${selected.email}`} className="flex items-center gap-2 rounded-xl bg-muted/60 p-3"><Mail className="h-4 w-4 text-primary" />{selected.email}</a>
              <a href={`tel:${selected.phone}`} className="flex items-center gap-2 rounded-xl bg-muted/60 p-3"><Phone className="h-4 w-4 text-primary" />{selected.phone}</a>
              <p className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 md:col-span-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{selected.address}</p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-border/50 p-3 text-sm"><FileText className="h-5 w-5 text-primary" /><div><p className="font-medium">{selected.resume_name}</p><p className="text-xs text-muted-foreground">{(selected.resume_size / 1024 / 1024).toFixed(2)} MB · private, secure link expires in 5 minutes</p></div></div>
            {selected.portfolio_url && <a href={selected.portfolio_url} target="_blank" rel="noreferrer" className="text-sm text-primary underline">{selected.portfolio_url}</a>}
            {selected.interview_at && <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm"><p className="flex items-center gap-2 font-semibold text-primary"><CalendarDays className="h-4 w-4" />Interview scheduled</p><p className="mt-2">{new Date(selected.interview_at).toLocaleString()}</p><p className="mt-1 text-muted-foreground">{selected.interview_location}</p></div>}
            <form onSubmit={saveUpdate} className="space-y-4 border-t border-border/60 pt-5">
              <div><label className="mb-1.5 block text-xs font-medium">Application status</label><select value={status} onChange={(e) => setStatus(e.target.value as Status)} className={input}>{statuses.map((item) => <option key={item} value={item}>{statusLabels[item]}</option>)}</select></div>
              <div><label className="mb-1.5 block text-xs font-medium">Private admin notes</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={input} placeholder="Interview notes, next steps…" /></div>
              <div><label className="mb-1.5 block text-xs font-medium">Message to candidate</label><textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className={input} placeholder="Write a personal update. If empty, the status change is emailed automatically." /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={notifyCandidate} onChange={(e) => setNotifyCandidate(e.target.checked)} className="h-4 w-4 accent-primary" />Email this update to the candidate</label>
              {result && <p className="flex items-center gap-2 text-sm text-primary"><CheckCircle2 className="h-4 w-4" />{result}</p>}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"><Send className="h-4 w-4" />{saving ? "Saving…" : "Save update"}</button>
                <button type="button" onClick={deleteSelected} className="rounded-xl border border-destructive/25 px-4 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/5">Delete application</button>
              </div>
            </form>
            <div className="border-t border-border/60 pt-5"><h4 className="mb-3 flex items-center gap-2 text-sm font-semibold"><BriefcaseBusiness className="h-4 w-4" />Update history</h4>{updates.length === 0 ? <p className="text-xs text-muted-foreground">No updates recorded yet.</p> : <div className="space-y-3">{updates.map((item) => <div key={item.id} className="rounded-xl bg-muted/50 p-3"><div className="flex justify-between gap-3 text-xs"><span className="font-semibold text-primary">{statusLabel(item.status)}</span><span className="text-muted-foreground">{new Date(item.created_at).toLocaleString()}</span></div>{item.message && <p className="mt-2 whitespace-pre-wrap text-sm">{item.message}</p>}<p className="mt-2 text-[11px] text-muted-foreground">{item.email_sent ? "Candidate emailed" : "No candidate email sent"}</p></div>)}</div>}</div>
          </div>
        ) : <div className="rounded-2xl border border-dashed border-border/70 p-12 text-center text-sm text-muted-foreground">Select an applicant to see their details and resume.</div>}
      </div>

      {interviewOpen && selected && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-foreground/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setInterviewOpen(false); }}>
          <form onSubmit={sendInterview} className="my-auto w-full max-w-xl rounded-3xl border border-border bg-card p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="interview-title">
            <div className="flex items-start justify-between gap-4"><div><h3 id="interview-title" className="text-2xl font-bold">Schedule interview</h3><p className="mt-1 text-sm text-muted-foreground">{selected.first_name} {selected.last_name} — {selected.position}</p></div><button type="button" aria-label="Close interview form" onClick={() => setInterviewOpen(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted"><X className="h-5 w-5" /></button></div>
            <p className="mt-5 rounded-xl bg-primary/10 p-3 text-sm text-primary">An interview invitation email will be sent to <strong>{selected.email}</strong>.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">Interview date *<input required type="date" value={interviewDate} onChange={(event) => setInterviewDate(event.target.value)} className={`${input} mt-1.5`} /></label>
              <label className="text-sm font-medium">Interview time *<input required type="time" value={interviewTime} onChange={(event) => setInterviewTime(event.target.value)} className={`${input} mt-1.5`} /></label>
            </div>
            <label className="mt-4 block text-sm font-medium">Location / meeting link *<input required value={interviewLocation} onChange={(event) => setInterviewLocation(event.target.value)} placeholder="Office address, Google Meet link, Zoom link…" className={`${input} mt-1.5`} /></label>
            <label className="mt-4 block text-sm font-medium">Additional message (optional)<textarea value={interviewMessage} onChange={(event) => setInterviewMessage(event.target.value)} rows={4} placeholder="Add instructions or notes for the candidate…" className={`${input} mt-1.5`} /></label>
            <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setInterviewOpen(false)} className="rounded-xl border border-border px-5 py-2.5 text-sm font-semibold">Cancel</button><button disabled={scheduling} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"><Send className="h-4 w-4" />{scheduling ? "Scheduling…" : "Send interview email"}</button></div>
          </form>
        </div>
      )}
    </section>
  );
}
