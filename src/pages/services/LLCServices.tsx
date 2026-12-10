import { Building2, FileCheck2, ShieldCheck, Landmark, Globe2, Clock } from "lucide-react";
import serviceTechBg from "@/assets/bg-custom-crm.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function LLCServicesPage() {
  usePageMeta("services/llc-services");
  return (
    <InnovativeServicePage
      badge="US Business Formation"
      badgeIcon={Building2}
      titlePrefix="Hassle-Free"
      titleHighlight="LLC Services"
      subtitle="Launch and operate your US LLC from anywhere in the world. We handle state filing, EIN registration, registered agent setup, banking guidance, and ongoing compliance."
      ctaLabel="Form Your LLC Today"
      ctaTestId="button-start-llc"
      bgImage={serviceTechBg}
      metrics={[
        { value: "50", label: "US States", description: "Wyoming, Delaware & more" },
        { value: "100%", label: "Remote Setup", description: "Global founders welcome" },
        { value: "Fast", label: "Filing Speed", description: "Streamlined paperwork" },
        { value: "End-to-End", label: "Compliance", description: "EIN, BOI & renewals" },
      ]}
      sectionHeading="Everything You Need to Launch & Stay Compliant"
      sectionSubheading="Zero guesswork — we manage the filings, paperwork, and compliance milestones for you."
      features={[
        { icon: Building2, title: "US LLC Formation", description: "Fast, accurate company registration in Wyoming, Delaware, Florida, Texas, or any US state.", outcome: "Official Articles of Organization filed cleanly the first time." },
        { icon: FileCheck2, title: "EIN & Tax ID Registration", description: "IRS Employer Identification Number (EIN) filing so you can open bank accounts and accept payments.", outcome: "Ready for Stripe, PayPal, Mercury, and US clients." },
        { icon: ShieldCheck, title: "Registered Agent & Compliance", description: "Reliable registered agent service, annual report reminders, and BOI filing support.", outcome: "Stay in good standing year-round with zero missed deadlines." },
        { icon: Landmark, title: "US Business Banking Guidance", description: "Step-by-step guidance to set up US business bank accounts and payment processors.", outcome: "Receive global USD payments smoothly." },
        { icon: Globe2, title: "Non-Resident Founder Support", description: "Built for international entrepreneurs launching a US entity from anywhere in the world.", outcome: "No US residency or SSN required to get started." },
        { icon: Clock, title: "Operating Agreement & Docs", description: "Custom Operating Agreement, Articles of Organization, and organized digital company records.", outcome: "Complete corporate kit ready for banks and partners." },
      ]}
      includedTitle="Configure Your LLC Formation Scope"
      includedServices={[
        "State name availability check & LLC filing",
        "Articles of Organization & state certificates",
        "IRS EIN (Employer Identification Number) application",
        "Custom LLC Operating Agreement",
        "Registered Agent service setup",
        "US business address & mail forwarding guidance",
        "US business banking & Stripe/PayPal readiness",
        "Annual report & ongoing compliance support",
      ]}
      platforms={["Wyoming", "Delaware", "Florida", "Texas", "IRS EIN", "Mercury", "Stripe"]}
      relatedServices={[
        { title: "Web Development", href: "/services/web-development", tag: "Launch Your Site" },
        { title: "Graphic Design", href: "/services/graphic-design", tag: "Brand Identity" },
        { title: "Custom CRM", href: "/services/custom-crm", tag: "Operations" },
      ]}
    />
  );
}
