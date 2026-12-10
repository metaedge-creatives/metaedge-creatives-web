import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Compass, Layers, Cpu, Rocket, Award, Users, TrendingUp, Clock, Zap } from "lucide-react";
import AnimatedCounter from "@/components/AnimatedCounter";

const steps = [
  {
    num: "01",
    icon: Compass,
    title: "Discovery & Strategy",
    description: "We audit your goals, audience, and stack in a focused 10-day sprint to map the highest-ROI roadmap.",
  },
  {
    num: "02",
    icon: Layers,
    title: "Architecture & Design",
    description: "Interactive prototypes, crisp brand systems, and scalable technical architecture built for speed.",
  },
  {
    num: "03",
    icon: Cpu,
    title: "Build & Automate",
    description: "Full-stack engineering paired with AI workflows and CRM integrations that eliminate manual busywork.",
  },
  {
    num: "04",
    icon: Rocket,
    title: "Launch & Scale",
    description: "Zero-downtime deployment, weekly ROI reporting, and continuous SEO & growth optimization.",
  },
];

const impactStats = [
  { value: 252, suffix: "+", label: "Projects Delivered", icon: Award },
  { value: 220, suffix: "+", label: "Happy Clients", icon: Users },
  { value: 90, suffix: "%", label: "Client Satisfaction", icon: TrendingUp },
  { value: 10, suffix: "+", label: "Years Experience", icon: Clock },
  { value: 24, suffix: "/7", label: "Dedicated Support", icon: Zap, static: "24/7" },
];

export default function ProcessSection() {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-80px" });

  return (
    <section ref={containerRef} id="about" className="relative py-24 overflow-hidden">
      <div className="pointer-events-none absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute bottom-10 right-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl" aria-hidden />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.35 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14"
        >
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 rounded-full glossy-pill text-primary text-sm font-semibold mb-4">
              How We Work
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
              From Idea to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                Market-Ready Growth
              </span>
            </h2>
          </div>
          <p className="text-base sm:text-lg text-muted-foreground max-w-md leading-relaxed">
            A transparent four-stage delivery engine engineered to ship faster and compound results.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.35, delay: i * 0.07 }}
              className="group relative p-7 rounded-3xl glossy-surface shine transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-[0_26px_55px_-18px_hsl(350_78%_42%/0.28)]"
            >
              <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl glossy-pill flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-primary group-hover:text-primary-foreground">
                  <step.icon className="w-5 h-5 text-primary transition-colors duration-300 group-hover:text-primary-foreground" />
                </div>
                <span className="text-3xl font-bold text-primary/20 group-hover:text-primary/50 transition-colors duration-300">
                  {step.num}
                </span>
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative rounded-[2rem] glossy-surface p-8 sm:p-10 overflow-hidden border border-primary/15 shadow-[0_24px_60px_-24px_rgba(196,30,58,0.2)]"
        >
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-primary/10 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" aria-hidden />

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {impactStats.map((stat) => (
              <div
                key={stat.label}
                className="group flex flex-col items-center text-center p-4 rounded-2xl bg-white/70 border border-primary/10 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-primary/30"
              >
                <stat.icon className="w-5 h-5 text-primary mb-2" />
                <div className="text-2xl sm:text-3xl font-bold text-foreground mb-0.5">
                  {stat.static ? stat.static : <AnimatedCounter value={stat.value} suffix={stat.suffix} inView={isInView} />}
                </div>
                <div className="text-xs font-medium text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}