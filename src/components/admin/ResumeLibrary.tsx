import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, ExternalLink, FileText, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getResumeDownloadUrl, listJobApplications } from "@/lib/applications.functions";
import { downloadCsv, formatFileSize } from "@/lib/admin-workspace";
import { WORKSPACE_HUB_URL } from "@/lib/integrations";
import { statusLabel, type Application } from "@/components/admin/ApplicationManager";

const input = "w-full rounded-xl border border-border/60 bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";

export default function ResumeLibrary() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [downloading, setDownloading] = useState("");
  const [error, setError] = useState("");
  const list = useServerFn(listJobApplications);
  const resume = useServerFn(getResumeDownloadUrl);
  const applications = useQuery({
    queryKey: ["resume-library"],
    queryFn: () => list({ data: { scope: "resumes" } }) as Promise<Application[]>,
  });
  const rows = useMemo(() => applications.data ?? [], [applications.data]);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return rows.filter((row) => {
      const isPdf = row.resume_type === "application/pdf";
      if (type === "pdf" && !isPdf) return false;
      if (type === "word" && isPdf) return false;
      return !search || `${row.first_name} ${row.last_name} ${row.email} ${row.position} ${row.resume_name}`.toLowerCase().includes(search);
    });
  }, [rows, query, type]);
  const totalBytes = rows.reduce((sum, row) => sum + row.resume_size, 0);
  const pdfCount = rows.filter((row) => row.resume_type === "application/pdf").length;

  async function openResume(application: Application) {
    setDownloading(application.id); setError("");
    try {
      const { url } = await resume({ data: { applicationId: application.id } });
      const anchor = document.createElement("a");
      anchor.href = url; anchor.target = "_blank"; anchor.rel = "noreferrer"; anchor.click();
    } catch {
      setError("The secure resume link could not be created. Please try again.");
    } finally {
      setDownloading("");
    }
  }

  function exportResumes() {
    downloadCsv(
      `resume-library-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Applicant", "Email", "Position", "Application type", "Status", "Resume file", "File type", "Bytes", "Applied"],
      filtered.map((row) => [`${row.first_name} ${row.last_name}`, row.email, row.position, row.career_id ? "Job applicant" : "General applicant", statusLabel(row.status), row.resume_name, row.resume_type, row.resume_size, row.created_at]),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Resumes</p><h1 className="mt-2 text-3xl font-bold">Secure resume library</h1><p className="mt-2 text-sm text-muted-foreground">One private library for job-specific and general applications. Download links expire after five minutes.</p></div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => applications.refetch()}><RefreshCw />Refresh</Button><Button variant="outline" onClick={exportResumes} disabled={!filtered.length}><Download />Export list</Button><Button asChild><a href={WORKSPACE_HUB_URL} target="_blank" rel="noreferrer">Workspace Hub<ExternalLink /></a></Button></div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss"><FileText className="h-5 w-5 text-primary" /><p className="mt-4 text-3xl font-bold">{rows.length}</p><p className="mt-1 text-xs text-muted-foreground">Private resume files</p></article>
        <article className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss"><p className="text-3xl font-bold">{pdfCount}</p><p className="mt-1 text-xs text-muted-foreground">PDF files · {rows.length - pdfCount} Word files</p></article>
        <article className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss"><p className="text-3xl font-bold">{formatFileSize(totalBytes)}</p><p className="mt-1 text-xs text-muted-foreground">Total stored file size</p></article>
      </div>

      <section className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss">
        <div className="grid gap-3 md:grid-cols-[minmax(240px,1fr)_190px]">
          <label className="relative"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input aria-label="Search resumes" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search applicant, position or filename" className={`${input} pl-9`} /></label>
          <select aria-label="Filter resume type" value={type} onChange={(event) => setType(event.target.value)} className={input}><option value="all">All file types</option><option value="pdf">PDF</option><option value="word">Word documents</option></select>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
        {applications.isLoading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading private resumes…</p>
          : applications.error ? <p role="alert" className="mt-5 text-sm text-destructive">The resume library could not be loaded.</p>
          : !filtered.length ? <p className="py-12 text-center text-sm text-muted-foreground">No resumes match these filters.</p>
          : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead><tr className="border-b border-border/60 text-xs text-muted-foreground"><th className="pb-3 font-medium">Applicant</th><th className="pb-3 font-medium">Application</th><th className="pb-3 font-medium">Resume</th><th className="pb-3 font-medium">Status</th><th className="pb-3 font-medium">Applied</th><th className="pb-3 font-medium">Secure file</th></tr></thead><tbody className="divide-y divide-border/50">{filtered.map((row) => <tr key={row.id}><td className="py-4 pr-4"><p className="font-semibold">{row.first_name} {row.last_name}</p><a className="mt-1 block text-xs text-primary" href={`mailto:${row.email}`}>{row.email}</a></td><td className="py-4 pr-4"><p>{row.position}</p><p className="mt-1 text-xs text-muted-foreground">{row.career_id ? "Job applicant" : "General applicant"}</p></td><td className="max-w-[230px] py-4 pr-4"><p className="truncate">{row.resume_name}</p><p className="mt-1 text-xs text-muted-foreground">{formatFileSize(row.resume_size)} · {row.resume_type === "application/pdf" ? "PDF" : "Word"}</p></td><td className="py-4 pr-4"><span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{statusLabel(row.status)}</span></td><td className="whitespace-nowrap py-4 pr-4 text-xs text-muted-foreground">{new Date(row.created_at).toLocaleDateString()}</td><td className="py-4"><Button size="sm" variant="outline" disabled={downloading === row.id} onClick={() => openResume(row)}><Download />{downloading === row.id ? "Opening…" : "View CV"}</Button></td></tr>)}</tbody></table></div>}
      </section>
    </div>
  );
}
