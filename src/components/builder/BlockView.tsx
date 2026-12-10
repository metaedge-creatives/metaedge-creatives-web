import { Button } from "@/components/ui/button";
import ArticleContent from "@/components/editor/ArticleContent";
import { safeWebsiteLink } from "@/lib/website-config";
import { useEffect, useState, type ReactNode } from "react";
import {
  Star,
  Check,
  Zap,
  Rocket,
  Heart,
  Shield,
  Globe,
  Code,
  Palette,
  Phone,
  Mail,
  MapPin,
  Clock,
  Users,
  Trophy,
  Sparkles,
  Target,
  TrendingUp,
  Lightbulb,
  MessageCircle,
  ChevronDown,
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  Quote,
  type LucideIcon,
} from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
  FaGithub,
  FaGlobe,
} from "react-icons/fa6";
import { Link } from "@/lib/wouter-compat";
import {
  type Block,
  type PageSettings,
  miniMarkdown,
  rows,
  sanitizeHtml,
  treeCss,
  videoEmbed,
} from "@/lib/builder-blocks";
import { useBlogPosts } from "@/hooks/use-content";
import { sendLead } from "@/lib/integrations";

export const ICON_MAP: Record<string, LucideIcon> = {
  star: Star,
  check: Check,
  zap: Zap,
  rocket: Rocket,
  heart: Heart,
  shield: Shield,
  globe: Globe,
  code: Code,
  palette: Palette,
  phone: Phone,
  mail: Mail,
  "map-pin": MapPin,
  clock: Clock,
  users: Users,
  trophy: Trophy,
  sparkles: Sparkles,
  target: Target,
  "trending-up": TrendingUp,
  lightbulb: Lightbulb,
  "message-circle": MessageCircle,
};
const SOCIAL: Record<string, typeof FaGlobe> = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  x: FaXTwitter,
  youtube: FaYoutube,
  github: FaGithub,
  website: FaGlobe,
};

const alignCls = (a?: string) =>
  a === "center" ? "text-center" : a === "right" ? "text-right" : "text-left";
const justify = (a?: string) =>
  a === "center" ? "justify-center" : a === "right" ? "justify-end" : "justify-start";
const Icon = ({ name, className, size }: { name?: string; className?: string; size?: number }) => {
  const I = ICON_MAP[name ?? ""];
  return I ? (
    <I className={className} style={size ? { width: size, height: size } : undefined} />
  ) : null;
};

