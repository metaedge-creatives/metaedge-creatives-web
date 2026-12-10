import { ArrowRight, Gauge, HeartHandshake, Layers, ShieldCheck, Sparkles, Target } from "lucide-react";
import { Link } from "@/lib/wouter-compat";

const reasons = [
  { icon: Target, title: "Strategy first", text: "Every build starts from your goals, audience and the numbers that matter to your business." },
  { icon: Layers, title: "One partner, every service", text: "Design, development, marketing and automation under one roof — no hand-offs, no gaps." },
  { icon: Gauge, title: "Built for speed", text: "Fast, search-friendly experiences that load instantly and convert visitors into customers." },
  { icon: ShieldCheck, title: "Secure & reliable", text: "Modern, well-tested foundations with ongoing care so your platform keeps running smoothly." },
  { icon: HeartHandshake, title: "Real collaboration", text: "A dedicated team, clear updates and honest advice at every stage of the project." },
  { icon: Sparkles, title: "Creative edge", text: "Distinctive visuals and thoughtful details that make your brand impossible to ignore." },
];

export default function WhyMetaEdge() {
  return (
    <section className="relative overflow-hidden py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(700px circle at 85% 20%, hsl(350 78% 42% / 0.1), transparent 60%), radial-gradient(600px circle at 10% 90%, hsl(350 78% 42% / 0.07), transparent 60%)" }}
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4 lg:sticky lg:top-28 self-start">
          <span className="glossy-pill mb-4 inline-block rounded-full px-4 py-1.5 text-sm font-semibold text-primary">Why MetaEdge Creatives</span>
          <h2 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl lg:text-5xl">
            The partner behind{" "}
            <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">ambitious brands</span>
          </h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            We combine creative thinking with dependable delivery, so every project looks exceptional and performs even better.
          </p>
          <Link
            href="/about"
            className="glossy-cta shine mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-primary-foreground"
          >
            Meet our team
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
          {reasons.map((r, i) => (
            <div
              key={r.title}
              className={`glossy-surface shine group rounded-3xl p-7 transition-transform duration-300 motion-safe:hover:-translate-y-1 ${i % 2 ? "sm:mt-8 sm:-mb-8" : ""}`}
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="glossy-cta grid h-12 w-12 place-items-center rounded-2xl text-primary-foreground">
                  <r.icon className="h-5 w-5" />
                </span>
                <span className="text-3xl font-bold tabular-nums text-primary/15">0{i + 1}</span>
              </div>
              <h3 className="text-lg font-bold text-foreground">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
