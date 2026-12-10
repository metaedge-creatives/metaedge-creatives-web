import { Bot, Workflow, Zap, MessageSquare, Mail, BarChart3 } from "lucide-react";
import serviceTechBg from "@/assets/bg-ai-automations.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function CRMAutomationPage() {
  usePageMeta("services/ai-automation");
  return (
    <InnovativeServicePage
      badge="AI & Automation"
      badgeIcon={Bot}
      titlePrefix="Intelligent"
      titleHighlight="AI & Automation"
      subtitle="Reclaim 20+ hours every week with custom AI agents, automated lead nurturing, and seamless n8n/Make/Zapier integrations that run your operations on autopilot."
      ctaLabel="Automate Your Business"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "<60s", label: "Lead Response", description: "24/7 instant AI reply" },
        { value: "70%", label: "Less Admin Work", description: "Automated data sync" },
        { value: "24/7", label: "Always-On Agents", description: "Chat & voice workflows" },
        { value: "3x", label: "Pipeline Velocity", description: "Smart follow-up loops" },
      ]}
      sectionHeading="AI & Automation Solutions"
      sectionSubheading="Eliminate repetitive busywork and scale your output without adding headcount."
      features={[
        { icon: Bot, title: "AI Chatbots & Voice Agents", description: "24/7 AI assistants that qualify leads, answer questions, and book calls directly into your calendar.", outcome: "Capture and qualify leads while your team sleeps." },
        { icon: Workflow, title: "End-to-End Workflow Automation", description: "Connect your CRM, email, forms, and billing with n8n, Make, and Zapier.", outcome: "Zero manual handoffs between sales and delivery." },
        { icon: Mail, title: "Smart Lead Nurturing", description: "Behavior-triggered email, SMS, and WhatsApp sequences that convert cold leads into booked calls.", outcome: "Higher show-up rates and warmer sales conversations." },
        { icon: MessageSquare, title: "Omnichannel Inbox Sync", description: "Unify website chat, Instagram DMs, WhatsApp, and email into one automated pipeline.", outcome: "Every customer message tracked in one place." },
        { icon: BarChart3, title: "AI Reporting & Alerts", description: "Automated weekly summaries, lead scoring, and anomaly alerts delivered straight to Slack or email.", outcome: "Make faster decisions without building manual spreadsheets." },
        { icon: Zap, title: "Custom API & Webhook Bridges", description: "Connect proprietary or niche tools that don't have off-the-shelf integrations.", outcome: "Your entire tech stack working as one cohesive system." },
      ]}
      includedTitle="Configure Your Automation Scope"
      includedServices={[
        "Custom AI Agents & Support Chatbots",
        "n8n, Make & Zapier Workflow Development",
        "CRM Pipeline & Lead Routing Automation",
        "Automated Onboarding & Client Portals",
        "AI Document Processing & Data Extraction",
        "Email, SMS & WhatsApp Drip Campaigns",
        "Automated Invoicing & Payment Follow-Ups",
        "Ongoing Monitoring & Optimization",
      ]}
      platforms={["OpenAI", "n8n", "Zapier", "Make", "HubSpot", "Slack"]}
      relatedServices={[
        { title: "Custom CRM", href: "/services/custom-crm", tag: "CRM Development" },
        { title: "Digital Marketing", href: "/services/digital-marketing", tag: "Growth" },
        { title: "Web Development", href: "/services/web-development", tag: "Web Development" },
      ]}
    />
  );
}
