import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArchiveRestore, CheckCircle2, DatabaseBackup, Download, FileJson, ShieldCheck, Upload } from "lucide-react";
import { exportWebsiteBackup, importWebsiteBackup } from "@/lib/backup.functions";

export function BackupManager() {
  const [busy, setBusy] = useState<"export" | "import" | "">("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const exportBackup = useServerFn(exportWebsiteBackup);
  const importBackup = useServerFn(importWebsiteBackup);

  async function downloadBackup() {
    setBusy("export"); setError(""); setMessage("");
    try {
      const backup = await exportBackup();
      const blob = new Blob([JSON.stringify(backup)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `metaedge-backup-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      const rows = Object.values(backup.tables).reduce((total, table) => total + (table?.length || 0), 0);
      setMessage(`Backup downloaded with ${rows} records and ${backup.files.length} resume files. Keep it somewhere private.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The backup could not be created"); }
    setBusy("");
  }

  async function restore(file: File) {
    setBusy("import"); setError(""); setMessage("");
    try {
      if (file.size > 100 * 1024 * 1024) throw new Error("This backup is larger than 100 MB. Please split older resume files into a second archive.");
      const parsed = JSON.parse(await file.text());
      const result = await importBackup({ data: parsed });
      const rows = Object.values(result.restoredTables).reduce((total, count) => total + count, 0);
      setMessage(`Restore complete: ${rows} records and ${result.restoredFiles} resume files uploaded. Existing matching records were updated; nothing was deleted.`);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The backup could not be restored"); }
    setBusy("");
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="space-y-6">
      <div><h2 className="text-lg font-semibold">Website backups</h2><p className="text-sm text-muted-foreground">Download your content, enquiries, chats, applications and resumes, then upload the backup to another website.</p></div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/60 bg-card p-6">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><DatabaseBackup className="h-5 w-5" /></div>
          <h3 className="font-semibold">Make a backup now</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Creates one JSON file containing your website records and every uploaded resume. Matching IDs are preserved for a later restore.</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />Pages, posts, products, careers and settings</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />Form submissions, chats and applicant history</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />Private resume files included in the download</li>
          </ul>
          <button disabled={Boolean(busy)} onClick={downloadBackup} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"><Download className="h-4 w-4" />{busy === "export" ? "Preparing backup…" : "Download full backup"}</button>
        </section>
        <section className="rounded-2xl border border-border/60 bg-card p-6">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><ArchiveRestore className="h-5 w-5" /></div>
          <h3 className="font-semibold">Upload & restore a backup</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Merges a previous backup into this website. Existing matching records are updated and new records are added. This never deletes current content.</p>
          <div className="mt-5 rounded-xl border border-dashed border-border/70 bg-muted/30 p-5 text-center"><FileJson className="mx-auto mb-2 h-7 w-7 text-muted-foreground" /><p className="text-xs text-muted-foreground">Choose a MetaEdge .json backup, up to 100 MB.</p></div>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) void restore(file); }} />
          <button disabled={Boolean(busy)} onClick={() => fileRef.current?.click()} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-primary/30 px-4 py-2.5 text-sm font-semibold text-primary disabled:opacity-60"><Upload className="h-4 w-4" />{busy === "import" ? "Restoring backup…" : "Choose backup to upload"}</button>
        </section>
      </div>
      {message && <p className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-primary"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{message}</p>}
      {error && <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">{error}</p>}
      <p className="text-xs leading-5 text-muted-foreground">Backups contain private personal information. Store them securely. Account passwords and active sign-in sessions are never exported; admin email and role records are included so access can be recreated.</p>
    </div>
  );
}
