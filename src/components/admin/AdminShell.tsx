import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  LayoutDashboard,
  MessageCircle,
  FolderKanban,
  ShoppingBag,
  LayoutTemplate,
  Settings,
  Users,
  Trophy,
  Building2,
  ListChecks,
  FileText,
  CalendarDays,
  Wallet,
  Receipt,
  LifeBuoy,
  Megaphone,
  Mail,
  UserRound,
  Contact,
  Newspaper,
  ExternalLink,
  LogOut,
  Globe,
  ArrowRight,
  Grid3x3,
  Briefcase,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  PenLine,
  Plus,
  Sparkles,
  CircleDot,
  ArrowLeft,
  PanelTop,
  PanelBottom,
  Palette,
  Image,
  Search,
  Menu,
  X,
  type LucideIcon,
  ChevronDown,
  Bell,
  DatabaseBackup,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useClientAuth } from "@/hooks/use-client-auth";
import { WORKSPACE_HUB_URL, CRM_URL } from "@/lib/integrations";
import { projects as staticProjects } from "@/data/portfolio";
import { dailySeries, trend } from "@/lib/dashboard-stats";
import logo from "@/assets/logo-metaedge.webp";
import { Button } from "@/components/ui/button";
import type { EditorSection } from "@/components/builder/WebsiteEditor";

export type Section =
  | "overview"
  | "chats"
  | "pages"
  | "blog"
  | "careers"
  | "faqs"
  | "projects"
  | "products"
  | "settings"
  | "emails"
  | "submissions"
  | "leads"
  | "job-applicants"
  | "applicants"
  | "resumes"
  | "connection"
  | "notifications"
  | "backups";
const NAV: { section: Section; label: string; icon: LucideIcon }[] = [
  { section: "overview", label: "Dashboard", icon: LayoutDashboard },
  { section: "chats", label: "Live chat", icon: MessageCircle },
  { section: "notifications", label: "Notifications", icon: Bell },
  { section: "pages", label: "Website editor", icon: LayoutTemplate },
  { section: "blog", label: "Blog", icon: Newspaper },
  { section: "emails", label: "Email center", icon: Mail },
  { section: "leads", label: "Website Leads", icon: Contact },
  { section: "job-applicants", label: "Job Applicants", icon: Briefcase },
  { section: "applicants", label: "Applicants", icon: UserRound },
  { section: "resumes", label: "Resumes", icon: FileText },
  { section: "connection", label: "Website Connection", icon: Globe },
  { section: "backups", label: "Backups", icon: DatabaseBackup },
  { section: "careers", label: "Job Openings", icon: ListChecks },
  { section: "faqs", label: "FAQs", icon: HelpCircle },
  { section: "projects", label: "Portfolio", icon: FolderKanban },
  { section: "products", label: "Products", icon: ShoppingBag },
  { section: "settings", label: "Settings", icon: Settings },
];
const APPS: { group: string; href: string; items: { label: string; icon: LucideIcon; href?: string }[] }[] = [
  {
    group: "Workspace Hub",
    href: WORKSPACE_HUB_URL,
    items: [
      { label: "Employees", icon: Users },
      { label: "Recognition", icon: Trophy },
      { label: "Teams", icon: Building2 },
      { label: "Tasks", icon: ListChecks },
      { label: "Reports", icon: FileText },
      { label: "Leave", icon: CalendarDays },
      { label: "Payroll", icon: Wallet },
      { label: "Expenses", icon: Receipt },
      { label: "Tickets", icon: LifeBuoy },
      { label: "Announcements", icon: Megaphone },
      { label: "Email center", icon: Mail },
      { label: "Applicants", icon: UserRound },
    ],
  },
  {
    group: "CRM",
    href: CRM_URL,
    items: [
      { label: "Website Leads", icon: Contact, href: `${CRM_URL}/leads` },
      { label: "Job Applicants", icon: Briefcase, href: `${CRM_URL}/website` },
      { label: "Applicants", icon: UserRound, href: `${CRM_URL}/website` },
      { label: "Website Connection", icon: Globe, href: `${CRM_URL}/settings/website` },
      { label: "Newsletter", icon: Newspaper, href: `${CRM_URL}/contacts` },
      { label: "Clients", icon: Users, href: `${CRM_URL}/contacts` },
    ],
  },
];

