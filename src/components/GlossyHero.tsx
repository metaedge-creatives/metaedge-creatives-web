import type { ReactNode } from "react";

/** Dark glossy maroon showcase hero shared by inner pages (matches the Portfolio banner). */
export default function GlossyHero({
  eyebrow,
  icon,
  title,
  accent,
  subtitle,
  children,
  aside,
  testId,
}: {
  eyebrow: string;
  icon?: ReactNode;
  title: ReactNode;
  accent?: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  testId?: string;
}) {
  return (
    <section className="relative mx-0 overflow-hidden border border-white/10 bg-neutral-950 shadow-[0_32px_90px_-30px_rgba(196,30,58,0.4)] sm:mx-4 sm:rounded-[2.25rem]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(640px circle at 15% 20%, hsl(350 78% 50% / 0.22), transparent 60%), radial-gradient(520px circle at 85% 80%, hsl(350 78% 50% / 0.14), transparent 58%), linear-gradient(180deg, rgb(255 255 255 / 0.04), transparent 40%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgb(255 255 255) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 30% 30%, black, transparent 70%)",
        }}
        aria-hidden
      />
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-5 pt-6 pb-12 sm:px-8 sm:pt-10 sm:pb-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:px-12">
        <div className="min-w-0 max-w-3xl">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white sm:text-sm">
            {icon}
            {eyebrow}
          </span>
          <h1
            className="mb-5 text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
            data-testid={testId}
          >
            {title}
            {accent ? (
              <>
                {" "}
                <span className="bg-gradient-to-r from-primary via-rose-400 to-primary bg-clip-text text-transparent">
                  {accent}
                </span>
              </>
            ) : null}
          </h1>
          {subtitle ? (
            <p className="mb-8 text-base leading-relaxed text-white/75 sm:text-lg">{subtitle}</p>
          ) : null}
          {children}
        </div>
        {aside ? <div className="min-w-0">{aside}</div> : null}
      </div>
    </section>
  );
}
