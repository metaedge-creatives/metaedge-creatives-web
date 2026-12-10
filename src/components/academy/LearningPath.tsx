import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Link } from "@/lib/wouter-compat";

type Module = { icon: LucideIcon; title: string; description: string };

export default function LearningPath({ modules }: { modules: Module[] }) {
  const [active, setActive] = useState(0);
  const m = modules[active]!;
  const Icon = m.icon;
  return (
    <section className="relative overflow-hidden py-20 sm:py-28" data-testid="learning-path">
      <div className="aurora-orb -left-20 top-10 h-72 w-72 bg-primary/20" />
      <div className="aurora-orb -right-10 bottom-0 h-80 w-80 bg-primary/10" style={{ animationDelay: "-6s" }} />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="inline-flex rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">Your Learning Path</span>
          <h2 className="mt-5 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            Six steps from <span className="text-primary">beginner</span> to <span className="text-primary">AI pro</span>
          </h2>
          <p className="mt-4 text-muted-foreground">Tap a step to see what you'll master.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <ol className="relative space-y-2">
            <div className="absolute bottom-6 left-[1.6rem] top-6 w-px bg-gradient-to-b from-primary/60 via-primary/20 to-transparent" />
            {modules.map((mod, i) => {
              const I = mod.icon;
              const on = i === active;
              return (
                <li key={mod.title}>
                  <button
                    onClick={() => setActive(i)}
                    className={`relative flex w-full items-center gap-4 rounded-2xl p-3 text-left transition-all ${on ? "glass-card scale-[1.02]" : "hover:bg-white/60"}`}
                  >
                    <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${on ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" : "bg-white text-primary ring-1 ring-primary/20"}`}>
                      <I className="h-5 w-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-primary/70">Step {i + 1}</span>
                      <span className={`block truncate font-semibold ${on ? "text-foreground" : "text-muted-foreground"}`}>{mod.title}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="relative min-h-[360px] overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a0a10] via-[#2d0a15] to-[#0d0a1a] p-8 text-white shadow-2xl sm:p-10">
            <div className="aurora-orb right-0 top-0 h-64 w-64 bg-primary/40" />
                          <div key={active} className="relative step-in">
                <div className="flex items-center gap-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl glass-dark"><Icon className="h-7 w-7 text-primary" /></span>
                  <span className="text-6xl font-black text-white/10">0{active + 1}</span>
                </div>
                <h3 className="mt-6 text-2xl font-bold sm:text-3xl">{m.title}</h3>
                <p className="mt-4 text-lg leading-relaxed text-white/75">{m.description}</p>
                <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                  {["Hands-on projects", "Step-by-step videos", "Ready-made AI prompts", "Lifetime updates"].map((x) => (
                    <li key={x} className="flex items-center gap-2 text-sm text-white/80"><CheckCircle2 className="h-4 w-4 text-primary" />{x}</li>
                  ))}
                </ul>
                <div className="mt-8 flex items-center gap-4">
                  <a href="#pricing" className="shine inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Start learning <ArrowRight className="h-4 w-4" /></a>
                  {active < modules.length - 1 && (
                    <button onClick={() => setActive(active + 1)} className="text-sm font-medium text-white/70 hover:text-white">Next step →</button>
                  )}
                </div>
              </div>
            <div className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-500" style={{ width: `${((active + 1) / modules.length) * 100}%` }} />
          </div>
        </div>
      </div>
    </section>
  );
}
