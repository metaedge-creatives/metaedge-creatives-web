import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Sparkles, TrendingUp, Zap, Award, Users, Clock } from "lucide-react";
import AnimatedCounter from "./AnimatedCounter";

const stats = [
  { value: 252, suffix: "+", label: "Projects Delivered", icon: Award },
  { value: 220, suffix: "+", label: "Happy Clients", icon: Users },
  { value: 90, suffix: "%", label: "Client Satisfaction", icon: TrendingUp },
  { value: 10, suffix: "+", label: "Years Experience", icon: Clock },
  { value: 24, suffix: "/7", label: "Support Available", icon: Zap, static: "24/7" },
];

export default function Stats() {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, margin: "-100px" });

  return (
    <section
      ref={containerRef}
      className="relative py-20 overflow-hidden"
    >
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-primary/3 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.2 }}
          className="text-center mb-12"
        >
          <motion.span
            className="inline-block px-4 py-1.5 rounded-full glossy-pill text-primary text-sm font-semibold mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0 }}
            data-testid="text-badge-stats"
          >
            Our Impact
          </motion.span>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground" data-testid="heading-stats">
            Proven Results in{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
              Innovation
            </span>
          </h2>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              className="relative p-7 rounded-3xl glossy-surface shine text-center overflow-hidden group min-w-[175px] flex-1 sm:flex-none transition-all duration-300 hover:-translate-y-2 hover:border-primary/35 hover:shadow-[0_24px_48px_-16px_hsl(350_78%_42%/0.28)]"
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.15 + index * 0.05 }}
              data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="w-12 h-12 mx-auto mb-4 rounded-2xl glossy-pill flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-[0_0_24px_hsl(350_78%_42%/0.35)]">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="text-2xl md:text-3xl font-bold text-foreground mb-1" data-testid={`stat-value-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}>
                  {stat.static ? stat.static : <AnimatedCounter value={stat.value} suffix={stat.suffix} inView={isInView} />}
                </div>
                <div className="text-xs font-medium text-muted-foreground" data-testid={`stat-label-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}>{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
