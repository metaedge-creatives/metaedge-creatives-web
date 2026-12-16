import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Briefcase, CheckCircle2, Contact, ExternalLink, FileText, Globe, RefreshCw, Settings2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { listCrmLeads } from "@/lib/crm.functions";
import { CRM_URL, WORKSPACE_HUB_URL } from "@/lib/integrations";

const destinations = [
  { name: "Website Leads", detail: "Contact enquiries, newsletter subscriptions and chat contacts", href: `${CRM_URL}/leads`, icon: Contact },
  { name: "Job Applicants", detail: "Applications and candidate records in the CRM website workspace", href: `${CRM_URL}/website`, icon: Briefcase },
  { name: "Resumes", detail: "Private resume delivery and application files in Workspace Hub", href: WORKSPACE_HUB_URL, icon: FileText },
  { name: "CRM Website Connection", detail: "Connection credentials, content delivery and website settings", href: `${CRM_URL}/settings/website`, icon: Settings2 },
];

export default function WebsiteConnection() {
  const readLeads = useServerFn(listCrmLeads);
  const crm = useQuery({ queryKey: ["connection-crm-leads"], queryFn: () => readLeads({ data: { limit: 10 } }) });
  const events = useQuery({
    queryKey: ["crm-content-events"],
    queryFn: async () => {
      const { data, error } = await supabase.from("crm_content_events").select("event_id, action, collection, record_id, status, created_at").order("created_at", { ascending: false }).limit(12);
      if (error) throw error;
      return data;
    },
  });
  const local = useQuery({
    queryKey: ["connection-local-delivery"],
    queryFn: async () => {
      const { data, error } = await supabase.from("website_submissions").select("id, delivered_to_crm").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data;
    },
  });
  const delivered = local.data?.filter((row) => row.delivered_to_crm).length ?? 0;
  const connected = Boolean(crm.data && !crm.data.error);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-primary">Website Connection</p><h1 className="mt-2 text-3xl font-bold">Website and CRM connection</h1><p className="mt-2 text-sm text-muted-foreground">Monitor lead delivery, review CRM content updates and open each connected workspace.</p></div>
        <Button variant="outline" onClick={() => { void crm.refetch(); void events.refetch(); void local.refetch(); }}><RefreshCw />Refresh status</Button>
      </div>

      <section className="rounded-2xl border border-border/60 bg-card p-6 portal-gloss">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${connected ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}><Globe className="h-6 w-6" /></span>
            <div><h2 className="text-xl font-bold">MetaEdge Creatives website</h2><p className="mt-1 text-sm text-muted-foreground">Server-side lead delivery keeps the private connection key off the public website.</p></div>
          </div>
          <span className={`inline-flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-xs font-semibold ${connected ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{connected ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}{crm.isLoading ? "Checking connection" : connected ? "CRM read-back connected" : "Connection needs attention"}</span>
        </div>
        {crm.data?.error && <p role="alert" className="mt-4 rounded-xl bg-destructive/5 p-3 text-sm text-destructive">{crm.data.error}</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-muted/50 p-4"><p className="text-2xl font-bold">{local.data?.length ?? 0}</p><p className="mt-1 text-xs text-muted-foreground">Recent website records checked</p></div>
          <div className="rounded-xl bg-muted/50 p-4"><p className="text-2xl font-bold">{delivered}</p><p className="mt-1 text-xs text-muted-foreground">Confirmed CRM deliveries</p></div>
          <div className="rounded-xl bg-muted/50 p-4"><p className="text-2xl font-bold">{(local.data?.length ?? 0) - delivered}</p><p className="mt-1 text-xs text-muted-foreground">Stored only on this website</p></div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {destinations.map((destination) => (
          <article key={destination.name} className="flex flex-col rounded-2xl border border-border/60 bg-card p-5 portal-gloss">
            <destination.icon className="h-6 w-6 text-primary" /><h2 className="mt-4 font-bold">{destination.name}</h2><p className="mb-5 mt-2 flex-1 text-xs leading-5 text-muted-foreground">{destination.detail}</p>
            <Button variant="outline" size="sm" asChild><a href={destination.href} target="_blank" rel="noreferrer">Open destination<ExternalLink /></a></Button>
          </article>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss">
          <h2 className="text-lg font-bold">Latest CRM lead read-back</h2>
          {crm.isLoading ? <p className="mt-5 text-sm text-muted-foreground">Checking CRM…</p> : !crm.data?.leads.length ? <p className="mt-5 text-sm text-muted-foreground">No CRM leads are available from this connection yet.</p> : (
            <ul className="mt-4 divide-y divide-border/50">{crm.data.leads.map((item) => <li key={item.submission_id} className="flex items-center justify-between gap-3 py-3 text-sm"><div className="min-w-0"><p className="truncate font-medium">{item.lead.name || item.lead.email || item.lead.phone}</p><p className="mt-1 text-xs text-muted-foreground">{item.kind.replaceAll("_", " ")} · {new Date(item.submitted_at).toLocaleString()}</p></div><span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold capitalize text-primary">{item.lead.status}</span></li>)}</ul>
          )}
        </section>
        <section className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss">
          <h2 className="text-lg font-bold">Recent CRM content deliveries</h2>
          {!events.data?.length ? <p className="mt-5 text-sm text-muted-foreground">No content updates have been received yet.</p> : (
            <ul className="mt-4 divide-y divide-border/50">{events.data.map((event) => <li key={event.event_id} className="flex items-center justify-between gap-3 py-3 text-sm"><div className="min-w-0"><p className="truncate font-medium capitalize">{event.action} {event.collection?.replaceAll("_", " ") ?? "content"}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(event.created_at).toLocaleString()}</p></div><span className={`text-xs font-semibold ${event.status < 300 ? "text-primary" : "text-destructive"}`}>{event.status < 300 ? "Applied" : "Rejected"}</span></li>)}</ul>
          )}
        </section>
      </div>
    </div>
  );
}
