import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Layers,
  Sparkles,
  Sliders,
  Compass,
  Cpu,
  Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";
import CTA from "@/components/CTA";
import { nameToSlugMap } from "@/data/platforms";

export interface ServiceFeature {
  icon: LucideIcon;
  title: string;
  description: string;
  outcome?: string;
}

export interface ServiceMetric {
  value: string;
  label: string;
  description: string;
}

export interface ServicePhase {
  step: string;
  title: string;
  duration: string;
  description: string;
  deliverable: string;
}

export interface RelatedServiceLink {
  title: string;
  href: string;
  tag: string;
}

export interface InnovativeServicePageProps {
  badge: string;
  badgeIcon: LucideIcon;
  titlePrefix: string;
  titleHighlight: string;
  subtitle: string;
  ctaLabel: string;
  ctaTestId?: string;
  bgImage: string;
  metrics: ServiceMetric[];
  sectionHeading: string;
  sectionSubheading: string;
  features: ServiceFeature[];
  includedTitle?: string;
  includedServices: string[];
  platforms?: string[];
  phases?: ServicePhase[];
  relatedServices?: RelatedServiceLink[];
}

const defaultPhases: ServicePhase[] = [
  {
    step: "01",
    title: "Discovery & Strategy",
    duration: "Week 1",
    description: "We audit your goals, audience, competitors, and technical requirements to map a clear execution plan.",
    deliverable: "Strategy Brief & Scope Roadmap",
  },
  {
    step: "02",
    title: "Architecture & Prototyping",
    duration: "Week 2",
    description: "We design the blueprint, visual direction, and core workflows so you can validate every detail early.",
    deliverable: "Interactive Blueprint & Sign-off",
  },
  {
    step: "03",
    title: "Precision Execution",
    duration: "Weeks 3–4",
    description: "Our specialists build, refine, and stress-test every deliverable in rapid, transparent weekly sprints.",
    deliverable: "Production-Ready Deliverables",
  },
  {
    step: "04",
    title: "Launch & Optimization",
    duration: "Ongoing",
    description: "We launch smoothly, monitor real-world performance, and iterate to maximize ROI and long-term growth.",
    deliverable: "Live Launch & Growth Support",
  },
];

const phaseIcons = [Compass, Layers, Cpu, Rocket];

