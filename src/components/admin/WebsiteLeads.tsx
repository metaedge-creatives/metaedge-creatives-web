import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Contact, Download, ExternalLink, Mail, MessageCircle, Newspaper, RefreshCw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { CRM_URL } from "@/lib/integrations";
import { downloadCsv, filterWebsiteLeads, type DeliveryFilter, type LeadFilter } from "@/lib/admin-workspace";

type Submission = {
  id: string;
  kind: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  message: string | null;
  page: string | null;
  delivered_to_crm: boolean;
  created_at: string;
};

const input = "w-full rounded-xl border border-border/60 bg-background px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";
const kindLabels: Record<string, string> = { contact: "Enquiry", newsletter: "Newsletter", chat: "Chat" };

export default function WebsiteLeads() {
  const [kind, setKind] = useState<LeadFilter>("all");
  const [delivery, setDelivery] = useState<DeliveryFilter>("all");
  const [query, setQuery] = useState("");
  const leads = useQuery({
    queryKey: ["website-leads"],
    queryFn: async () => {
      const { data, error } = await supabase.from("website_submissions").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data as Submission[];
    },
  });
  const allLeads = useMemo(() => filterWebsiteLeads(leads.data ?? []), [leads.data]);
  const filtered = useMemo(() => filterWebsiteLeads(leads.data ?? [], { kind, delivery, query }), [leads.data, kind, delivery, query]);
  const delivered = allLeads.filter((row) => row.delivered_to_crm).length;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = allLeads.filter((row) => new Date(row.created_at).getTime() >= weekAgo).length;

  function exportLeads() {
    downloadCsv(
      `website-leads-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Submitted", "Type", "Name", "Email", "Phone", "Company", "Message", "Page", "CRM delivery"],
      filtered.map((row) => [row.created_at, kindLabels[row.kind] ?? row.kind, row.name, row.email, row.phone, row.company, row.message, row.page, row.delivered_to_crm ? "Delivered" : "Website only"]),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Website Leads</p>
          <h1 className="mt-2 text-3xl font-bold">Every enquiry in one workspace</h1>
          <p className="mt-2 text-sm text-muted-foreground">Contact forms, newsletter subscriptions and chat contacts, with their CRM delivery state.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => leads.refetch()}><RefreshCw />Refresh</Button>
          <Button variant="outline" onClick={exportLeads} disabled={!filtered.length}><Download />Export CSV</Button>
          <Button asChild><a href={`${CRM_URL}/leads`} target="_blank" rel="noreferrer">Open CRM<ExternalLink /></a></Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total website leads", value: allLeads.length, icon: Contact },
          { label: "Delivered to CRM", value: delivered, icon: Mail },
          { label: "Website only", value: allLeads.length - delivered, icon: MessageCircle },
          { label: "New this week", value: thisWeek, icon: Newspaper },
        ].map((stat) => (
          <article key={stat.label} className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss">
            <stat.icon className="h-5 w-5 text-primary" />
            <p className="mt-4 text-3xl font-bold">{stat.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
          </article>
        ))}
      </div>

      <section className="rounded-2xl border border-border/60 bg-card p-5 portal-gloss" data-testid="website-submissions">
        <div className="grid gap-3 lg:grid-cols-[minmax(240px,1fr)_180px_180px]">
          <label className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <input aria-label="Search website leads" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, company or message" className={`${input} pl-9`} />
          </label>
          <select aria-label="Filter lead type" value={kind} onChange={(event) => setKind(event.target.value as LeadFilter)} className={input}>
            <option value="all">All lead types</option><option value="contact">Enquiries</option><option value="newsletter">Newsletter</option><option value="chat">Chat contacts</option>
          </select>
          <select aria-label="Filter CRM delivery" value={delivery} onChange={(event) => setDelivery(event.target.value as DeliveryFilter)} className={input}>
            <option value="all">All delivery states</option><option value="delivered">Delivered to CRM</option><option value="website">Website only</option>
          </select>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>Showing {filtered.length} of {allLeads.length} leads</span>
          {(query || kind !== "all" || delivery !== "all") && <button type="button" className="font-semibold text-primary" onClick={() => { setQuery(""); setKind("all"); setDelivery("all"); }}>Clear filters</button>}
        </div>

        {leads.isLoading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading website leads…</p>
          : leads.error ? <p role="alert" className="mt-5 rounded-xl bg-destructive/5 p-4 text-sm text-destructive">Website leads could not be loaded.</p>
          : !filtered.length ? <p className="py-12 text-center text-sm text-muted-foreground">No leads match these filters.</p>
          : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead><tr className="border-b border-border/60 text-xs text-muted-foreground"><th className="pb-3 font-medium">Lead</th><th className="pb-3 font-medium">Type</th><th className="pb-3 font-medium">Message</th><th className="pb-3 font-medium">Submitted</th><th className="pb-3 font-medium">CRM</th></tr></thead>
                <tbody className="divide-y divide-border/50">
                  {filtered.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="py-4 pr-4"><p className="font-semibold">{row.name || row.email || row.phone || "Website visitor"}</p><p className="mt-1 text-xs text-muted-foreground">{row.email || "No email"}{row.phone ? ` · ${row.phone}` : ""}</p>{row.company && <p className="mt-1 text-xs text-muted-foreground">{row.company}</p>}</td>
                      <td className="py-4 pr-4"><span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">{kindLabels[row.kind] ?? row.kind.replaceAll("_", " ")}</span></td>
                      <td className="max-w-[340px] py-4 pr-4"><p className="line-clamp-2 whitespace-pre-line text-xs leading-5 text-muted-foreground">{row.message || "—"}</p>{row.page && <p className="mt-1 truncate text-[11px] text-muted-foreground">{row.page}</p>}</td>
                      <td className="whitespace-nowrap py-4 pr-4 text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString()}</td>
                      <td className="py-4"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${row.delivered_to_crm ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{row.delivered_to_crm ? "Delivered" : "Website only"}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>
    </div>
  );
}
