import { useEffect } from "react";
import { useRoute, Link } from "@/lib/wouter-compat";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Briefcase,
  Target,
  Package,
  Cpu,
  TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProjects } from "@/hooks/use-projects";
import CTA from "@/components/CTA";

export default function PortfolioProject() {
  const [, params] = useRoute("/portfolio/:slug");
  const slug = params?.slug || "";
  const { projects: allProjects, isLoading: projectsLoading } = useProjects();
  const project = allProjects.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!project && projectsLoading) {
    return <div className="pt-20 min-h-screen flex items-center justify-center text-muted-foreground">Loading project...</div>;
  }

  if (!project) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Project Not Found</h1>
          <p className="text-muted-foreground mb-8">The project you're looking for doesn't exist.</p>
          <Link href="/portfolio">
            <Button data-testid="button-back-portfolio">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Portfolio
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const hasTechStack = project.techStack.length > 0;

  return (
    <div className="relative pt-16 sm:pt-20 overflow-x-clip">
      <section className="relative py-12 sm:py-20 bg-gradient-to-b from-primary/5 via-transparent to-transparent">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div>
              <Link href="/portfolio" data-testid="link-back-portfolio">
                <span className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 cursor-pointer">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Portfolio
                </span>
              </Link>

              <div className="mb-5">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-primary/10 text-primary">
                <Briefcase className="w-4 h-4" />
                {project.category}
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6 leading-tight" data-testid="heading-project-title">
                <span className="text-primary">{project.title}</span>
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground mb-8 leading-relaxed" data-testid="text-project-summary">
                {project.summary}
              </p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <Link href="/contact">
                  <Button size="lg" data-testid="button-project-contact">
                    Start Similar Project
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link href="/portfolio">
                  <Button size="lg" variant="outline" data-testid="button-view-all-projects">
                    View All Projects
                  </Button>
                </Link>
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noreferrer">
                    <Button size="lg">Visit Live Project</Button>
                  </a>
                )}
              </div>
            </div>

            <div className="relative">
              <div className="relative p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold">Project Highlights</h3>
                  <div className="p-2.5 rounded-xl bg-primary/10">
                    <Target className="w-6 h-6 text-primary" />
                  </div>
                </div>
                {project.imageUrl && (
                  <img src={project.imageUrl} alt={project.title} className="mb-6 aspect-video w-full rounded-2xl object-cover" />
                )}
                <div className="grid grid-cols-2 gap-4">
                  {project.highlights.map((highlight, idx) => (
                    <div
                      key={idx}
                      className="text-center p-4 rounded-xl bg-muted/50 border border-border/60"
                      data-testid={`highlight-${idx}`}
                    >
                      <p className="text-xl sm:text-2xl font-bold text-primary">{highlight.value}</p>
                      <p className="text-xs text-muted-foreground mt-1">{highlight.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`grid grid-cols-1 ${hasTechStack ? "lg:grid-cols-2 gap-12 lg:gap-16" : "max-w-4xl"}`}>
            <div>
              <span className="font-semibold tracking-wider uppercase text-sm mb-3 block text-primary">
                Project Overview
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-5">
                About This <span className="text-primary">Project</span>
              </h2>
              <p
                className="text-muted-foreground leading-relaxed text-base sm:text-lg"
                data-testid="text-project-overview"
              >
                {project.overview}
              </p>
            </div>

            {hasTechStack && (
              <div>
                <div className="flex items-center gap-2 font-semibold tracking-wider uppercase text-sm mb-3 text-primary">
                  <Cpu className="w-4 h-4" />
                  Tech Stack
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-5">
                  Technologies <span className="text-primary">Used</span>
                </h2>
                <div className="flex flex-wrap gap-3">
                  {project.techStack.map((tech, idx) => (
                    <span
                      key={tech}
                      className="px-4 py-2 rounded-xl bg-primary/5 text-primary font-medium text-sm border border-primary/10"
                      data-testid={`tech-badge-${idx}`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="font-semibold tracking-wider uppercase text-sm mb-3 block text-primary">
              Features
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
              Key <span className="text-primary">Features</span> & Capabilities
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {project.features.map((feature, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-card border border-border/80 shadow-sm hover:shadow-md transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5"
                data-testid={`feature-card-${idx}`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-xl bg-primary/10 shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{feature}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 font-semibold tracking-wider uppercase text-sm mb-3 text-primary">
              <Package className="w-4 h-4" />
              Deliverables
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
              What We <span className="text-primary">Delivered</span>
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-2">
            {project.deliverables.map((deliverable, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors"
                data-testid={`deliverable-${idx}`}
              >
                <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                  <TrendingUp className="w-4 h-4 text-primary" />
                </div>
                <p className="text-muted-foreground">{deliverable}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTA />
    </div>
  );
}
