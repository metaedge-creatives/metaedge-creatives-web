import { useEffect, useState } from "react";
import { Briefcase, Contact, FileText, Globe, UserRound, type LucideIcon } from "lucide-react";
import WebsiteLeads from "@/components/admin/WebsiteLeads";
import WebsiteConnection from "@/components/admin/WebsiteConnection";
import ResumeLibrary from "@/components/admin/ResumeLibrary";
import { ApplicationManager } from "@/components/admin/ApplicationManager";
import { resolveWebsiteWorkspaceTab, type WebsiteWorkspaceTab } from "@/lib/admin-workspace";

const tabs: { id: WebsiteWorkspaceTab; label: string; icon: LucideIcon }[] = [
  { id: "leads", label: "Website Leads", icon: Contact },
  { id: "job-applicants", label: "Job Applicants", icon: Briefcase },
  { id: "applicants", label: "Applicants", icon: UserRound },
  { id: "resumes", label: "Resumes", icon: FileText },
  { id: "connection", label: "Website Connection", icon: Globe },
];

export default function WebsiteWorkspace() {
  const [activeTab, setActiveTab] = useState<WebsiteWorkspaceTab>("leads");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setActiveTab(resolveWebsiteWorkspaceTab(params.get("section"), params.get("tab")));
  }, []);

  function selectTab(tab: WebsiteWorkspaceTab) {
    setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("section", "workspace");
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }

  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border/60 bg-card p-3 portal-gloss">
        <div className="flex items-center justify-between gap-3 px-2 pb-3 pt-1">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">One combined workspace</p>
            <p className="mt-1 text-sm text-muted-foreground">Leads, applicants, private resumes and connection tools—all in one place.</p>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div role="tablist" aria-label="Website workspace sections" className="flex min-w-max gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`workspace-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls={`workspace-panel-${tab.id}`}
                onClick={() => selectTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${activeTab === tab.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div
        id={`workspace-panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`workspace-tab-${active.id}`}
      >
        {activeTab === "leads" && <WebsiteLeads />}
        {activeTab === "job-applicants" && <ApplicationManager scope="job" />}
        {activeTab === "applicants" && <ApplicationManager scope="general" />}
        {activeTab === "resumes" && <ResumeLibrary />}
        {activeTab === "connection" && <WebsiteConnection />}
      </div>
    </div>
  );
}