export default function InnovativeServicePage({
  badge,
  badgeIcon: BadgeIcon,
  titlePrefix,
  titleHighlight,
  subtitle,
  ctaLabel,
  ctaTestId,
  bgImage,
  metrics,
  sectionHeading,
  sectionSubheading,
  features,
  includedTitle = "Build Your Custom Scope",
  includedServices,
  platforms = [],
  phases = defaultPhases,
  relatedServices = [],
}: InnovativeServicePageProps) {
  const [activeFeature, setActiveFeature] = useState(0);
  const [activePhase, setActivePhase] = useState(0);
  const [selectedScope, setSelectedScope] = useState<string[]>(() => includedServices.slice(0, 3));
  const [spot, setSpot] = useState({ x: 50, y: 35 });
  const heroRef = useRef<HTMLElement>(null);

  const currentFeature = features[activeFeature] ?? features[0];
  const currentPhase = phases[activePhase] ?? phases[0];

  const toggleScopeItem = (item: string) => {
    setSelectedScope((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  return (
    <div className="relative pt-20 overflow-x-clip">
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.22,
        }}
      />

      <div className="relative z-[1]">
        {/* 1. Interactive Spotlight Glossy Hero */}
        <div className="pt-4 sm:pt-8">
        <section className="relative mx-0 overflow-hidden border border-white/10 bg-neutral-950 shadow-[0_32px_90px_-30px_rgba(196,30,58,0.4)] sm:mx-4 sm:rounded-[2.25rem]">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(640px circle at 15% 20%, hsl(350 78% 50% / 0.22), transparent 60%), radial-gradient(520px circle at 85% 80%, hsl(350 78% 50% / 0.14), transparent 58%)",
            }}
            aria-hidden
          />
          <div className="relative z-10 max-w-7xl mx-auto px-5 py-12 sm:px-8 sm:py-20 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold mb-6">
                  <BadgeIcon className="w-4 h-4 text-primary" />
                  {badge}
                </span>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-[1.08] tracking-tight">
                  {titlePrefix}{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-rose-400 to-primary">
                    {titleHighlight}
                  </span>
                </h1>
                <p className="text-lg text-white/75 mb-8 leading-relaxed max-w-2xl">
                  {subtitle}
                </p>
                <div className="flex flex-wrap gap-3.5">
                  <Link href="/contact">
                    <Button size="lg" data-testid={ctaTestId} className="glossy-cta rounded-full text-primary-foreground">
                      {ctaLabel}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <a href="#scope-builder">
                    <Button size="lg" variant="outline" data-no-gloss className="rounded-full bg-white/10 border-white/25 text-white hover:bg-white/20 hover:text-white">
                      <Sliders className="w-4 h-4 mr-2 text-primary" />
                      Configure Scope
                    </Button>
                  </a>
                  <Link href="/portfolio">
                    <Button size="lg" variant="ghost" className="rounded-full text-white hover:bg-white/10 hover:text-white">
                      View Work
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Interactive Glass Metrics & Live Focus Panel */}
              <div className="lg:col-span-5">
                <div data-no-gloss className="relative p-6 rounded-3xl bg-white/[0.06] backdrop-blur-xl border border-white/15 shadow-[0_24px_60px_-20px_rgba(196,30,58,0.35)]">
                  <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
                        Performance Snapshot
                      </span>
                    </div>
                    <span className="text-xs font-medium text-white bg-primary/30 px-2.5 py-1 rounded-full">
                      Tailored Quote
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 mb-5">
                    {metrics.map((item) => (
                      <div
                        key={item.label}
                        data-no-gloss className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 hover:border-primary/50 transition-colors"
                      >
                        <div className="text-2xl sm:text-3xl font-bold text-rose-400 mb-0.5">{item.value}</div>
                        <div className="text-sm font-semibold text-white">{item.label}</div>
                        <div className="text-xs text-white/60 mt-0.5">{item.description}</div>
                      </div>
                    ))}
                  </div>

                  <div data-no-gloss className="p-3.5 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Sparkles className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-xs sm:text-sm font-medium text-white truncate">
                        {features.length} specialized capabilities ready to deploy
                      </span>
                    </div>
                    <a
                      href="#capability-studio"
                      className="text-xs font-semibold text-rose-300 hover:underline flex-shrink-0"
                    >
                      Explore →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        </div>

        {/* 2. Interactive Split-Studio Capability Explorer */}
        <section id="capability-studio" className="py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                Interactive Capability Studio
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-3">
                {sectionHeading}
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg">{sectionSubheading}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Selector List */}
              <div className="lg:col-span-5 flex flex-col gap-2.5">
                {features.map((feat, idx) => {
                  const Icon = feat.icon;
                  const isActive = idx === activeFeature;
                  return (
                    <button
                      key={feat.title}
                      type="button"
                      onClick={() => setActiveFeature(idx)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                        isActive
                          ? "bg-white/95 border-primary/40 shadow-[0_12px_30px_-12px_rgba(196,30,58,0.28)]"
                          : "bg-white/65 border-gray-200/80 hover:bg-white/90 hover:border-primary/20"
                      }`}
                    >
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                          isActive ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-foreground truncate">{feat.title}</div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">{feat.description}</div>
                      </div>
                      <span className={`text-xs font-bold ${isActive ? "text-primary" : "text-muted-foreground/60"}`}>
                        0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Live Glass Stage */}
              <div className="lg:col-span-7">
                <div className="h-full p-8 sm:p-10 rounded-3xl bg-white/85 backdrop-blur-xl border border-primary/15 shadow-[0_24px_60px_-24px_rgba(196,30,58,0.2)] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    {currentFeature && (
                      <motion.div
                        key={currentFeature.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.22 }}
                      >
                        <div className="flex items-center justify-between gap-4 mb-6">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/75 text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/25">
                            <currentFeature.icon className="w-7 h-7" />
                          </div>
                          <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/15">
                            Capability 0{activeFeature + 1} / 0{features.length}
                          </span>
                        </div>

                        <h3 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
                          {currentFeature.title}
                        </h3>
                        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8">
                          {currentFeature.description}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                          <div className="p-4 rounded-2xl bg-primary/[0.04] border border-primary/15">
                            <div className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                              Business Outcome
                            </div>
                            <div className="text-sm font-medium text-foreground">
                              {currentFeature.outcome ?? "Built for measurable growth, speed, and long-term reliability."}
                            </div>
                          </div>
                          <div className="p-4 rounded-2xl bg-gray-50/90 border border-gray-200/70">
                            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                              Delivery Model
                            </div>
                            <div className="text-sm font-medium text-foreground">
                              Dedicated MetaEdge Creatives specialists with weekly milestone reviews.
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="pt-6 border-t border-primary/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {features.map((f, i) => (
                        <button
                          key={f.title}
                          type="button"
                          aria-label={`Select ${f.title}`}
                          onClick={() => setActiveFeature(i)}
                          className={`h-2 rounded-full transition-all ${
                            i === activeFeature ? "w-8 bg-primary" : "w-2 bg-primary/25 hover:bg-primary/45"
                          }`}
                        />
                      ))}
                    </div>
                    <Link href="/contact">
                      <Button size="sm">
                        Discuss This Capability
                        <ArrowRight className="w-4 h-4 ml-1.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Interactive 4-Step Delivery Blueprint */}
        <section className="py-16 lg:py-20 bg-white/60 backdrop-blur-md border-y border-primary/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                  Execution Blueprint
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2">
                  How We Deliver From Day One
                </h2>
              </div>
              <p className="text-sm text-muted-foreground max-w-md">
                Click any phase to inspect our workflow, timeline, and key deliverable.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              {phases.map((phase, idx) => {
                const PIcon = phaseIcons[idx % phaseIcons.length] ?? Rocket;
                const isSelected = idx === activePhase;
                return (
                  <button
                    key={phase.step}
                    type="button"
                    onClick={() => setActivePhase(idx)}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                        : "bg-white/85 text-foreground border-gray-200/80 hover:border-primary/30"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-bold ${isSelected ? "text-primary-foreground/80" : "text-primary"}`}>
                        PHASE {phase.step}
                      </span>
                      <PIcon className="w-4 h-4 opacity-85" />
                    </div>
                    <div className="font-semibold text-sm sm:text-base">{phase.title}</div>
                    <div className={`text-xs mt-1 ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                      {phase.duration}
                    </div>
                  </button>
                );
              })}
            </div>

            {currentPhase && (
              <div className="p-6 sm:p-8 rounded-3xl bg-white/90 border border-primary/15 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
                    Phase {currentPhase.step} · {currentPhase.duration}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-2">{currentPhase.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{currentPhase.description}</p>
                </div>
                <div className="p-4 rounded-2xl bg-primary/[0.06] border border-primary/15 md:min-w-[260px]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                    Key Deliverable
                  </div>
                  <div className="font-semibold text-foreground flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                    <span>{currentPhase.deliverable}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4. Interactive Scope & Deliverables Builder (No Pricing) */}
        <section id="scope-builder" className="py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="p-6 sm:p-10 rounded-3xl bg-white/85 backdrop-blur-xl border border-primary/15 shadow-[0_24px_60px_-24px_rgba(196,30,58,0.18)]">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-primary">
                    Interactive Scope Configurator
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold text-foreground mt-2">{includedTitle}</h2>
                  <p className="text-muted-foreground mt-1">
                    Select the deliverables you need and request a tailored proposal — no rigid packages.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold">
                    {selectedScope.length} of {includedServices.length} selected
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
                {includedServices.map((item) => {
                  const checked = selectedScope.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleScopeItem(item)}
                      className={`flex items-center gap-3.5 p-4 rounded-2xl border text-left transition-all ${
                        checked
                          ? "bg-primary/[0.06] border-primary/40 shadow-sm"
                          : "bg-white/70 border-gray-200/80 hover:border-primary/25"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                          checked ? "bg-primary text-primary-foreground" : "border border-gray-300 bg-white"
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-sm sm:text-base font-medium text-foreground">{item}</span>
                    </button>
                  );
                })}
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-r from-primary/[0.08] via-primary/[0.04] to-transparent border border-primary/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-foreground">
                    {selectedScope.length > 0
                      ? `Ready to scope your ${selectedScope.length} selected deliverable${selectedScope.length > 1 ? "s" : ""}?`
                      : "Select deliverables above or tell us your custom requirements."}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    We prepare a custom timeline and proposal tailored to your goals.
                  </div>
                </div>
                <Link href="/contact">
                  <Button size="lg" className="whitespace-nowrap">
                    Request Custom Proposal
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Tech Stack / Platforms Dock & Related Services */}
        {(platforms.length > 0 || relatedServices.length > 0) && (
          <section className="pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              {platforms.length > 0 && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white/80 backdrop-blur-md border border-primary/10">
                  <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
                    Technologies & Platforms
                  </div>
                  <div className="flex flex-wrap gap-2.5 mt-3">
                    {platforms.map((name) => {
                      const slug = nameToSlugMap[name];
                      return slug ? (
                        <Link key={name} href={`/platforms/${slug}`}>
                          <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white border border-primary/15 text-foreground hover:border-primary hover:text-primary transition-colors shadow-sm">
                            {name}
                          </span>
                        </Link>
                      ) : (
                        <span
                          key={name}
                          className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white border border-gray-200 text-foreground shadow-sm"
                        >
                          {name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {relatedServices.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-primary mb-4">
                    Explore Related Services
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {relatedServices.map((rel) => (
                      <Link key={rel.href} href={rel.href}>
                        <div className="p-5 rounded-2xl bg-white/80 backdrop-blur-md border border-primary/10 hover:border-primary/35 hover:shadow-md transition-all flex items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-medium text-primary mb-1">{rel.tag}</div>
                            <div className="font-semibold text-foreground">{rel.title}</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-primary flex-shrink-0" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        <CTA />
      </div>
    </div>
  );
}