const EDITOR_NAV: { section: EditorSection; label: string; icon: LucideIcon }[] = [
  { section: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { section: "pages", label: "Pages", icon: FileText },
  { section: "blogs", label: "Blogs", icon: Newspaper },
  { section: "header", label: "Header", icon: PanelTop },
  { section: "footer", label: "Footer", icon: PanelBottom },
  { section: "menu", label: "Menu", icon: ListChecks },
  { section: "styles", label: "Global styles", icon: Palette },
  { section: "media", label: "Media", icon: Image },
  { section: "seo", label: "SEO & redirects", icon: Search },
  { section: "users", label: "Editor users", icon: Users },
];
export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: (
    s: Section,
    go: (s: Section) => void,
    editor: EditorSection,
    goEditor: (s: EditorSection) => void,
  ) => ReactNode;
}) {
  const { logout } = useClientAuth();
  const [section, setSection] = useState<Section>("overview");
  const [editor, setEditor] = useState<EditorSection>("dashboard");
  const [apps, setApps] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [navQuery, setNavQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCollapsed(false);
        setMobileNav(true);
        setTimeout(() => searchRef.current?.focus(), 200);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("section");
    const normalized = requested === "submissions" ? "leads" : requested;
    if (NAV.some((item) => item.section === normalized)) setSection(normalized as Section);
  }, []);
  const editing = section === "pages";
  const go = (s: Section) => {
    setSection(s);
    setNavQuery("");
    setApps(false);
    setMobileNav(false);
    window.history.replaceState(null, "", s === "overview" ? "/admin" : `/admin?section=${s}`);
    window.scrollTo({ top: 0 });
  };
  const goEditor = (s: EditorSection) => {
    setEditor(s);
    setNavQuery("");
    setMobileNav(false);
    window.scrollTo({ top: 0 });
  };
  const activeLabel = editing
    ? (EDITOR_NAV.find((n) => n.section === editor)?.label ?? "Website editor")
    : (NAV.find((n) => n.section === section)?.label ?? "Dashboard");
  const initials = (email || "A").slice(0, 2).toUpperCase();
  const q = navQuery.trim().toLowerCase();
  const filteredNav = NAV.filter((n) => !q || n.label.toLowerCase().includes(q));
  const filteredEditorNav = EDITOR_NAV.filter((n) => !q || n.label.toLowerCase().includes(q));
  return (
    <div className="flex min-h-screen w-full bg-muted/40 text-foreground">
      {mobileNav && (
        <div
          className="fixed inset-0 z-40 bg-foreground/35 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileNav(false)}
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-50 h-screen shrink-0 p-3 transition-[width,transform] duration-300 ease-[cubic-bezier(.22,1,.36,1)] lg:sticky lg:top-0 ${mobileNav ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} ${collapsed ? "w-[288px] lg:w-[92px]" : "w-[288px]"}`}
      >
        <Button
          variant="ghost"
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="gs-toggle no-default-hover-elevate hidden lg:grid"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-300 ${collapsed ? "-rotate-90" : "rotate-90"}`}
          />
        </Button>
        <aside
          data-collapsed={collapsed ? "true" : "false"}
          className="gs-panel flex h-full w-full flex-col overflow-hidden"
        >
          <div className="gs-brand flex items-center gap-3 px-3.5 pb-3 pt-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-border/80 bg-background p-1 shadow-xs">
              <img src={logo} alt="MetaEdge Creatives" className="h-full w-full object-contain" />
            </div>
            <div className="gs-label min-w-0 leading-tight">
              <div className="truncate text-sm font-extrabold">MetaEdge Creatives</div>
              <div className="gs-muted text-[10px] font-semibold uppercase tracking-widest">
                {editing ? "Website editor" : "Admin portal"}
              </div>
            </div>
          </div>
          <div className="px-2.5 pb-2">
            <div
              className="gs-search"
              onClick={() => {
                if (collapsed) {
                  setCollapsed(false);
                  setTimeout(() => searchRef.current?.focus(), 220);
                }
              }}
            >
              <span className="gs-icon">
                <Search className="h-4 w-4" />
              </span>
              <input
                ref={searchRef}
                value={navQuery}
                onChange={(e) => setNavQuery(e.target.value)}
                placeholder="Search menu"
                aria-label="Search menu"
                className="gs-label min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
              />
              <kbd className="gs-label gs-kbd">⌘K</kbd>
            </div>
          </div>
          {editing && (
            <div className="px-2.5 pb-2">
              <Button
                variant="ghost"
                type="button"
                title="Back to admin"
                onClick={() => go("overview")}
                className="gs-item border border-border/80 bg-muted/50"
              >
                <span className="gs-icon">
                  <ArrowLeft className="h-4 w-4" />
                </span>
                <span className="gs-label">Back to admin</span>
              </Button>
            </div>
          )}
          {!collapsed && <div className="gs-heading px-3">{editing ? "Website editor" : "Administration"}</div>}
          <nav
            aria-label={editing ? "Website editor navigation" : "Admin navigation"}
            className="gs-scroll min-h-0 flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-2.5 pb-3"
          >
            {editing
              ? filteredEditorNav.map((n) => (
                  <Button
                    variant="ghost"
                    type="button"
                    key={n.section}
                    title={n.label}
                    data-active={editor === n.section ? "true" : "false"}
                    aria-current={editor === n.section ? "page" : undefined}
                    onClick={() => goEditor(n.section)}
                    className="gs-item no-default-hover-elevate no-default-active-elevate"
                  >
                    <span className="gs-icon">
                      <n.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="gs-label truncate">{n.label}</span>
                  </Button>
                ))
              : filteredNav.map((n) => (
                  <Button
                    variant="ghost"
                    type="button"
                    key={n.section}
                    title={n.label}
                    data-active={section === n.section ? "true" : "false"}
                    aria-current={section === n.section ? "page" : undefined}
                    onClick={() => go(n.section)}
                    className="gs-item no-default-hover-elevate no-default-active-elevate"
                  >
                    <span className="gs-icon">
                      <n.icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="gs-label truncate">{n.label}</span>
                  </Button>
                ))}
          </nav>
          <div className="gs-divider mx-3" />
          <div className="space-y-1 px-2.5 py-3">
            <a href="/" target="_blank" rel="noreferrer" title="View website" className="gs-item no-default-hover-elevate no-default-active-elevate">
              <span className="gs-icon">
                <ExternalLink className="h-[17px] w-[17px]" />
              </span>
              <span className="gs-label">View website</span>
            </a>
            <Button
              variant="ghost"
              type="button"
              title="Sign out"
              onClick={() =>
                void logout().then(() => {
                  window.location.href = "/";
                })
              }
              className="gs-item no-default-hover-elevate no-default-active-elevate"
            >
              <span className="gs-icon">
                <LogOut className="h-[17px] w-[17px]" />
              </span>
              <span className="gs-label">Sign out</span>
            </Button>
          </div>
        </aside>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 mx-3 mt-3 flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-3 portal-gloss md:mx-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle navigation"
              className="shrink-0 lg:hidden"
              onClick={() => setMobileNav(!mobileNav)}
            >
              {mobileNav ? <X /> : <Menu />}
            </Button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold sm:text-base">
                  MetaEdge Creatives Admin Portal
                </span>
                <span className="hidden rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary sm:inline-flex">
                  {activeLabel}
                </span>
              </div>
            </div>
          </div>
          <div className="hidden shrink-0 items-center gap-1 rounded-lg border border-border bg-muted/60 p-1 2xl:flex">
            <Button
              variant="ghost"
              type="button"
              onClick={() => go("overview")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${!editing ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
            >
              Administration
            </Button>
            <Button
              variant="ghost"
              type="button"
              onClick={() => go("pages")}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${editing ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`}
            >
              Website editor
            </Button>
          </div>
          <div className="relative flex shrink-0 items-center gap-1.5">
            <DropdownMenu open={apps} onOpenChange={setApps}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Apps"
                  title="Workspace Hub & CRM"
                  className="h-9 gap-2"
                >
                  <Grid3x3 className="h-4 w-4 text-primary" />
                  <span className="hidden sm:inline">Apps</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                {APPS.map((g) => (
                  <div key={g.group}>
                    <DropdownMenuLabel>{g.group}</DropdownMenuLabel>
                    {g.items.map((i) => (
                      <DropdownMenuItem key={i.label} asChild>
                        <a
                          href={
                            i.href ?? (g.group === "CRM" ? `${g.href}/contacts` : g.href)
                          }
                          target="_blank"
                          rel="noreferrer"
                        >
                          <i.icon className="h-4 w-4" />
                          {i.label}
                          <ExternalLink className="ml-auto h-3 w-3" />
                        </a>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              asChild
              variant="outline"
              size="sm"
              title="View website"
              className="hidden h-9 gap-2 rounded-full px-3 md:inline-flex"
            >
              <a href="/" target="_blank" rel="noreferrer">
                <Globe className="h-4 w-4 text-primary" />
                <span>Live site</span>
              </a>
            </Button>
            <Button
              variant={section === "settings" ? "secondary" : "ghost"}
              size="icon"
              aria-label="Settings"
              title="Settings"
              className="rounded-full"
              onClick={() => go("settings")}
            >
              <Settings className="h-4 w-4" />
            </Button>
            <div
              className="hidden items-center gap-2 rounded-full border border-border bg-muted/40 py-1 pl-1 pr-3 md:flex"
              title={email}
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                {initials}
              </span>
              <span className="max-w-[120px] truncate text-xs font-medium text-muted-foreground">
                {email}
              </span>
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 md:p-6 lg:p-7" onClick={() => apps && setApps(false)}>
          {children(section, go, editor, goEditor)}
        </main>
      </div>
    </div>
  );
}

const since = (days: number) => new Date(Date.now() - days * 864e5).toISOString();
const PIE = [
  "hsl(var(--viz-1))",
  "hsl(var(--viz-2))",
  "hsl(var(--viz-3))",
  "hsl(var(--viz-4))",
  "hsl(var(--viz-5))",
];
const card = "rounded-2xl p-5 portal-gloss";

function Spark({ data }: { data: { count: number }[] }) {
  return (
    <div className="h-12 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="sp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="count"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fill="url(#sp)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Overview({ go }: { go: (s: Section) => void }) {
  const q = useQuery({
    queryKey: ["admin_overview"],
    refetchInterval: 30000,
    queryFn: async () => {
      const [convs, msgs, posts, jobs, pages, projects, products] = await Promise.all([
        supabase
          .from("chat_conversations")
          .select("id, visitor_name, visitor_email, status, created_at, last_message_at")
          .gte("created_at", since(30))
          .order("created_at", { ascending: false })
          .limit(1000),
        supabase
          .from("chat_messages")
          .select("created_at, sender")
          .gte("created_at", since(30))
          .limit(5000),
        supabase.from("blog_posts").select("id, title, published, published_at, updated_at"),
        supabase.from("careers").select("id, title, published, created_at"),
        supabase.from("builder_pages").select("id, title, published, updated_at"),
        supabase.from("portfolio_projects").select("category"),
        supabase.from("products").select("id", { count: "exact", head: true }),
      ]);
      const open = await supabase
        .from("chat_conversations")
        .select("id", { count: "exact", head: true })
        .eq("status", "open");
      return {
        convs: convs.data ?? [],
        msgs: msgs.data ?? [],
        posts: posts.data ?? [],
        jobs: jobs.data ?? [],
        pages: pages.data ?? [],
        projects: projects.data ?? [],
        products: products.count ?? 0,
        open: open.count ?? 0,
      };
    },
  });
  const d = q.data;
  const conv30 = useMemo(
    () =>
      dailySeries(
        (d?.convs ?? []).map((c) => c.created_at),
        30,
      ),
    [d],
  );
  const msg30 = useMemo(
    () =>
      dailySeries(
        (d?.msgs ?? []).map((m) => m.created_at),
        30,
      ),
    [d],
  );
  const activity = useMemo(() => {
    const c = dailySeries(
        (d?.convs ?? []).map((x) => x.created_at),
        14,
      ),
      v = dailySeries(
        (d?.msgs ?? []).filter((m) => m.sender !== "admin").map((m) => m.created_at),
        14,
      ),
      a = dailySeries(
        (d?.msgs ?? []).filter((m) => m.sender === "admin").map((m) => m.created_at),
        14,
      );
    return c.map((x, i) => ({
      label: x.label,
      Chats: x.count,
      "Visitor messages": v[i]?.count ?? 0,
      "Team replies": a[i]?.count ?? 0,
    }));
  }, [d]);
  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    [
      ...staticProjects.map((p) => p.category),
      ...(d?.projects ?? []).map((p) => p.category),
    ].forEach((c) => m.set(c, (m.get(c) ?? 0) + 1));
    return [...m.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [d]);
  const livePosts = d?.posts.filter((p) => p.published).length ?? 0,
    liveJobs = d?.jobs.filter((j) => j.published).length ?? 0,
    livePages = d?.pages.filter((p) => p.published).length ?? 0;
  const mix = [
    { name: "Articles", value: d?.posts.length ?? 0 },
    { name: "Jobs", value: d?.jobs.length ?? 0 },
    { name: "Pages", value: d?.pages.length ?? 0 },
    { name: "Products", value: d?.products ?? 0 },
  ].filter((x) => x.value > 0);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const recent = useMemo(
    () =>
      [
        ...(d?.posts ?? []).map((p) => ({
          t: p.updated_at ?? p.published_at ?? "",
          label: p.title,
          kind: "Article",
          live: p.published,
          s: "blog" as Section,
        })),
        ...(d?.jobs ?? []).map((j) => ({
          t: j.created_at,
          label: j.title,
          kind: "Job",
          live: j.published,
          s: "careers" as Section,
        })),
        ...(d?.pages ?? []).map((p) => ({
          t: p.updated_at,
          label: p.title,
          kind: "Page",
          live: p.published,
          s: "pages" as Section,
        })),
      ]
        .sort((a, b) => (a.t < b.t ? 1 : -1))
        .slice(0, 6),
    [d],
  );

  const kpis: {
    label: string;
    value: number | string;
    sub: string;
    icon: LucideIcon;
    series?: typeof conv30;
    s: Section;
  }[] = [
    {
      label: "Conversations",
      value: conv30.reduce((n, x) => n + x.count, 0),
      sub: "last 30 days",
      icon: MessageCircle,
      series: conv30,
      s: "chats",
    },
    {
      label: "Chat messages",
      value: msg30.reduce((n, x) => n + x.count, 0),
      sub: "last 30 days",
      icon: Sparkles,
      series: msg30,
      s: "chats",
    },
    {
      label: "Blog articles",
      value: livePosts,
      sub: `${(d?.posts.length ?? 0) - livePosts} drafts`,
      icon: Newspaper,
      s: "blog",
    },
    {
      label: "Open positions",
      value: liveJobs,
      sub: `${(d?.jobs.length ?? 0) - liveJobs} hidden`,
      icon: Briefcase,
      s: "careers",
    },
    {
      label: "Website pages",
      value: livePages,
      sub: `${(d?.pages.length ?? 0) - livePages} drafts`,
      icon: LayoutTemplate,
      s: "pages",
    },
    {
      label: "Portfolio",
      value: staticProjects.length + (d?.projects.length ?? 0),
      sub: "case studies",
      icon: FolderKanban,
      s: "projects",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="border-b border-border pb-7">
        <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h2 className="mt-1 text-3xl font-bold md:text-4xl">{greet}, MetaEdge Creatives 👋</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              {d
                ? d.open > 0
                  ? `${d.open} live chat${d.open === 1 ? " is" : "s are"} waiting for a reply.`
                  : "All chats are answered. Nice work!"
                : "Loading your workspace…"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["Write article", PenLine, "blog"],
                ["Post a job", Plus, "careers"],
                ["New page", LayoutTemplate, "pages"],
                ["Open chats", MessageCircle, "chats"],
              ] as const
            ).map(([l, I, s]) => (
              <Button key={l} variant="outline" onClick={() => go(s)} className="gap-2">
                <I className="h-4 w-4" />
                {l}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {kpis.map((k) => {
          const tr = k.series ? trend(k.series) : null;
          return (
            <Button
              variant="ghost"
              key={k.label}
              onClick={() => go(k.s)}
              className={`${card} h-auto whitespace-normal group flex flex-col justify-start text-left transition hover:-translate-y-0.5 hover:shadow-lg`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <k.icon className="h-5 w-5" />
                </span>
                {tr !== null && (
                  <span
                    className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${tr >= 0 ? "bg-emerald-500/15 text-emerald-700" : "bg-red-500/10 text-red-600"}`}
                  >
                    {tr >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {Math.abs(tr)}%
                  </span>
                )}
              </div>
              <p className="mt-4 text-3xl font-bold tracking-tight">
                {q.isLoading ? "–" : k.value}
              </p>
              <p className="text-sm font-medium">{k.label}</p>
              <p className="text-xs text-muted-foreground">{k.sub}</p>
              {k.series && (
                <div className="-mx-1 mt-auto w-full pt-2">
                  <Spark data={k.series} />
                </div>
              )}
            </Button>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className={`${card} xl:col-span-2`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">Live chat activity</p>
              <p className="text-xs text-muted-foreground">Last 14 days</p>
            </div>
            <div className="flex gap-3 text-xs">
              {[
                ["Chats", PIE[0]],
                ["Visitor messages", PIE[1]],
                ["Team replies", PIE[2]],
              ].map(([l, c]) => (
                <span key={l} className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />
                  {l}
                </span>
              ))}
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={activity} margin={{ left: -20, right: 8 }}>
                <defs>
                  {PIE.slice(0, 3).map((c, i) => (
                    <linearGradient key={i} id={`ag${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={c} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 14,
                    border: "1px solid hsl(var(--border))",
                    background: "hsl(var(--popover))",
                    fontSize: 12,
                  }}
                />
                {["Chats", "Visitor messages", "Team replies"].map((k, i) => (
                  <Area
                    key={k}
                    type="monotone"
                    dataKey={k}
                    stroke={PIE[i]}
                    strokeWidth={2.5}
                    fill={`url(#ag${i})`}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={card}>
          <p className="font-semibold">Website content</p>
          <p className="text-xs text-muted-foreground">Everything you publish from here</p>
          <div className="relative mx-auto h-52 w-52">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={
                    mix.length
                      ? mix.map((m, i) => ({ ...m, fill: PIE[i % PIE.length] }))
                      : [{ name: "None", value: 1, fill: "hsl(var(--muted))" }]
                  }
                  dataKey="value"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(mix.length ? mix : [{ name: "None", value: 1 }]).map((m, i) => (
                    <Cell
                      key={m.name}
                      fill={mix.length ? PIE[i % PIE.length] : "hsl(var(--muted))"}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 14, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-3xl font-bold">{mix.reduce((n, x) => n + x.value, 0)}</p>
                <p className="text-xs text-muted-foreground">items</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {mix.map((m, i) => (
              <div
                key={m.name}
                className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2 text-sm"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: PIE[i % PIE.length] }}
                />
                <span className="flex-1">{m.name}</span>
                <b>{m.value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className={card}>
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Recent conversations</p>
            <Button
              variant="ghost"
              onClick={() => go("chats")}
              className="flex items-center gap-1 text-xs font-semibold text-primary"
            >
              Open inbox
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="space-y-1">
            {(d?.convs ?? []).slice(0, 6).map((c) => (
              <Button
                variant="ghost"
                key={c.id}
                onClick={() => go("chats")}
                className="flex h-auto w-full items-center gap-3 whitespace-normal rounded-2xl p-2 text-left hover:bg-muted"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 font-bold text-primary">
                  {(c.visitor_name || "?").charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{c.visitor_name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {c.visitor_email}
                  </span>
                </span>
                <span className="text-right text-[11px] text-muted-foreground">
                  {new Date(c.last_message_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                  {c.status === "open" && (
                    <CircleDot className="ml-auto mt-1 h-3 w-3 text-emerald-500" />
                  )}
                </span>
              </Button>
            ))}
            {d && d.convs.length === 0 && (
              <p className="rounded-2xl bg-muted/50 p-6 text-center text-sm text-muted-foreground">
                No chats in the last 30 days.
              </p>
            )}
          </div>
        </div>
        <div className={card}>
          <p className="font-semibold">Portfolio by category</p>
          <p className="mb-3 text-xs text-muted-foreground">Case studies on your website</p>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={byCat} layout="vertical" margin={{ left: 10, right: 16 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  contentStyle={{ borderRadius: 14, fontSize: 12 }}
                />
                <Bar
                  dataKey="value"
                  name="Projects"
                  radius={[0, 8, 8, 0]}
                  fill="hsl(var(--primary))"
                  barSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className={card}>
          <p className="mb-3 font-semibold">Latest content updates</p>
          <div className="space-y-2">
            {recent.map((r, i) => (
              <Button
                variant="ghost"
                key={i}
                onClick={() => go(r.s)}
                className="flex h-auto w-full items-center gap-3 whitespace-normal rounded-2xl border border-border p-3 text-left hover:bg-muted"
              >
                <span className="rounded-lg bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary uppercase">
                  {r.kind}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{r.label}</span>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${r.live ? "bg-emerald-500" : "bg-muted-foreground/40"}`}
                  title={r.live ? "Live" : "Draft"}
                />
              </Button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a
              href={WORKSPACE_HUB_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-2xl bg-muted/70 p-3 text-sm font-semibold hover:bg-muted"
            >
              Workspace Hub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={CRM_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-2xl bg-muted/70 p-3 text-sm font-semibold hover:bg-muted"
            >
              CRM leads
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
