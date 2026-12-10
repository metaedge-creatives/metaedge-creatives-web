import { Link } from "@/lib/wouter-compat";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { nameToSlugMap } from "@/data/platforms";
import {
  Code,
  Search,
  Megaphone,
  Sparkles,
  Zap,
  Database,
  Smartphone,
  Layers,
  Palette,
  Video,
  Settings,
  BarChart3,
  Building2,
  Figma,
} from "lucide-react";

const deliverySteps: Record<string, string[]> = {
  "Web Development": ["Plan & scope", "Design & prototype", "Develop & test", "Launch & host"],
  "Custom CRM": ["Map workflows", "Design the CRM", "Build & integrate", "Migrate & train"],
  "Mobile App Development": ["Define the app", "Design screens", "Build & test", "Store launch"],
  "AI Automations": ["Audit processes", "Design workflows", "Build automations", "Monitor & refine"],
  "SEO and GEO": ["Site audit", "Keyword strategy", "Optimize content", "Track & grow rankings"],
  "Digital Marketing": ["Research audience", "Plan campaigns", "Launch ads", "Measure & scale"],
  "Graphic Design": ["Creative brief", "Concepts", "Refine designs", "Final files"],
  "Video Editing": ["Review footage", "Rough cut", "Edit & color", "Deliver final cut"],
  "UI/UX Design": ["User research", "Wireframes", "Visual design", "Test & hand off"],
  "LLC Services": ["Consultation", "Prepare documents", "File & register", "Ongoing compliance"],
};

