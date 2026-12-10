import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Star, ArrowRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";

const testimonials = [
  {
    name: "James Richardson",
    role: "CEO",
    company: "TechVista Solutions",
    quote: "MetaEdge Creatives transformed our online presence completely. Their web development team built a platform that increased our conversions by 200%.",
  },
  {
    name: "Sarah Mitchell",
    role: "Marketing Director",
    company: "BlueOak Digital",
    quote: "The digital marketing strategies they implemented doubled our lead generation within three months. Outstanding ROI.",
  },
  {
    name: "Emily Chen",
    role: "VP of Operations",
    company: "NovaStar Inc",
    quote: "Their AI automation solutions saved us over 30 hours per week. The workflows they built are incredibly efficient.",
  },
  {
    name: "David Anderson",
    role: "Owner",
    company: "Summit Real Estate Group",
    quote: "Our organic traffic grew by 350% after their SEO and GEO optimization. Best investment we've made.",
  },
  {
    name: "Christopher Hayes",
    role: "CTO",
    company: "DataForge Systems",
    quote: "The mobile app they developed for us received a 4.8 rating on both app stores. Exceptional quality.",
  },
  {
    name: "Amanda Foster",
    role: "Co-founder",
    company: "BrightPath Analytics",
    quote: "Their graphic design work elevated our brand identity to a whole new level. Professional and creative.",
  },
];

function StarRating() {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="w-4 h-4 fill-primary text-primary" />
      ))}
    </div>
  );
}

export default function HomeTestimonials() {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-100px" });
  const [activeIndex, setActiveIndex] = useState(0);
  const featured = testimonials[activeIndex] ?? testimonials[0];
  const initials = featured.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <section
      ref={containerRef}
      className="relative py-24 overflow-hidden"
      data-testid="section-home-testimonials"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <span
              className="inline-block px-4 py-1.5 rounded-full glossy-pill text-primary text-sm font-semibold mb-4"
              data-testid="text-badge-testimonials"
            >
              Client Stories
            </span>
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground"
              data-testid="heading-home-testimonials"
            >
              Trusted by{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                Ambitious Teams
              </span>
            </h2>
          </div>
          <Link href="/about/testimonials">
            <Button
              variant="outline"
              size="lg"
              className="glossy-surface no-default-hover-elevate no-default-active-elevate rounded-full px-7 border-primary/20 hover:border-primary/40 hover:text-primary transition-colors"
              data-testid="link-view-all-testimonials"
            >
              View All Testimonials
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Featured spotlight quote */}
          <div className="lg:col-span-7">
            <div
              className="relative h-full rounded-[2rem] glossy-surface p-8 sm:p-12 border border-primary/20 shadow-[0_24px_60px_-24px_rgba(196,30,58,0.2)] flex flex-col justify-between overflow-hidden"
              data-testid={`card-testimonial-${activeIndex}`}
            >
              <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" aria-hidden />
              <Quote className="w-12 h-12 text-primary/15 mb-6" />

              <p
                className="text-xl sm:text-2xl font-medium text-foreground leading-relaxed mb-8"
                data-testid={`text-testimonial-quote-${activeIndex}`}
              >
                "{featured.quote}"
              </p>

              <div className="flex items-center justify-between gap-4 flex-wrap pt-6 border-t border-border/60">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground font-bold flex items-center justify-center shadow-[0_10px_24px_-8px_hsl(350_78%_42%/0.6)]">
                    {initials}
                  </div>
                  <div>
                    <p className="font-bold text-foreground" data-testid={`text-testimonial-name-${activeIndex}`}>
                      {featured.name}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-testimonial-role-${activeIndex}`}>
                      {featured.role}, {featured.company}
                    </p>
                  </div>
                </div>
                <StarRating />
              </div>
            </div>
          </div>

          {/* Interactive client selector grid */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {testimonials.map((t, i) => {
              const isActive = i === activeIndex;
              const itemInitials = t.name
                .split(" ")
                .map((n) => n[0])
                .join("");
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`w-full text-left flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "glossy-surface border-primary/40 shadow-[0_12px_28px_-14px_hsl(350_78%_42%/0.25)]"
                      : "bg-white/60 border-border/70 hover:bg-white hover:border-primary/25"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl font-semibold text-xs flex items-center justify-center shrink-0 transition-colors ${isActive ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}>
                    {itemInitials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{t.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t.role}, {t.company}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
