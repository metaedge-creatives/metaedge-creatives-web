import { Code, Globe, ShoppingCart, Database, Shield, Zap } from "lucide-react";
import serviceTechBg from "@/assets/bg-web-development.webp";
import { usePageMeta } from "@/hooks/use-page-meta";
import InnovativeServicePage from "@/components/InnovativeServicePage";

export default function WebDevelopmentPage() {
  usePageMeta("services/web-development");
  return (
    <InnovativeServicePage
      badge="Web Development"
      badgeIcon={Code}
      titlePrefix="High-Performance"
      titleHighlight="Web Development"
      subtitle="From sleek corporate websites to complex SaaS platforms and e-commerce stores, we engineer fast, secure, and conversion-driven web experiences built to scale."
      ctaLabel="Start Your Web Project"
      ctaTestId="button-start-project"
      bgImage={serviceTechBg}
      metrics={[
        { value: "99.9%", label: "Uptime SLA", description: "Cloud-native reliability" },
        { value: "<1.2s", label: "Load Speed", description: "Core Web Vitals tuned" },
        { value: "150+", label: "Sites Shipped", description: "Web apps & stores" },
        { value: "100%", label: "Custom Code", description: "Zero bloated templates" },
      ]}
      sectionHeading="End-to-End Web Capabilities"
      sectionSubheading="Explore how we combine modern engineering with conversion-focused architecture."
      features={[
        { icon: Globe, title: "Custom Websites & Web Apps", description: "Tailor-made websites and full-stack web applications engineered for speed, usability, and conversion.", outcome: "Higher visitor-to-lead conversion and effortless brand authority." },
        { icon: ShoppingCart, title: "E-Commerce Platforms", description: "High-converting online stores on Shopify, WooCommerce, and Magento with frictionless checkout flows.", outcome: "Increased average order value and faster mobile checkout." },
        { icon: Database, title: "Scalable Backend & APIs", description: "Robust server architecture, REST/GraphQL APIs, and database design built to scale with demand.", outcome: "Zero bottlenecks as traffic and product complexity grow." },
        { icon: Shield, title: "Security & Core Web Vitals", description: "Enterprise-grade security hardening, SSL, caching, and performance tuning out of the box.", outcome: "Stronger SEO rankings and rock-solid customer trust." },
        { icon: Zap, title: "Headless & Custom CMS", description: "WordPress, Strapi, or bespoke content studios so your team can publish updates in seconds.", outcome: "Full editorial freedom without waiting on developers." },
      ]}
      includedTitle="Configure Your Web Development Scope"
      includedServices={[
        "Custom Web Application Development",
        "Corporate & Marketing Websites",
        "Shopify, WooCommerce & Magento E-Commerce",
        "SaaS Platform Development",
        "WordPress & Custom CMS Development",
        "API Development & Third-Party Integrations",
        "Website Redesign & Speed Optimization",
        "Ongoing Maintenance & Cloud Hosting",
      ]}
      platforms={["React", "Next.js", "Node.js", "TypeScript", "Tailwind CSS", "Laravel", "PHP", "WordPress", "Shopify", "Magento", "AWS"]}
      relatedServices={[
        { title: "UI/UX Design", href: "/services/ui-ux-design", tag: "Product Design" },
        { title: "SEO & GEO", href: "/services/seo-and-geo", tag: "Organic Growth" },
        { title: "Mobile App Development", href: "/services/mobile-app-development", tag: "iOS & Android" },
      ]}
    />
  );
}
