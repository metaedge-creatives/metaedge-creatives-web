import { useState } from "react";
import { Contact, Briefcase, FileText, ExternalLink, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CRM_URL, WORKSPACE_HUB_URL } from "@/lib/integrations";
import { listCrmLeads } from "@/lib/crm.functions";
import { supabase } from "@/integrations/supabase/client";
function RecentCrmLeads() {
  const list = useServerFn(listCrmLeads);
  const leads = useQuery({ queryKey: ["crm-leads"], queryFn: () => list({ data: { limit: 25 } }) });
  const events = useQuery({
    queryKey: ["crm-content-events"],
    queryFn: async () => {
      const { data, error } = await supabase.from("crm_content_events")
        .select("event_id, action, collection, record_id, status, created_at")
        .order("created_at", { ascending: false }).limit(10);
      if (error) throw error;
      return data;
    },
  });
  return (
    <div className="mt-8 grid gap-5 lg:grid-cols-2">
      <section className="rounded-lg p-6 portal-gloss">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Recent leads in your CRM</h2>
          <Button size="sm" variant="ghost" onClick={() => leads.refetch()}>Refresh</Button>
        </div>
        {leads.isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
          : leads.error || leads.data?.error ? <p className="mt-4 text-sm text-destructive">{leads.data?.error || "Couldn't load leads."}</p>
          : !leads.data?.leads.length ? <p className="mt-4 text-sm text-muted-foreground">No leads from this website yet.</p>
          : (
            <ul className="mt-4 divide-y divide-border/60">
              {leads.data.leads.map((l) => (
                <li key={l.submission_id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{l.lead.name || l.lead.email || l.lead.phone}</p>
                    <p className="truncate text-xs text-muted-foreground">{l.kind.replace("_", " ")} · {new Date(l.submitted_at).toLocaleString()}</p>
                  </div>
                  <span className="shrink-0 self-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold capitalize text-primary">{l.lead.status}</span>
                </li>
              ))}
            </ul>
          )}
      </section>
      <section className="rounded-lg p-6 portal-gloss">
        <h2 className="text-lg font-bold">Content updates from your CRM</h2>
        {!events.data?.length ? <p className="mt-4 text-sm text-muted-foreground">No updates received yet.</p> : (
          <ul className="mt-4 divide-y divide-border/60">
            {events.data.map((e) => (
              <li key={e.event_id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium capitalize">{e.action} {e.collection?.replace("_", " ") ?? ""}</p>
                  <p className="truncate text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString()}</p>
                </div>
                <span className={`shrink-0 self-center text-xs font-semibold ${e.status < 300 ? "text-primary" : "text-destructive"}`}>{e.status < 300 ? "Applied" : "Rejected"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function WebsiteSubmissions() {
  const [kind, setKind] = useState<string>("all");
  const q = useQuery({
    queryKey: ["website-submissions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("website_submissions").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });
  const kinds = [["all", "All"], ["contact", "Enquiries"], ["job_application", "Job applications"], ["newsletter", "Newsletter"], ["chat", "Chat"]] as const;
  const rows = (q.data ?? []).filter((r) => kind === "all" || r.kind === kind);
  return (
    <section className="mt-8 rounded-lg p-6 portal-gloss" data-testid="website-submissions">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">All submissions on this website</h2>
        <Button size="sm" variant="ghost" onClick={() => q.refetch()}>Refresh</Button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {kinds.map(([k, label]) => (
          <button key={k} type="button" onClick={() => setKind(k)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${kind === k ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{label}</button>
        ))}
      </div>
      {q.isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
        : !rows.length ? <p className="mt-4 text-sm text-muted-foreground">Nothing here yet.</p>
        : (
          <ul className="mt-4 divide-y divide-border/60">
            {rows.map((r) => (
              <li key={r.id} className="py-4 text-sm">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{r.name || r.email || r.phone}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {r.kind.replace("_", " ")} · {new Date(r.created_at).toLocaleString()}{r.email ? ` · ${r.email}` : ""}{r.phone ? ` · ${r.phone}` : ""}
                    </p>
                  </div>
                  <span className={`shrink-0 self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.delivered_to_crm ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {r.delivered_to_crm ? "Also in CRM" : "Website only"}
                  </span>
                </div>
                {r.message && <p className="mt-2 whitespace-pre-line text-muted-foreground">{r.message}</p>}
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}

export default function Submissions() {
  const destinations = [
    {
      name: "Website leads",
      detail: "Contact enquiries, newsletter subscriptions and chat contacts",
      href: `${CRM_URL}/leads`,
      icon: Contact,
    },
    {
      name: "Job applicants",
      detail: "Applicant details and application history in your CRM",
      href: `${CRM_URL}/website`,
      icon: Briefcase,
    },
    {
      name: "Resumes & applications",
      detail: "Resume files and full job applications in Workspace Hub",
      href: WORKSPACE_HUB_URL,
      icon: FileText,
    },
    {
      name: "Website connection",
      detail: "Manage the website connection in your CRM",
      href: `${CRM_URL}/settings/website`,
      icon: MessageCircle,
    },
  ];
  return (
    <div>
      <p className="text-xs font-semibold text-primary">Connected workspaces</p>
      <h1 className="mt-2 text-3xl font-bold">Website submissions</h1>
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {destinations.map((d) => (
          <article key={d.name} className="rounded-lg p-6 portal-gloss">
            <d.icon className="mb-5 h-8 w-8 text-primary" />
            <h2 className="text-xl font-bold">{d.name}</h2>
            <p className="mb-6 mt-2 text-sm leading-relaxed text-muted-foreground">{d.detail}</p>
            <Button asChild variant="outline">
              <a href={d.href} target="_blank" rel="noreferrer">
                Open {d.name.toLowerCase()}
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </article>
        ))}
      </div>
      <WebsiteSubmissions />
      <RecentCrmLeads />
    </div>
  );
}
