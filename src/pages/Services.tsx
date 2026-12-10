import { useState, useRef } from "react";
import GlossyHero from "@/components/GlossyHero";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code,
  Search,
  Megaphone,
  Zap,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Database,
  Palette,
  Video,
  Smartphone,
  Building2,
  Figma,
  Share2,
  Sliders,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";
import CTA from "@/components/CTA";
import serviceTechBg from "@/assets/bg-custom-crm.webp";
import { usePageMeta } from "@/hooks/use-page-meta";

type Category = "All" | "Development" | "Design & Media" | "Growth & Marketing" | "Business & Ops";

const categories: Category[] = [
  "All",
  "Development",
  "Design & Media",
  "Growth & Marketing",
  "Business & Ops",
];

const allServices = [
  {
    id: "web-development",
    icon: Code,
    category: "Development" as Category,
    badge: "Enterprise Ready",
    title: "Web Development",
    description: "High-performance websites, SaaS platforms, and e-commerce stores built for speed, security, and conversion.",
    highlights: ["Custom Web Apps & SaaS", "Shopify, WooCommerce & Magento", "Headless CMS & APIs", "Core Web Vitals Optimization"],
    link: "/services/web-development",
  },
  {
    id: "mobile-app-development",
    icon: Smartphone,
    category: "Development" as Category,
    badge: "iOS & Android",
    title: "Mobile App Development",
    description: "Native and cross-platform iOS & Android apps built with React Native, Flutter, Swift, and Kotlin.",
    highlights: ["React Native & Flutter", "Offline-First Cloud Sync", "Push & Engagement Loops", "App Store & Play Store Launch"],
    link: "/services/mobile-app-development",
  },
  {
    id: "custom-crm",
    icon: Database,
    category: "Business & Ops" as Category,
    badge: "Tailored Systems",
    title: "Custom CRM",
    description: "Bespoke CRM platforms and Salesforce/HubSpot/Zoho customizations built around your exact sales pipeline.",
    highlights: ["Custom Pipeline Architecture", "Role-Based Client Portals", "Two-Way API Integrations", "Executive BI Dashboards"],
    link: "/services/custom-crm",
  },
  {
    id: "ai-automation",
    icon: Zap,
    category: "Business & Ops" as Category,
    badge: "AI Powered",
    title: "AI & Automation",
    description: "24/7 AI chatbots, voice agents, and n8n/Make/Zapier workflows that eliminate repetitive busywork.",
    highlights: ["Custom AI Support & Sales Agents", "n8n, Make & Zapier Workflows", "Omnichannel Lead Routing", "Automated Reporting & Alerts"],
    link: "/services/ai-automation",
  },
  {
    id: "ui-ux-design",
    icon: Figma,
    category: "Design & Media" as Category,
    badge: "Product Design",
    title: "UI/UX Design",
    description: "Conversion-focused web, SaaS, and mobile interfaces from wireframes and interactive Figma prototypes to design systems.",
    highlights: ["User Research & Flows", "Interactive Figma Prototypes", "Scalable Design Systems", "UX Audits & CRO Redesigns"],
    link: "/services/ui-ux-design",
  },
  {
    id: "graphic-design",
    icon: Palette,
    category: "Design & Media" as Category,
    badge: "Brand Identity",
    title: "Graphic Design",
    description: "Unforgettable logos, brand guidelines, ad creatives, pitch decks, and packaging that make your brand unmistakable.",
    highlights: ["Logo & Brand Identity Kits", "High-Converting Ad Creatives", "Investor Pitch Decks", "Packaging & Print Collateral"],
    link: "/services/graphic-design",
  },
  {
    id: "video-editing",
    icon: Video,
    category: "Design & Media" as Category,
    badge: "Post-Production",
    title: "Video Editing",
    description: "High-retention Reels, TikToks, YouTube documentaries, motion graphics, and direct-response video ads.",
    highlights: ["Short-Form Reels & TikToks", "YouTube Long-Form Edits", "Motion Graphics & Explainers", "Color Grading & Sound Design"],
    link: "/services/video-editing",
  },
  {
    id: "digital-marketing",
    icon: Megaphone,
    category: "Growth & Marketing" as Category,
    badge: "Performance",
    title: "Digital Marketing",
    description: "Full-funnel Google, Meta, TikTok, and LinkedIn campaigns built for predictable ROAS and lower CPA.",
    highlights: ["Google Search & Shopping Ads", "Meta & TikTok Paid Social", "Conversion Funnels & CRO", "GA4 & Server-Side Attribution"],
    link: "/services/digital-marketing",
  },
  {
    id: "seo-and-geo",
    icon: Search,
    category: "Growth & Marketing" as Category,
    badge: "Search & AI",
    title: "SEO & GEO",
    description: "Rank #1 on Google and earn citations in ChatGPT, Perplexity, and Google AI Overviews.",
    highlights: ["Generative Engine Optimization", "Technical SEO & Schema", "High-Intent Content Clusters", "Local SEO & Authority Links"],
    link: "/services/seo-and-geo",
  },
  {
    id: "social-media",
    icon: Share2,
    category: "Growth & Marketing" as Category,
    badge: "Community Growth",
    title: "Social Media",
    description: "Full-service content strategy, monthly calendars, short-form production, and daily community management.",
    highlights: ["Content Strategy & Pillars", "Reels, Carousels & Stories", "Community & DM Management", "Monthly Growth Analytics"],
    link: "/services/social-media",
  },
  {
    id: "llc-services",
    icon: Building2,
    category: "Business & Ops" as Category,
    badge: "US Formation",
    title: "LLC Services",
    description: "Launch and operate your US LLC remotely from anywhere in the world — filing, EIN, registered agent, and compliance.",
    highlights: ["50-State US LLC Filing", "IRS EIN Registration", "Registered Agent & Compliance", "US Banking & Stripe Readiness"],
    link: "/services/llc-services",
  },
];