function SmartLink({
  href,
  className,
  children,
  newTab,
}: {
  href?: string;
  className?: string;
  children: ReactNode;
  newTab?: boolean;
}) {
  const h = href && (href.startsWith("#") || safeWebsiteLink(href)) ? href : "#";
  if (h.startsWith("/") && !newTab)
    return (
      <Link href={h} className={className}>
        {children}
      </Link>
    );
  return (
    <a
      href={h}
      className={className}
      {...(newTab || /^https?:/.test(h) ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

const BTN: Record<string, string> = {
  solid: "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:brightness-110",
  outline: "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground",
  ghost: "text-primary hover:bg-primary/10",
  gradient:
    "bg-linear-to-r from-primary to-[hsl(350_78%_62%)] text-primary-foreground shadow-xl shadow-primary/30 hover:brightness-110",
};
const BTN_SIZE: Record<string, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3",
  lg: "px-8 py-4 text-lg",
};
function Btn({
  text,
  link,
  variant = "solid",
  size = "md",
  icon,
  newTab,
}: {
  text?: string;
  link?: string;
  variant?: string;
  size?: string;
  icon?: string;
  newTab?: boolean;
}) {
  if (!text) return null;
  return (
    <SmartLink
      href={link}
      newTab={newTab}
      className={`inline-flex items-center gap-2 rounded-full font-semibold transition ${BTN[variant] ?? BTN["solid"]} ${BTN_SIZE[size] ?? BTN_SIZE["md"]}`}
    >
      <Icon name={icon} className="h-4 w-4" />
      {text}
    </SmartLink>
  );
}
const Placeholder = ({
  children,
  className = "h-48",
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={`grid place-items-center rounded-3xl border-2 border-dashed border-border bg-muted/40 text-sm text-muted-foreground ${className}`}
  >
    {children}
  </div>
);

const HEAD_SIZE: Record<string, string> = {
  small: "text-xl",
  medium: "text-2xl @3xl:text-3xl",
  large: "text-3xl @3xl:text-4xl",
  xl: "text-4xl @3xl:text-5xl",
  xxl: "text-5xl @3xl:text-6xl",
};

function Accordion({ items, openFirst }: { items: string[][]; openFirst: boolean }) {
  const [open, setOpen] = useState<number | null>(openFirst ? 0 : null);
  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {items.map(([q, a], i) => (
        <div key={i}>
          <button
            type="button"
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold"
          >
            {q}
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition ${open === i ? "rotate-180" : ""}`}
            />
          </button>
          {open === i && <p className="px-5 pb-5 text-muted-foreground">{a}</p>}
        </div>
      ))}
    </div>
  );
}
function Tabs({ items, style }: { items: string[][]; style?: string }) {
  const [t, setT] = useState(0);
  return (
    <div>
      <div
        className={`flex flex-wrap gap-2 ${style === "underline" ? "border-b border-border" : ""}`}
      >
        {items.map(([title], i) => (
          <button
            key={i}
            type="button"
            onClick={() => setT(i)}
            className={
              style === "underline"
                ? `-mb-px border-b-2 px-4 py-2 font-medium ${t === i ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`
                : `rounded-full px-4 py-2 text-sm font-semibold ${t === i ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/70"}`
            }
          >
            {title}
          </button>
        ))}
      </div>
      <p className="mt-4 leading-relaxed text-muted-foreground">{items[t]?.[1]}</p>
    </div>
  );
}
function Countdown({ date, label, expired }: { date?: string; label?: string; expired?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const end = date ? new Date(date).getTime() : NaN;
  if (!date || Number.isNaN(end))
    return <Placeholder className="h-28">Pick an end date</Placeholder>;
  const left = Math.max(0, end - (now ?? end));
  if (now !== null && left === 0)
    return <p className="text-center text-2xl font-bold">{expired}</p>;
  const parts = [
    ["Days", Math.floor(left / 864e5)],
    ["Hours", Math.floor(left / 36e5) % 24],
    ["Minutes", Math.floor(left / 6e4) % 60],
    ["Seconds", Math.floor(left / 1e3) % 60],
  ] as const;
  return (
    <div className="text-center">
      {label && (
        <p className="mb-4 font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {parts.map(([n, v]) => (
          <div key={n} className="min-w-20 rounded-2xl bg-foreground px-4 py-3 text-background">
            <p className="text-3xl font-bold tabular-nums">
              {now === null ? "--" : String(v).padStart(2, "0")}
            </p>
            <p className="text-xs opacity-70">{n}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
function LeadForm({ p }: { p: Record<string, string> }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const f =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-hidden focus:border-primary";
  if (state === "done")
    return (
      <div className="rounded-2xl bg-primary/10 p-6 text-center font-semibold text-primary">
        {p["success"]}
      </div>
    );
  return (
    <form
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        const v = (k: string) => String(d.get(k) ?? "").trim();
        if (!v("name") || !/^\S+@\S+\.\S+$/.test(v("email")) || v("message").length < 10) {
          setErr("Please add your name, a valid email and a message of at least 10 characters.");
          setState("error");
          return;
        }
        setState("sending");
        try {
          await sendLead({
            name: v("name"),
            email: v("email"),
            phone: v("phone"),
            company: v("company"),
            message: v("message"),
          });
          setState("done");
        } catch (x) {
          setErr(x instanceof Error ? x.message : "Could not send.");
          setState("error");
        }
      }}
    >
      {p["title"] && <h3 className="text-2xl font-bold">{p["title"]}</h3>}
      <input
        name="name"
        aria-label="Your name"
        placeholder="Your name *"
        className={f}
        maxLength={100}
      />
      <input
        name="email"
        type="email"
        aria-label="Email"
        placeholder="Email *"
        className={f}
        maxLength={255}
      />
      {p["showPhone"] === "yes" && (
        <input name="phone" aria-label="Phone" placeholder="Phone" className={f} maxLength={30} />
      )}
      {p["showCompany"] === "yes" && (
        <input
          name="company"
          aria-label="Company"
          placeholder="Company"
          className={f}
          maxLength={100}
        />
      )}
      <textarea
        name="message"
        aria-label="Message"
        placeholder="How can we help? *"
        className={`${f} min-h-28`}
        maxLength={2000}
      />
      {state === "error" && <p className="text-sm text-destructive">{err}</p>}
      <button
        disabled={state === "sending"}
        className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {state === "sending" ? "Sending..." : p["buttonText"]}
      </button>
    </form>
  );
}
function Posts({ p }: { p: Record<string, string> }) {
  const { data = [], isLoading } = useBlogPosts();
  const tag = (p["tag"] ?? "").trim().toLowerCase();
  const list = data
    .filter((x) => !tag || x.tags?.some((t) => t.toLowerCase() === tag))
    .slice(0, Math.max(1, Number(p["count"] || 3)));
  if (isLoading) return <Placeholder className="h-40">Loading posts…</Placeholder>;
  if (!list.length) return <Placeholder className="h-40">No blog posts yet</Placeholder>;
  return (
    <div className="bld-grid grid gap-6" style={{ ["--cols" as string]: p["cols"] || "3" }}>
      {list.map((post) => (
        <Link
          key={post.id}
          href={`/blog/${post.slug}`}
          className="group overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
        >
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt=""
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
          ) : (
            <div className="aspect-video bg-linear-to-br from-primary/20 to-primary/5" />
          )}
          <div className="p-5">
            <p className="text-xs font-semibold text-primary uppercase">
              {post.tags?.[0] ?? "Article"}
            </p>
            <h3 className="mt-1 text-lg font-bold group-hover:text-primary">{post.title}</h3>
            {p["showExcerpt"] !== "no" && (
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}

function Widget({
  block,
  renderChildren,
}: {
  block: Block;
  renderChildren: (b: Block) => ReactNode;
}) {
  const p = block.props;
  switch (block.type) {
    case "container": {
      const dir = p["direction"] ?? "grid";
      const va =
        { stretch: "stretch", start: "start", center: "center", end: "end" }[
          p["valign"] ?? "stretch"
        ] ?? "stretch";
      const jc =
        { start: "flex-start", center: "center", end: "flex-end", between: "space-between" }[
          p["justify"] ?? "start"
        ] ?? "flex-start";
      return (
        <div
          className={`bld-inner ${dir === "grid" ? "bld-grid grid" : dir === "row" ? "flex flex-wrap" : "flex flex-col"} ${p["width"] === "full" ? "" : "bld-boxed"}`}
          style={{
            ["--cols" as string]: p["columns"] || "1",
            gap: `${Number(p["gap"] ?? 24)}px`,
            alignItems: va,
            ...(dir === "row" ? { justifyContent: jc } : {}),
          }}
        >
          {renderChildren(block)}
        </div>
      );
    }
    case "spacer":
      return <div style={{ height: `${Number(p["size"] || 48)}px` }} />;
    case "divider":
      return (
        <hr
          className="mx-auto border-0 border-t-current text-border"
          style={{
            borderTopStyle: (p["style"] || "solid") as "solid",
            borderTopWidth: `${Number(p["weight"] || 1)}px`,
            width: `${Number(p["width"] || 100)}%`,
          }}
        />
      );
    case "heading": {
      const Tag = (
        ["h1", "h2", "h3", "h4", "h5", "h6", "p"].includes(p["tag"] ?? "") ? p["tag"] : "h2"
      ) as "h2";
      const el = (
        <Tag
          className={`font-bold tracking-tight whitespace-pre-line ${HEAD_SIZE[p["size"] ?? "large"] ?? HEAD_SIZE["large"]} ${alignCls(p["align"])}`}
        >
          {p["text"]}
        </Tag>
      );
      return p["link"] ? (
        <SmartLink href={p["link"]} className="hover:text-primary">
          {el}
        </SmartLink>
      ) : (
        el
      );
    }
    case "text":
      return (
        <div
          className={`bld-prose space-y-4 text-lg leading-relaxed text-muted-foreground ${alignCls(p["align"])} ${p["dropCap"] === "yes" ? "bld-dropcap" : ""}`}
        >
          <ArticleContent content={p["text"] ?? ""} />
        </div>
      );
    case "image": {
      if (!p["src"]) return <Placeholder>Add an image link</Placeholder>;
      const img = (
        <img
          src={p["src"]}
          alt={p["alt"] ?? ""}
          loading="lazy"
          className="w-full"
          style={{
            objectFit: (p["fit"] || "cover") as "cover",
            ...(p["height"] ? { height: `${Number(p["height"])}px` } : {}),
          }}
        />
      );
      return (
        <figure>
          {p["link"] ? <SmartLink href={p["link"]}>{img}</SmartLink> : img}
          {p["caption"] && (
            <figcaption className="mt-2 text-center text-sm text-muted-foreground">
              {p["caption"]}
            </figcaption>
          )}
        </figure>
      );
    }
    case "button":
      return (
        <div className={`flex ${justify(p["align"])}`}>
          <Btn
            text={p["text"]}
            link={p["link"]}
            variant={p["variant"]}
            size={p["size"]}
            icon={p["icon"]}
            newTab={p["newTab"] === "yes"}
          />
        </div>
      );
    case "video": {
      const src = videoEmbed(p["url"] ?? "");
      return src ? (
        <div className="overflow-hidden rounded-3xl" style={{ aspectRatio: p["ratio"] || "16/9" }}>
          <iframe src={src} title="Video" className="h-full w-full" allowFullScreen />
        </div>
      ) : (
        <Placeholder className="aspect-video">Add a YouTube or Vimeo link</Placeholder>
      );
    }
    case "icon": {
      const i = (
        <span className="inline-grid place-items-center rounded-2xl bg-primary/10 p-4 text-primary">
          <Icon name={p["icon"]} size={Number(p["size"] || 48)} />
        </span>
      );
      return (
        <div className={`flex ${justify(p["align"])}`}>
          {p["link"] ? <SmartLink href={p["link"]}>{i}</SmartLink> : i}
        </div>
      );
    }
    case "html":
      return <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(p["code"] ?? "") }} />;
    case "hero": {
      const o = Math.max(0, Math.min(100, Number(p["overlay"] ?? 60))) / 100;
      return (
        <section className="relative overflow-hidden rounded-[2rem] bg-foreground px-6 py-24 text-background @3xl:py-32">
          {p["image"] ? (
            <>
              <img
                src={p["image"]}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-foreground" style={{ opacity: o }} />
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/.45),transparent_45%),radial-gradient(circle_at_80%_70%,hsl(var(--primary)/.25),transparent_45%)]" />
          )}
          <div className={`relative mx-auto max-w-4xl ${alignCls(p["align"])}`}>
            {p["eyebrow"] && (
              <span className="inline-block rounded-full border border-background/20 bg-background/10 px-4 py-1 text-sm font-medium">
                {p["eyebrow"]}
              </span>
            )}
            <h1 className="mt-5 text-4xl font-bold tracking-tight @3xl:text-6xl">{p["title"]}</h1>
            {p["subtitle"] && <p className="mt-5 text-lg opacity-80">{p["subtitle"]}</p>}
            <div className={`mt-8 flex flex-wrap gap-3 ${justify(p["align"])}`}>
              <Btn text={p["buttonText"]} link={p["buttonLink"]} variant="gradient" size="lg" />
              <Btn text={p["button2Text"]} link={p["button2Link"]} variant="outline" size="lg" />
            </div>
          </div>
        </section>
      );
    }
    case "cta": {
      const tone =
        p["tone"] === "dark"
          ? "bg-foreground text-background"
          : p["tone"] === "light"
            ? "border border-border bg-card text-foreground"
            : "bg-primary text-primary-foreground";
      return (
        <section className={`rounded-[2rem] px-6 py-16 text-center ${tone}`}>
          <h2 className="text-3xl font-bold @3xl:text-4xl">{p["title"]}</h2>
          {p["text"] && <p className="mx-auto mt-3 max-w-2xl opacity-80">{p["text"]}</p>}
          {p["buttonText"] && (
            <div className="mt-7 flex justify-center">
              <SmartLink
                href={p["buttonLink"] || "/"}
                className={`inline-flex items-center gap-2 rounded-full px-7 py-3 font-semibold ${p["tone"] === "light" ? "bg-primary text-primary-foreground" : "bg-background text-foreground"}`}
              >
                {p["buttonText"]}
                <ArrowRight className="h-4 w-4" />
              </SmartLink>
            </div>
          )}
        </section>
      );
    }
    case "columns":
      return (
        <div className="bld-grid grid gap-5" style={{ ["--cols" as string]: p["cols"] || "3" }}>
          {rows(p["items"]).map((r, i) => {
            const [ic, t, d] = r.length >= 3 ? r : ["", r[0], r[1]];
            return (
              <div
                key={i}
                className="rounded-3xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {ICON_MAP[ic ?? ""] && (
                  <span className="mb-4 inline-grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon name={ic} className="h-5 w-5" />
                  </span>
                )}
                <h3 className="text-xl font-semibold">{t}</h3>
                {d && <p className="mt-2 text-muted-foreground">{d}</p>}
              </div>
            );
          })}
        </div>
      );
    case "iconBox": {
      const body = (
        <div
          className={`flex gap-4 ${p["position"] === "left" ? "flex-row items-start" : `flex-col ${p["align"] === "center" ? "items-center" : p["align"] === "right" ? "items-end" : "items-start"}`} ${alignCls(p["align"])}`}
        >
          <span className="inline-grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Icon name={p["icon"]} className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h3 className="text-xl font-semibold">{p["title"]}</h3>
            <p className="mt-2 text-muted-foreground">{p["text"]}</p>
          </div>
        </div>
      );
      return p["link"] ? <SmartLink href={p["link"]}>{body}</SmartLink> : body;
    }
    case "imageBox":
      return (
        <SmartLink
          href={p["link"] || undefined}
          className="group block overflow-hidden rounded-3xl border border-border bg-card"
        >
          {p["src"] ? (
            <img
              src={p["src"]}
              alt=""
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="aspect-[4/3] bg-muted" />
          )}
          <div className="p-5">
            <h3 className="text-lg font-semibold">{p["title"]}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{p["text"]}</p>
          </div>
        </SmartLink>
      );
    case "iconList":
      return (
        <ul className={p["layout"] === "inline" ? "flex flex-wrap gap-x-6 gap-y-2" : "space-y-3"}>
          {(p["items"] ?? "")
            .split("\n")
            .filter(Boolean)
            .map((t, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon name={p["icon"]} className="h-3.5 w-3.5" />
                </span>
                <span>{t}</span>
              </li>
            ))}
        </ul>
      );
    case "counter":
      return (
        <div className={alignCls(p["align"])}>
          <p className="text-5xl font-extrabold tracking-tight">
            {p["prefix"]}
            {Number(p["number"] || 0).toLocaleString()}
            <span className="text-primary">{p["suffix"]}</span>
          </p>
          {p["title"] && <p className="mt-2 opacity-70">{p["title"]}</p>}
        </div>
      );
    case "progress":
      return (
        <div className="space-y-5">
          {rows(p["items"]).map(([l, v], i) => {
            const n = Math.max(0, Math.min(100, Number(v) || 0));
            return (
              <div key={i}>
                <div className="mb-2 flex justify-between text-sm font-semibold">
                  <span>{l}</span>
                  <span>{n}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-primary to-[hsl(350_78%_62%)]"
                    style={{ width: `${n}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      );
    case "testimonial":
      return (
        <figure className={alignCls(p["align"])}>
          <Quote
            className={`h-8 w-8 text-primary/40 ${p["align"] === "center" ? "mx-auto" : ""}`}
          />
          {Number(p["rating"]) > 0 && (
            <div className={`mt-3 flex gap-0.5 ${justify(p["align"])}`}>
              {Array.from({ length: Number(p["rating"]) }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current text-amber-400" />
              ))}
            </div>
          )}
          <blockquote className="mt-3 text-lg leading-relaxed">"{p["quote"]}"</blockquote>
          <figcaption className={`mt-5 flex items-center gap-3 ${justify(p["align"])}`}>
            {p["avatar"] ? (
              <img src={p["avatar"]} alt="" className="h-11 w-11 rounded-full object-cover" />
            ) : (
              <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/15 font-bold text-primary">
                {(p["name"] ?? "?").charAt(0)}
              </span>
            )}
            <span className="text-left">
              <span className="block font-semibold">{p["name"]}</span>
              <span className="block text-sm opacity-60">{p["role"]}</span>
            </span>
          </figcaption>
        </figure>
      );
    case "accordion":
      return <Accordion items={rows(p["items"])} openFirst={p["openFirst"] !== "no"} />;
    case "tabs":
      return <Tabs items={rows(p["items"])} style={p["style"]} />;
    case "alert": {
      const t = {
        info: [Info, "border-sky-300 bg-sky-50 text-sky-900"],
        success: [CheckCircle2, "border-emerald-300 bg-emerald-50 text-emerald-900"],
        warning: [AlertTriangle, "border-amber-300 bg-amber-50 text-amber-900"],
        danger: [XCircle, "border-red-300 bg-red-50 text-red-900"],
      }[p["tone"] ?? "info"] ?? [Info, ""];
      const I = t[0] as LucideIcon;
      return (
        <div className={`flex gap-3 rounded-2xl border p-4 ${t[1] as string}`}>
          <I className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">{p["title"]}</p>
            <p className="text-sm opacity-90">{p["text"]}</p>
          </div>
        </div>
      );
    }
    case "rating": {
      const max = Math.max(1, Math.min(10, Number(p["max"] || 5)));
      const v = Number(p["value"] || 0);
      return (
        <div className={`flex flex-wrap items-center gap-3 ${justify(p["align"])}`}>
          <div className="flex gap-0.5">
            {Array.from({ length: max }).map((_, i) => (
              <Star
                key={i}
                className={`h-5 w-5 ${i < Math.round(v) ? "fill-current text-amber-400" : "text-muted-foreground/40"}`}
              />
            ))}
          </div>
          {p["label"] && <span className="text-sm font-medium opacity-70">{p["label"]}</span>}
        </div>
      );
    }
    case "social": {
      const shape =
        p["shape"] === "square"
          ? "rounded-md"
          : p["shape"] === "rounded"
            ? "rounded-xl"
            : "rounded-full";
      return (
        <div className={`flex flex-wrap gap-2 ${justify(p["align"])}`}>
          {rows(p["items"]).map(([n, url], i) => {
            const I = SOCIAL[(n ?? "").toLowerCase()] ?? FaGlobe;
            return (
              <a
                key={i}
                href={url || "#"}
                target="_blank"
                rel="noreferrer"
                aria-label={n}
                className={`grid h-11 w-11 place-items-center bg-primary text-primary-foreground transition hover:-translate-y-0.5 hover:brightness-110 ${shape}`}
              >
                <I />
              </a>
            );
          })}
        </div>
      );
    }
    case "gallery": {
      const imgs = (p["images"] ?? "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      if (!imgs.length) return <Placeholder>Add image links, one per line</Placeholder>;
      return (
        <div
          className="bld-grid grid"
          style={{ ["--cols" as string]: p["cols"] || "3", gap: `${Number(p["gap"] ?? 12)}px` }}
        >
          {imgs.map((src, i) => (
            <a
              key={i}
              href={src}
              target="_blank"
              rel="noreferrer"
              className="group overflow-hidden rounded-2xl"
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                className="w-full object-cover transition duration-500 group-hover:scale-105"
                style={{ aspectRatio: p["ratio"] || "1/1" }}
              />
            </a>
          ))}
        </div>
      );
    }
    case "map":
      return (
        <iframe
          title="Map"
          loading="lazy"
          className="w-full rounded-3xl border-0"
          style={{ height: `${Number(p["height"] || 360)}px` }}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(p["address"] ?? "")}&z=${Number(p["zoom"] || 14)}&output=embed`}
        />
      );
    case "countdown":
      return <Countdown date={p["date"]} label={p["label"]} expired={p["expired"]} />;
    case "form":
      return <LeadForm p={p} />;
    case "posts":
      return <Posts p={p} />;
    case "logos": {
      const imgs = (p["images"] ?? "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      return (
        <div className="text-center">
          {p["title"] && (
            <p className="mb-6 text-sm font-semibold tracking-widest text-muted-foreground uppercase">
              {p["title"]}
            </p>
          )}
          {imgs.length ? (
            <div className="flex flex-wrap items-center justify-center gap-10">
              {imgs.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  loading="lazy"
                  className={`h-10 w-auto object-contain ${p["grayscale"] !== "no" ? "opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0" : ""}`}
                />
              ))}
            </div>
          ) : (
            <Placeholder className="h-20">Add logo image links</Placeholder>
          )}
        </div>
      );
    }
  }
}

/** One block with its scoped wrapper. `renderChildren` lets the editor wrap nested blocks. */
export function BlockNode({
  block,
  renderChildren,
}: {
  block: Block;
  renderChildren?: (b: Block) => ReactNode;
}) {
  const s = block.style ?? {};
  const render =
    renderChildren ??
    ((b: Block) => (b.children ?? []).map((c) => <BlockNode key={c.id} block={c} />));
  return (
    <div
      id={s["cssId"] || undefined}
      className={`bld b-${block.id} ${s["animation"] ? `bld-anim-${s["animation"]}` : ""} ${s["cssClass"] ?? ""}`}
    >
      <Widget block={block} renderChildren={render} />
    </div>
  );
}

const FONT: Record<string, string> = {
  sans: "var(--font-sans)",
  serif: "var(--font-serif)",
  mono: "var(--font-mono)",
};
export function pageVars(settings: PageSettings): React.CSSProperties {
  const c = settings.colors ?? {};
  return {
    ...(settings.background ? { background: settings.background } : {}),
    ...(settings.font ? { fontFamily: FONT[settings.font] } : {}),
    ["--bld-max" as string]:
      settings.contentWidth === "full" ? "100%" : `${Number(settings.maxWidth || 1200)}px`,
    ...(c.primary ? { ["--g-primary" as string]: c.primary } : {}),
    ...(c.secondary ? { ["--g-secondary" as string]: c.secondary } : {}),
    ...(c.text ? { ["--g-text" as string]: c.text, color: c.text } : {}),
    ...(c.accent ? { ["--g-accent" as string]: c.accent } : {}),
  };
}

/** Public renderer: the whole page tree plus its generated CSS. */
export function BlockList({ blocks, settings = {} }: { blocks: Block[]; settings?: PageSettings }) {
  return (
    <div className="bld-page" style={pageVars(settings)}>
      <style dangerouslySetInnerHTML={{ __html: treeCss(blocks) }} />
      <div
        className="bld-root"
        style={{ display: "flex", flexDirection: "column", gap: `${Number(settings.gap ?? 40)}px` }}
      >
        {blocks.map((b) => (
          <BlockNode key={b.id} block={b} />
        ))}
      </div>
    </div>
  );
}
