import { useState } from "react";
import { Star, Quote, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/wouter-compat";
import CTA from "@/components/CTA";
import GlossyHero from "@/components/GlossyHero";
import { usePageMeta } from "@/hooks/use-page-meta";
const testimonials = [
  {
    name: "James Richardson",
    title: "CEO",
    company: "TechVista Solutions",
    service: "Web Development",
    quote:
      "MetaEdge Creatives transformed our outdated website into a modern, high-performing platform that increased our lead generation by 200%. Their technical expertise and attention to detail exceeded all expectations. The team delivered on time and the results speak for themselves.",
  },
  {
    name: "Sarah Mitchell",
    title: "Marketing Director",
    company: "BlueOak Digital",
    service: "Digital Marketing",
    quote:
      "Our digital marketing campaigns have never performed better since partnering with MetaEdge Creatives. They developed a data-driven strategy that doubled our ROI within three months. Their team truly understands the nuances of modern digital advertising.",
  },
  {
    name: "Michael Thompson",
    title: "Founder",
    company: "GreenLeaf Commerce",
    service: "E-Commerce & CRM",
    quote:
      "The custom CRM and e-commerce solution MetaEdge Creatives built for us streamlined our entire sales pipeline. We saw a 40% increase in customer retention and our order processing time was cut in half. An absolutely game-changing partnership.",
  },
  {
    name: "Emily Chen",
    title: "VP of Operations",
    company: "NovaStar Inc",
    service: "AI Automations",
    quote:
      "MetaEdge Creatives implemented AI-powered automations that saved our team over 30 hours per week on repetitive tasks. Their innovative approach to workflow optimization has been instrumental in scaling our operations efficiently.",
  },
  {
    name: "David Anderson",
    title: "Owner",
    company: "Summit Real Estate Group",
    service: "SEO and GEO",
    quote:
      "Within six months of working with MetaEdge Creatives, our organic search traffic increased by 180% and we ranked on the first page for all our target keywords. Their SEO strategies are thorough, transparent, and results-oriented.",
  },
  {
    name: "Jennifer Parker",
    title: "CMO",
    company: "CloudPeak Software",
    service: "Full-Service Partnership",
    quote:
      "Working with MetaEdge Creatives has been one of the best decisions for our brand. From strategy to execution, they handle every aspect of our digital presence with professionalism and creativity. They feel like an extension of our own team.",
  },
  {
    name: "Robert Williams",
    title: "Director",
    company: "Pacific Coast Media",
    service: "Video Editing",
    quote:
      "The video content MetaEdge Creatives produced for our campaigns was nothing short of cinematic. Their editing team brought our brand story to life with compelling visuals and seamless post-production. Engagement on our video content tripled.",
  },
  {
    name: "Amanda Foster",
    title: "Co-founder",
    company: "BrightPath Analytics",
    service: "Graphic Design",
    quote:
      "MetaEdge Creatives completely revamped our brand identity with stunning graphic design work. From our logo to marketing collateral, every piece is cohesive, modern, and perfectly aligned with our brand values. We consistently receive compliments on our visual identity.",
  },
  {
    name: "Christopher Hayes",
    title: "CTO",
    company: "DataForge Systems",
    service: "Mobile App Development",
    quote:
      "MetaEdge Creatives developed a cross-platform mobile application for us that our users love. The app is fast, intuitive, and has maintained a 4.8-star rating on both app stores. Their development process was agile, communicative, and highly efficient.",
  },
  {
    name: "Lauren Martinez",
    title: "Brand Manager",
    company: "Coastal Living Co",
    service: "Digital Marketing",
    quote:
      "Our digital marketing presence has grown exponentially since MetaEdge Creatives took over our campaigns. They crafted a strategy that resonated with our audience and grew our reach by 300% in under a year. Their creativity and consistency are unmatched.",
  },
];

function Stars() {
  return (
    <div className="flex gap-1" aria-label="Five stars">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
      ))}
    </div>
  );
}
export default function TestimonialsPage() {
  usePageMeta("testimonials");
  const [selected, setSelected] = useState(0);
  const [filter, setFilter] = useState("All");
  const featured = testimonials[selected] ?? testimonials[0];
  const services = ["All", ...new Set(testimonials.map((t) => t.service))];
  const shown = testimonials.filter((t) => filter === "All" || t.service === filter);
  return (
    <div className="pt-24 sm:pt-28">
      <div data-testid="section-testimonials-hero">
        <GlossyHero
          eyebrow="The people behind the projects"
          icon={<Quote className="h-4 w-4 text-primary" />}
          title="Client testimonials."
          accent="Shared in their words."
          testId="heading-testimonials"
          subtitle="Partnerships built on clarity, creativity, and a commitment to doing the work well."
        />
      </div>
      {featured && (
        <section className="border-b border-border bg-secondary">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-8 lg:py-14">
            <div>
              <Quote className="mb-6 h-12 w-12 text-primary" />
              <p className="font-bold">{featured.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {featured.title}
                <br />
                {featured.company}
              </p>
              <div className="mt-5">
                <Stars />
              </div>
              <div className="mt-6 flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setSelected((i) => (i - 1 + testimonials.length) % testimonials.length)
                  }
                >
                  <ArrowLeft />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next testimonial"
                  onClick={() => setSelected((i) => (i + 1) % testimonials.length)}
                >
                  <ArrowRight />
                </Button>
              </div>
            </div>
            <blockquote className="max-w-4xl text-2xl font-medium leading-relaxed sm:text-3xl">
              “{featured.quote}”
              <footer className="mt-6 text-xs font-semibold uppercase text-primary">
                {featured.service}
              </footer>
            </blockquote>
          </div>
        </section>
      )}
      <section
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
        data-testid="section-testimonials-grid"
      >
        <div className="mb-8 flex flex-wrap gap-2">
          {services.map((s) => (
            <Button
              key={s}
              variant={s === filter ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(s)}
            >
              {s}
            </Button>
          ))}
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => (
            <article
              key={t.name}
              className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-6"
            >
              <div className="mb-5 flex justify-between">
                <Stars />
                <Quote className="h-5 w-5 text-muted-foreground" />
              </div>
              <blockquote className="flex-1 text-sm leading-relaxed text-muted-foreground">
                “{t.quote}”
              </blockquote>
              <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">
                  {t.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.company}</p>
                </div>
              </div>
              <p className="mt-4 text-xs font-semibold text-primary">{t.service}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 flex justify-end">
          <Button asChild variant="outline">
            <Link href="/portfolio">
              Explore the work
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
      <CTA />
    </div>
  );
}
