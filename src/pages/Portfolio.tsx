import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Sparkles,
  Briefcase,
  Code,
  Megaphone,
  Zap,
  Music,
  Globe,
  Database,
  Search,
  Layers,
  TrendingUp,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";
import { categories } from "@/data/portfolio";
import { useProjects } from "@/hooks/use-projects";
import CTA from "@/components/CTA";
import { usePageMeta } from "@/hooks/use-page-meta";

const categoryIcons: Record<string, typeof Code> = {
  "Web Development": Code,
  "Custom CRM": Database,
  "SEO & GEO": TrendingUp,
  "Digital Marketing": Megaphone,
  "AI Automation": Zap,
  "Mobile App Development": Smartphone,
  "Social Media": Music,
};

const PAGE_SIZE = 12;

const processSteps = [
  {
    step: "01",
    title: "Discovery",
    desc: "We align on your goals, audience, and technical requirements from day one.",
  },
  {
    step: "02",
    title: "Strategy",
    desc: "We architect a clear roadmap, UX blueprint, and measurable milestones.",
  },
  {
    step: "03",
    title: "Execution",
    desc: "Clean code, modern design systems, and rapid iterations with full visibility.",
  },
  {
    step: "04",
    title: "Launch & Scale",
    desc: "Production deployment, QA testing, and ongoing optimization for growth.",
  },
];

export default function PortfolioPage() {
  usePageMeta("portfolio");
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const { projects } = useProjects();

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, searchQuery]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, activeCategory, searchQuery]);

  const visibleProjects = filteredProjects.slice(0, visibleCount);

  return (
    <div className="relative pt-16 sm:pt-24 overflow-x-clip">
      {/* Glossy Dark Showcase Hero */}
      <section className="relative mx-0 sm:mx-4 sm:rounded-[2.25rem] overflow-hidden bg-neutral-950 border border-white/10 shadow-[0_32px_90px_-30px_rgba(196,30,58,0.4)]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(640px circle at 15% 20%, hsl(350 78% 50% / 0.22), transparent 60%), radial-gradient(520px circle at 85% 80%, hsl(350 78% 50% / 0.14), transparent 58%)",
          }}
          aria-hidden
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium mb-5 bg-white/10 border border-white/20 text-white">
              <Briefcase className="w-4 h-4 text-primary" />
              Selected Work & Case Studies
            </span>
            <h1
              className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-5 leading-[1.08] tracking-tight"
              data-testid="heading-portfolio"
            >
              Projects We've{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-rose-400 to-primary">
                Delivered
              </span>
            </h1>
            <p
              className="text-base sm:text-lg text-white/75 mb-8 leading-relaxed"
              data-testid="text-portfolio-subtitle"
            >
              From custom CRM systems to AI-powered automation and high-converting web platforms,
              explore the digital products we've engineered for ambitious teams.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link href="/contact">
                <Button
                  className="glossy-cta no-default-hover-elevate no-default-active-elevate w-full sm:w-auto h-12 px-7 rounded-full text-primary-foreground"
                  data-testid="button-portfolio-contact"
                >
                  Start Your Project
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/services">
                <Button
                  variant="outline"
                  className="no-default-hover-elevate no-default-active-elevate w-full sm:w-auto h-12 px-7 rounded-full bg-white/10 border-white/25 text-white hover:bg-white/20"
                  data-testid="button-portfolio-services"
                >
                  Explore Services
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Filter & Showcase Grid */}
      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-10">
            <div className="flex flex-wrap items-center gap-2 py-1">
              <Button
                variant="ghost"
                onClick={() => setActiveCategory("All")}
                data-testid="filter-all"
                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                  activeCategory === "All"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/70 text-foreground hover:bg-muted"
                }`}
              >
                All Projects
              </Button>
              {categories
                .filter((cat) => cat !== "All")
                .map((cat) => {
                  return (
                    <Button
                      variant="ghost"
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      data-testid={`filter-${cat.toLowerCase().replace(/\s+/g, "-")}`}
                      className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                        activeCategory === cat
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-muted/70 text-foreground hover:bg-muted"
                      }`}
                    >
                      {cat}
                    </Button>
                  );
                })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or tech..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-border bg-background text-sm focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card p-12 text-center shadow-sm">
              <Layers className="w-12 h-12 text-primary/30 mx-auto mb-3" />
              <h3 className="text-lg font-bold mb-1">No matching projects</h3>
              <p className="text-sm text-muted-foreground mb-5">
                Try clearing your search or choosing another category.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Project Grid */}
              {visibleProjects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {visibleProjects.map((project) => {
                    const CategoryIcon = categoryIcons[project.category] || Globe;
                    return (
                      <Link
                        key={project.slug}
                        href={`/portfolio/${project.slug}`}
                        data-testid={`link-project-${project.slug}`}
                      >
                        <div
                          className="group relative p-6 rounded-lg bg-card border border-border/80 shadow-sm hover:shadow-md hover:border-primary/30 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 cursor-pointer h-full flex flex-col"
                          data-testid={`project-card-${project.slug}`}
                        >
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
                              <CategoryIcon className="w-5 h-5 text-primary" />
                            </div>
                            <span className="text-xs font-semibold uppercase tracking-wider text-primary bg-primary/8 px-3 py-1 rounded-full truncate">
                              {project.category}
                            </span>
                          </div>

                          <h3
                            className="text-lg font-bold mb-2 group-hover:text-primary transition-colors"
                            data-testid={`text-project-title-${project.slug}`}
                          >
                            {project.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-5 leading-relaxed flex-1">
                            {project.summary}
                          </p>

                          {project.techStack.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-5">
                              {project.techStack.slice(0, 4).map((tech) => (
                                <span
                                  key={tech}
                                  className="text-xs px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground"
                                >
                                  {tech}
                                </span>
                              ))}
                              {project.techStack.length > 4 && (
                                <span className="text-xs px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                                  +{project.techStack.length - 4}
                                </span>
                              )}
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-primary text-sm font-semibold mt-auto">
                            View Details
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {visibleProjects.length < filteredProjects.length && (
                <div className="flex justify-center pt-4">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="rounded-full px-8"
                    data-testid="button-load-more-projects"
                  >
                    Load More Projects
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Delivery Process */}
      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="font-semibold tracking-wider uppercase text-xs sm:text-sm mb-3 block text-primary">
              How We Deliver
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold">
              Our <span className="text-primary">Process</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {processSteps.map((item, idx) => (
              <div
                key={item.step}
                className="relative p-6 rounded-lg bg-card border border-border/80 shadow-sm"
                data-testid={`process-step-${idx}`}
              >
                <span className="text-4xl font-black text-primary/12 absolute top-4 right-5">
                  {item.step}
                </span>
                <div className="p-2.5 rounded-xl bg-primary/10 w-fit mb-4">
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTA />
    </div>
  );
}