const mainServices = [
  {
    id: "01",
    icon: Code,
    title: "Web Development",
    href: "/services/web-development",
    description: "Custom web solutions from simple websites to complex applications. We build fast, secure, and scalable digital experiences using modern technologies.",
    points: [
      "Custom website & web application development",
      "E-commerce platforms (Shopify, WooCommerce, Magento)",
      "Content management systems (WordPress, custom CMS)",
      "Cloud hosting & deployment on AWS"
    ],
    subcategories: [
      {
        label: "Tech Stack",
        techs: ["Node.js", "Laravel", "PHP", "WordPress", "Shopify", "Magento", "Wix", "HTML5", "AWS"]
      }
    ],
    badge: "Enterprise Ready",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "02",
    icon: Database,
    title: "Custom CRM",
    href: "/services/custom-crm",
    description: "Build tailored CRM solutions that fit your business perfectly. We develop custom CRM systems with advanced features, integrations, and automation to streamline your operations.",
    points: [
      "Custom CRM design & development",
      "CRM migration & data transfer",
      "Third-party API integrations",
      "Custom reporting & dashboards"
    ],
    subcategories: [
      {
        label: "Platforms",
        techs: ["Salesforce", "HubSpot", "Zoho", "Microsoft Dynamics", "Pipedrive"]
      }
    ],
    badge: "Custom Solutions",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "03",
    icon: Smartphone,
    title: "Mobile App Development",
    href: "/services/mobile-app-development",
    description: "Native and cross-platform mobile applications that deliver exceptional user experiences. From concept to deployment on iOS and Android.",
    points: [
      "iOS & Android app development",
      "Cross-platform development (Flutter, React Native)",
      "UI/UX design & prototyping",
      "App store submission & optimization"
    ],
    subcategories: [
      {
        label: "Tech Stack",
        techs: ["Flutter", "React Native", "Swift", "Kotlin", "Android Studio", "Figma"]
      }
    ],
    badge: "Cross-Platform",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "04",
    icon: Zap,
    title: "AI Automations",
    href: "/services/ai-automation",
    description: "Streamline your business operations with intelligent CRM automation. We integrate and optimize tools to automate workflows, manage leads, and boost productivity.",
    points: [
      "CRM setup & configuration",
      "Workflow automation & integration",
      "Lead nurturing & sales pipeline automation",
      "Multi-platform integrations (1000+ apps)"
    ],
    subcategories: [
      {
        label: "Platforms",
        techs: ["GoHighLevel", "Zapier", "n8n", "Salesforce", "HubSpot"]
      }
    ],
    badge: "Efficiency First",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "05",
    icon: Search,
    title: "SEO and GEO",
    href: "/services/seo-and-geo",
    description: "Data-driven SEO strategies that improve your rankings and drive organic traffic. We optimize every aspect of your online presence to help you get found by customers.",
    points: [
      "Technical SEO optimization",
      "On-page SEO (content, meta tags, internal linking)",
      "Off-page SEO (link building, citations)",
      "Keyword research & competitor analysis"
    ],
    subcategories: [
      {
        label: "Tools & Expertise",
        techs: ["Ahrefs", "SEMrush", "Technical SEO", "On-Page SEO", "Off-Page SEO"]
      }
    ],
    badge: "Scale Rapidly",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "06",
    icon: Megaphone,
    title: "Digital Marketing",
    href: "/services/digital-marketing",
    description: "High-performing advertising campaigns that deliver measurable ROI. We create and manage targeted ad campaigns across Google, Facebook, and Instagram to grow your business.",
    points: [
      "Google Ads management (Search, Display, Shopping)",
      "Facebook & Instagram advertising campaigns",
      "Ad strategy, targeting & optimization",
      "Conversion tracking & performance reporting"
    ],
    subcategories: [
      {
        label: "Advertising Platforms",
        techs: ["Google Ads", "Facebook Ads", "Instagram Ads", "YouTube Ads"]
      }
    ],
    badge: "High ROI",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "07",
    icon: Palette,
    title: "Graphic Design",
    href: "/services/graphic-design",
    description: "Stunning visual designs that make your brand stand out. From logos to marketing materials, we create designs that captivate and communicate.",
    points: [
      "Logo design & brand identity",
      "Marketing collateral (brochures, flyers)",
      "Social media graphics & templates",
      "Presentation design"
    ],
    subcategories: [
      {
        label: "Tools",
        techs: ["Photoshop", "Illustrator", "InDesign", "Figma", "Canva"]
      }
    ],
    badge: "Visual Excellence",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "08",
    icon: Video,
    title: "Video Editing",
    href: "/services/video-editing",
    description: "Professional video editing that tells your story. From corporate videos to social media content, we create engaging videos that captivate your audience.",
    points: [
      "Corporate & promotional videos",
      "Social media video content",
      "Motion graphics & animations",
      "Color grading & audio enhancement"
    ],
    subcategories: [
      {
        label: "Tools",
        techs: ["Premiere Pro", "After Effects", "DaVinci Resolve", "Filmora", "CapCut"]
      }
    ],
    badge: "Creative Excellence",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "09",
    icon: Figma,
    title: "UI/UX Design",
    href: "/services/ui-ux-design",
    description: "User-centered interfaces, wireframes, and interactive prototypes that make web and mobile products effortless to use and built to convert.",
    points: [
      "User research, wireframes & user flows",
      "Web, SaaS & mobile app interface design",
      "Interactive clickable Figma prototypes",
      "Scalable design systems & dev handoff"
    ],
    subcategories: [
      {
        label: "Tools",
        techs: ["Figma", "Adobe XD", "Framer", "Miro"]
      }
    ],
    badge: "Product Design",
    color: "from-primary/10 to-primary/5",
  },
  {
    id: "10",
    icon: Building2,
    title: "LLC Services",
    href: "/services/llc-services",
    description: "Fast, end-to-end US LLC formation, EIN registration, registered agent setup, and compliance filings for US and international founders.",
    points: [
      "US LLC formation in all 50 states",
      "IRS EIN & Federal Tax ID registration",
      "Registered agent & US business address",
      "Operating Agreement & banking readiness"
    ],
    subcategories: [
      {
        label: "Coverage",
        techs: ["Wyoming", "Delaware", "Florida", "Texas", "IRS EIN", "BOI Filing"]
      }
    ],
    badge: "Business Formation",
    color: "from-primary/10 to-primary/5",
  }
];

