import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Link } from "@/lib/wouter-compat";
import { Button } from "@/components/ui/button";
import { projects } from "@/data/portfolio";

export default function FeaturedWork() {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-80px" });
  const featured = projects.slice(0, 3);

  return (
    <section ref={containerRef} id="portfolio" className="relative py-24 overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.35 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14"
        >
          <div>
            <span className="inline-block px-4 py-1.5 rounded-full glossy-pill text-primary text-sm font-semibold mb-4">
              Selected Work
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
              Built to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                Perform & Convert
              </span>
            </h2>
          </div>
          <Link href="/portfolio">
            <Button
              variant="outline"
              size="lg"
              className="glossy-surface shine no-default-hover-elevate no-default-active-elevate rounded-full px-7 hover:-translate-y-1 hover:border-primary/40 hover:text-primary transition-all duration-300"
            >
              View Full Portfolio
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {featured.map((project, i) => (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 18 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.35, delay: i * 0.08 }}
              className="h-full"
            >
              <Link href={`/portfolio/${project.slug}`}>
                <div className="group relative h-full flex flex-col justify-between p-8 rounded-3xl glossy-surface shine cursor-pointer transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-[0_28px_60px_-20px_hsl(350_78%_42%/0.28)]">
                  <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div>
                    <div className="flex items-center justify-between gap-3 mb-6">
                      <span className="px-3.5 py-1 rounded-full glossy-pill text-primary text-xs font-semibold">
                        {project.category}
                      </span>
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:rotate-12">
                        <ArrowUpRight className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                      {project.summary}
                    </p>
                  </div>

                  <div>
                    <div className="grid grid-cols-2 gap-3 mb-5 pt-5 border-t border-border/60">
                      {project.highlights.slice(0, 2).map((h) => (
                        <div key={h.label} className="rounded-xl bg-primary/5 px-3 py-2">
                          <div className="text-base font-bold text-foreground">{h.value}</div>
                          <div className="text-[11px] text-muted-foreground">{h.label}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}