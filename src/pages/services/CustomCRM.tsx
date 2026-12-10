import { Database, Users, BarChart3, Settings, Shield, Workflow } from "lucide-react";
import serviceTechBg from "@/assets/bg-custom-crm.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function CustomCRMPage() {
  usePageMeta("services/custom-crm");
  return (
    <InnovativeServicePage
      badge="Custom CRM Development"
      badgeIcon={Database}
      titlePrefix="Tailored"
      titleHighlight="Custom CRM"
      subtitle="Stop forcing your team into rigid software. We engineer bespoke CRM systems and deep platform customizations that streamline pipelines, operations, and reporting."
      ctaLabel="Build Your Custom CRM"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "40%", label: "Faster Follow-Up", description: "Automated lead routing" },
        { value: "360°", label: "Client Visibility", description: "Unified deals & history" },
        { value: "0", label: "Per-Seat Bloat", description: "Own your custom stack" },
        { value: "100%", label: "Data Ownership", description: "Secure & audit-ready" },
      ]}
      sectionHeading="CRM Capabilities That Scale With You"
      sectionSubheading="Everything your sales, operations, and client teams need in one cohesive platform."
      features={[
        { icon: Database, title: "Bespoke CRM Architecture", description: "Custom-built CRM platforms tailored to your exact sales pipeline, operations, and client lifecycle.", outcome: "Higher team adoption because the tool fits your exact workflow." },
        { icon: Users, title: "Role-Based Portals & Teams", description: "Granular permissions for sales reps, managers, and client-facing portals in one unified system.", outcome: "Keep sensitive data protected while empowering every role." },
        { icon: BarChart3, title: "Real-Time Forecasting & BI", description: "Executive dashboards tracking deal velocity, conversion rates, and revenue forecasts.", outcome: "Instant visibility into pipeline health and team performance." },
        { icon: Workflow, title: "Automated Pipelines & Alerts", description: "Trigger emails, tasks, and Slack/WhatsApp alerts automatically as leads move through stages.", outcome: "Zero leads slipping through the cracks." },
        { icon: Settings, title: "Two-Way API Integrations", description: "Connect accounting, invoicing, email, calendar, and ERP tools with real-time data sync.", outcome: "Eliminate manual copy-pasting across disconnected apps." },
        { icon: Shield, title: "Zero-Downtime Migration", description: "Clean migration from spreadsheets or legacy CRMs with encrypted, audit-ready storage.", outcome: "Switch smoothly without losing a single historical record." },
      ]}
      includedTitle="Configure Your Custom CRM Scope"
      includedServices={[
        "Custom CRM Design & Development",
        "Salesforce, HubSpot & Zoho Customization",
        "Legacy CRM & Spreadsheet Migration",
        "Client & Partner Self-Service Portals",
        "Automated Invoicing & Contract Workflows",
        "Two-Way Email, Calendar & Telephony Sync",
        "Custom Executive Reporting & BI Dashboards",
        "Team Onboarding & Ongoing Support",
      ]}
      platforms={["Salesforce", "HubSpot", "Zoho", "Pipedrive", "PostgreSQL", "Node.js", "React"]}
      relatedServices={[
        { title: "AI & Automation", href: "/services/ai-automation", tag: "Workflows" },
        { title: "Web Development", href: "/services/web-development", tag: "Web Development" },
        { title: "LLC Services", href: "/services/llc-services", tag: "Business Setup" },
      ]}
    />
  );
}