export default function ServicesPage() {
  usePageMeta("services");
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");
  const [spotlightId, setSpotlightId] = useState<string>(allServices[0].id);

  const filtered =
    selectedCategory === "All"
      ? allServices
      : allServices.filter((s) => s.category === selectedCategory);

  const activeService =
    allServices.find((s) => s.id === spotlightId) ?? allServices[0];

  return (
    <div className="relative pt-20 overflow-x-clip">
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `url(${serviceTechBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.2,
        }}
      />

      <div className="relative z-[1]">
        <div className="pt-4 sm:pt-8">
          <GlossyHero
            eyebrow="11 Specialized Digital & Business Services"
            icon={<Sparkles className="h-4 w-4 text-primary" />}
            title="Innovative Services Built for"
            accent="Modern Growth"
            subtitle="Explore our full suite of development, design, marketing, AI automation, and US LLC services. Click any service to preview its capabilities or open its interactive scope configurator."
          />
        </div>
        {/* Interactive Spotlight */}
        <section className="relative pt-12 pb-16 lg:pb-24 overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(640px circle at 25% 20%, hsl(var(--primary) / 0.14), transparent 60%)",
            }}
          />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Interactive Spotlight Preview Bar */}
            <div className="p-6 sm:p-8 rounded-3xl glossy-surface mb-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeService.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-md shadow-primary/25">
                          <activeService.icon className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                            {activeService.badge} · {activeService.category}
                          </div>
                          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
                            {activeService.title}
                          </h2>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-6">
                        {activeService.description}
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <Link href={activeService.link}>
                          <Button size="lg" className="glossy-cta rounded-full text-primary-foreground">
                            Explore {activeService.title}
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </Link>
                        <Link href="/contact">
                          <Button size="lg" variant="outline" className="rounded-full bg-white/80">
                            <Sliders className="w-4 h-4 mr-2 text-primary" />
                            Request Custom Proposal
                          </Button>
                        </Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="lg:col-span-5">
                  <div className="p-5 rounded-2xl bg-primary/[0.04] border border-primary/15 space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Key Deliverables
                    </div>
                    {activeService.highlights.map((h) => (
                      <div key={h} className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2.5 mb-8">
              {categories.map((cat) => {
                const active = cat === selectedCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                      active
                        ? "glossy-cta text-primary-foreground"
                        : "bg-white/80 text-foreground border border-primary/15 hover:border-primary/40"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Interactive Glossy Service Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((service) => {
                const isFocused = service.id === activeService.id;
                return (
                  <div
                    key={service.id}
                    onMouseEnter={() => setSpotlightId(service.id)}
                    className={`group p-6 rounded-3xl glossy-surface shine border transition-all hover:-translate-y-1 flex flex-col justify-between ${
                      isFocused
                        ? "border-primary/45 shadow-[0_18px_45px_-18px_rgba(196,30,58,0.28)]"
                        : "border-primary/10 hover:border-primary/30 shadow-sm"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          <service.icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/[0.07] text-primary">
                          {service.badge}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-foreground mb-2">{service.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                        {service.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-primary/10 flex items-center justify-between">
                      <Link href={service.link} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                        Open Service Studio
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSpotlightId(service.id)}
                        className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <CTA />
      </div>
    </div>
  );
}