export default function Services() {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-80px" });
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = mainServices[activeIndex] ?? mainServices[0];
  const ActiveIcon = activeService.icon;

  return (
    <section id="services" ref={containerRef} className="relative py-24 overflow-hidden">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 rounded-full glossy-pill text-primary text-sm font-semibold mb-4">
              Our Services
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              Creative Growth Solutions for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                Modern Businesses
              </span>
            </h2>
          </div>
          <Link href="/services">
            <button
              className="glossy-surface inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-colors duration-200 cursor-pointer"
              data-testid="button-view-all-services-link"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left interactive service rail */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {mainServices.map((service, idx) => {
              const isActive = idx === activeIndex;
              const Icon = service.icon;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group w-full text-left flex items-center justify-between gap-4 px-5 py-3 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "glossy-surface border-primary/40 shadow-[0_14px_34px_-14px_hsl(350_78%_42%/0.28)]"
                      : "bg-white/60 border-border/70 hover:bg-white hover:border-primary/25"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className={`text-xs font-bold tabular-nums ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                      {service.id}
                    </span>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${isActive ? "bg-primary text-primary-foreground" : "bg-primary/8 text-primary"}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`font-semibold truncate ${isActive ? "text-foreground" : "text-foreground/80"}`}>
                      {service.title}
                    </span>
                  </div>
                  <ArrowRight className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isActive ? "text-primary translate-x-0.5" : "text-muted-foreground/50 group-hover:translate-x-0.5"}`} />
                </button>
              );
            })}
          </div>

          {/* Right glossy detail canvas */}
          <div className="lg:col-span-7">
            <div className="relative h-full rounded-[2rem] glossy-surface p-8 sm:p-10 border border-primary/20 shadow-[0_24px_60px_-24px_rgba(196,30,58,0.2)] flex flex-col gap-8 overflow-hidden">
              <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" aria-hidden />

              <div>
                <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl glossy-pill flex items-center justify-center">
                      <ActiveIcon className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-primary">
                        {activeService.badge}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-bold text-foreground">
                        {activeService.title}
                      </h3>
                    </div>
                  </div>
                  <span className="text-4xl font-bold text-primary/15 tabular-nums">
                    {activeService.id}
                  </span>
                </div>

                <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-6">
                  {activeService.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {activeService.points.map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2.5 rounded-2xl bg-white/75 border border-primary/10 px-4 py-3 text-sm text-foreground/85"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/[0.07] via-white/70 to-white/40 p-5">
                  <p className="mb-4 text-[10px] font-bold uppercase tracking-widest text-primary">How we deliver</p>
                  <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {(deliverySteps[activeService.title] ?? ["Discover", "Design", "Build", "Launch & grow"]).map((step, i) => (
                      <li key={step} className="glossy-surface rounded-2xl px-3 py-3">
                        <span className="text-xs font-bold tabular-nums text-primary">0{i + 1}</span>
                        <p className="mt-1 text-sm font-semibold text-foreground">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-auto pt-6 border-t border-border/60 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                {activeService.subcategories && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      {activeService.subcategories[0]?.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeService.subcategories[0]?.techs.map((t) => {
                        const slug = nameToSlugMap[t] || nameToSlugMap[t.toLowerCase()];
                        return slug ? (
                          <Link key={t} href={`/platforms/${slug}`}>
                            <span className="text-xs font-medium text-primary bg-primary/8 px-3 py-1 rounded-full border border-primary/15 hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer">
                              {t}
                            </span>
                          </Link>
                        ) : (
                          <span key={t} className="text-xs font-medium text-primary bg-primary/8 px-3 py-1 rounded-full border border-primary/15">
                            {t}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                <Link href={activeService.href}>
                  <span
                    data-testid={`learn-more-${activeService.href}`}
                    className="glossy-cta shine inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-primary-foreground whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                  >
                    Explore {activeService.title}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
