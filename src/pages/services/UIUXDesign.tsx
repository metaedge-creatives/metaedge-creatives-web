import { Figma, Layout, Layers, Smartphone, Sparkles, MousePointerClick, Eye } from "lucide-react";
import serviceTechBg from "@/assets/bg-graphic-design.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function UIUXDesignPage() {
  usePageMeta("services/ui-ux-design");
  return (
    <InnovativeServicePage
      badge="Product Design Studio"
      badgeIcon={Figma}
      titlePrefix="Conversion-Focused"
      titleHighlight="UI/UX Design"
      subtitle="Thoughtful, intuitive interfaces that users love. From user research and interactive Figma prototypes to scalable design systems, we craft products that look sharp and feel effortless."
      ctaLabel="Start Your UI/UX Project"
      ctaTestId="button-start-uiux"
      bgImage={serviceTechBg}
      metrics={[
        { value: "200+", label: "Interfaces Shipped", description: "Web, SaaS & mobile" },
        { value: "3x", label: "Higher Engagement", description: "Avg. UX conversion lift" },
        { value: "100%", label: "Dev-Ready", description: "Clean Figma handoff" },
        { value: "Weekly", label: "Design Sprints", description: "Interactive previews" },
      ]}
      sectionHeading="Design That Drives Engagement & Conversion"
      sectionSubheading="Every screen is crafted with usability, visual hierarchy, and developer handoff in mind."
      features={[
        { icon: Eye, title: "User Research & Flows", description: "Wireframes, user journeys, and information architecture grounded in how real customers use your product.", outcome: "Eliminate guesswork before writing a single line of code." },
        { icon: Layout, title: "Web & SaaS Interfaces", description: "Clean, high-converting dashboards, landing pages, and web apps designed for clarity and speed.", outcome: "Faster onboarding and higher product adoption." },
        { icon: Smartphone, title: "Mobile App UI/UX", description: "Intuitive iOS and Android interfaces following native platform guidelines and modern ergonomics.", outcome: "Thumb-friendly flows that feel natural on every screen." },
        { icon: MousePointerClick, title: "Interactive Figma Prototypes", description: "Clickable high-fidelity prototypes so you can test and validate every flow before development begins.", outcome: "Save weeks of engineering rework with early validation." },
        { icon: Layers, title: "Scalable Design Systems", description: "Reusable component libraries, typography scales, and tokens for seamless developer handoff.", outcome: "Ship new features 2x faster with total visual consistency." },
        { icon: Sparkles, title: "UX Audits & CRO Redesigns", description: "Identify friction points in your existing product and redesign key flows to lift conversion.", outcome: "Turn leaking funnels into smooth conversion paths." },
      ]}
      includedTitle="Configure Your UI/UX Design Scope"
      includedServices={[
        "User Research, Personas & User Journey Mapping",
        "Low-Fidelity Wireframes & Information Architecture",
        "High-Fidelity UI Design for Web & Mobile",
        "Interactive Clickable Figma Prototypes",
        "Scalable Design Systems & Style Guides",
        "Conversion Rate Optimization (CRO) Redesigns",
        "Usability Testing & Iterative Refinement",
        "Developer-Ready Specs & Asset Handoff",
      ]}
      platforms={["Figma", "Adobe XD", "Framer", "Webflow", "React", "Tailwind CSS"]}
      relatedServices={[
        { title: "Web Development", href: "/services/web-development", tag: "Build It" },
        { title: "Mobile App Development", href: "/services/mobile-app-development", tag: "iOS & Android" },
        { title: "Graphic Design", href: "/services/graphic-design", tag: "Brand Identity" },
      ]}
    />
  );
}
