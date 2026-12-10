import { usePageCatalog } from "@/hooks/use-page-catalog";
import ImagePicker from "@/components/editor/ImagePicker";
import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  GripVertical,
  Image,
  LayoutDashboard,
  Newspaper,
  Plus,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useWebsiteConfig } from "@/hooks/use-website-config";
import {
  defaultWebsiteConfig,
  mergeWebsiteConfig,
  reorderMenu,
  safeWebsiteLink,
  sitePages,
  validateRedirect,
  type WebsiteConfig,
  type WebsiteMenu,
  type WebsiteMenuItem,
} from "@/lib/website-config";
import { listEditorUsers } from "@/lib/editor-users.functions";
import PageBuilder from "./PageBuilder";
import { BlogManager } from "@/components/admin/ContentManagers";

export type EditorSection =
  | "dashboard"
  | "pages"
  | "blogs"
  | "header"
  | "footer"
  | "menu"
  | "styles"
  | "media"
  | "seo"
  | "users";
const titles: Record<EditorSection, string> = {
  dashboard: "Dashboard",
  pages: "Pages",
  blogs: "Blogs",
  header: "Header",
  footer: "Footer",
  menu: "Menus",
  styles: "Global styles",
  media: "Media",
  seo: "SEO & redirects",
  users: "Editor users",
};
const field =
  "w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/10";
const formPanel = "rounded-2xl p-5 portal-gloss md:p-7";
const L = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="grid gap-2 text-xs font-medium text-muted-foreground">
    {label}
    {children}
  </label>
);

export default function WebsiteEditor({
  section,
  go,
}: {
  section: EditorSection;
  go: (s: EditorSection) => void;
}) {
  const q = useWebsiteConfig();
  const [draft, setDraft] = useState<WebsiteConfig>(defaultWebsiteConfig);
  const [notice, setNotice] = useState("");
  const qc = useQueryClient();
  useEffect(() => {
    if (q.data) setDraft(mergeWebsiteConfig(q.data));
  }, [q.data]);
  useEffect(() => setNotice(""), [section]);
  const save = useMutation({
    mutationFn: async () => {
      if (draft.header.logo && !safeWebsiteLink(draft.header.logo))
        throw new Error("Use an https image link.");
      if (draft.footer.logo && !safeWebsiteLink(draft.footer.logo))
        throw new Error("Use a valid footer image address.");
      if (draft.header.buttonText && !safeWebsiteLink(draft.header.buttonLink))
        throw new Error("Enter a valid button link.");
      if (
        Object.values(draft.footer.socials).some(
          (link) => link && !/^https?:\/\/[^\s]+$/i.test(link),
        )
      )
        throw new Error("Use full https addresses for social links.");
      if (
        [draft.styles.primary, draft.styles.text, draft.styles.background].some(
          (color) => color && !/^#[0-9a-f]{6}$/i.test(color),
        )
      )
        throw new Error("Use six-digit hex colors.");
      for (const redirect of draft.seo.redirects) {
        const error = validateRedirect(
          redirect.from,
          redirect.to,
          draft.seo.redirects.filter((r) => r.id !== redirect.id),
        );
        if (error) throw new Error(error);
      }
      for (const items of Object.values(draft.menus))
        if (items?.some((i) => !i.name.trim() || !safeWebsiteLink(i.href)))
          throw new Error("Every menu item needs a name and a valid link.");
      const { error } = await supabase
        .from("site_settings")
        .upsert({
          key: "website_editor",
          enabled: true,
          value: draft as never,
          updated_at: new Date().toISOString(),
        });
      if (error) throw new Error("Could not publish your changes.");
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["website_config"] });
      setNotice("Published successfully");
    },
    onError: (e: Error) => setNotice(e.message),
  });
  const set = <K extends keyof WebsiteConfig>(key: K, value: WebsiteConfig[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  if (q.isLoading) return <p className="py-12 text-muted-foreground">Loading Website editor…</p>;
  if (q.isError)
    return (
      <p role="alert" className="text-destructive">
        Could not load website settings.{" "}
        <Button variant="outline" onClick={() => q.refetch()}>
          Retry
        </Button>
      </p>
    );
  return (
    <div className="website-workspace space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-primary">Website editor</p>
          <h1 className="text-3xl font-bold text-foreground">{titles[section]}</h1>
        </div>
        {["header", "footer", "styles", "menu", "seo", "media"].includes(section) && (
          <Button disabled={save.isPending} onClick={() => save.mutate()}>
            <Save />
            {save.isPending
              ? "Publishing…"
              : section === "menu"
                ? "Publish menu"
                : section === "seo"
                  ? "Save site SEO"
                  : "Publish"}
          </Button>
        )}
      </div>
      {notice && (
        <p
          role="status"
          className={`rounded-lg border border-border px-4 py-3 text-sm ${save.isError ? "text-destructive" : "text-primary"}`}
        >
          {notice}
        </p>
      )}
      {section === "dashboard" && <EditorDashboard go={go} />}
      {section === "pages" && <PageBuilder />}
      {section === "blogs" && <BlogManager />}
      {section === "header" && (
        <div className={`${formPanel} mx-auto max-w-3xl space-y-5`}>
          <h2 className="font-semibold">Header</h2>
          <ImagePicker
            label="Header logo"
            value={draft.header.logo}
            onChange={(logo) => set("header", { ...draft.header, logo })}
          />
          <L label="Logo image link">
            <input
              className={field}
              type="url"
              value={draft.header.logo}
              placeholder="Use the current MetaEdge Creatives logo"
              onChange={(e) => set("header", { ...draft.header, logo: e.target.value })}
            />
          </L>
          {draft.header.logo && (
            <img
              src={draft.header.logo}
              alt="Header logo preview"
              className="h-20 max-w-full object-contain"
            />
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <L label="Call-to-action text">
              <input
                className={field}
                value={draft.header.buttonText}
                onChange={(e) => set("header", { ...draft.header, buttonText: e.target.value })}
              />
            </L>
            <L label="Call-to-action link">
              <input
                className={field}
                value={draft.header.buttonLink}
                onChange={(e) => set("header", { ...draft.header, buttonLink: e.target.value })}
              />
            </L>
          </div>
          <label className="flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={draft.header.showAccounts}
              onChange={(e) => set("header", { ...draft.header, showAccounts: e.target.checked })}
            />
            Show account sign-in links
          </label>
          <Button variant="outline" onClick={() => go("menu")}>
            Edit header navigation
          </Button>
        </div>
      )}
      {section === "footer" && (
        <div className={`${formPanel} mx-auto max-w-3xl space-y-5`}>
          <h2 className="font-semibold">Footer</h2>
          <ImagePicker
            label="Footer logo"
            value={draft.footer.logo}
            onChange={(logo) => set("footer", { ...draft.footer, logo })}
          />
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.footer.showNewsletter}
              onChange={(e) => set("footer", { ...draft.footer, showNewsletter: e.target.checked })}
            />
            Show newsletter section
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                "email",
                "phone",
                "address",
                "servicesTitle",
                "companyTitle",
                "legalTitle",
                "newsletterTitle",
                "newsletterText",
                "newsletterButton",
              ] as const
            ).map((k) => (
              <L
                key={k}
                label={
                  {
                    email: "Contact email",
                    phone: "Contact phone",
                    address: "Contact address",
                    servicesTitle: "Services heading",
                    companyTitle: "Company heading",
                    legalTitle: "Legal heading",
                    newsletterTitle: "Newsletter title",
                    newsletterText: "Newsletter description",
                    newsletterButton: "Subscribe button text",
                  }[k]
                }
              >
                <input
                  className={field}
                  value={draft.footer[k]}
                  onChange={(e) => set("footer", { ...draft.footer, [k]: e.target.value })}
                />
              </L>
            ))}
          </div>
          <L label="About text">
            <textarea
              className={`${field} min-h-28`}
              value={draft.footer.about}
              onChange={(e) => set("footer", { ...draft.footer, about: e.target.value })}
            />
          </L>
          <L label="Copyright text">
            <input
              className={field}
              value={draft.footer.copyright}
              onChange={(e) => set("footer", { ...draft.footer, copyright: e.target.value })}
            />
          </L>
          {[
            "facebook",
            "instagram",
            "twitter",
            "tiktok",
            "linkedin",
            "youtube",
            "pinterest",
            "snapchat",
            "threads",
          ].map((k) => (
            <L
              key={k}
              label={`${k === "twitter" ? "X (Twitter)" : k.charAt(0).toUpperCase() + k.slice(1)} link`}
            >
              <input
                className={field}
                type="url"
                value={draft.footer.socials[k] ?? ""}
                onChange={(e) =>
                  set("footer", {
                    ...draft.footer,
                    socials: { ...draft.footer.socials, [k]: e.target.value },
                  })
                }
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  set("footer", { ...draft.footer, socials: { ...draft.footer.socials, [k]: "" } })
                }
              >
                <Trash2 />
                Remove icon
              </Button>
            </L>
          ))}
          <Button variant="outline" onClick={() => go("menu")}>
            Edit footer navigation
          </Button>
        </div>
      )}
      {section === "menu" && <Menus menus={draft.menus} change={(m) => set("menus", m)} />}
      {section === "styles" && (
        <div className={`${formPanel} mx-auto max-w-3xl space-y-7`}>
          <h2 className="font-semibold">Colors</h2>
          {(["primary", "text", "background"] as const).map((k) => (
            <L
              key={k}
              label={
                k === "primary" ? "Brand color" : k === "text" ? "Text color" : "Page background"
              }
            >
              <div className="flex gap-3">
                <input
                  aria-label={`${k} color swatch`}
                  type="color"
                  className="h-11 w-12 shrink-0 cursor-pointer rounded border border-border bg-background p-1"
                  value={
                    draft.styles[k] ||
                    (k === "primary" ? "#c41e3a" : k === "text" ? "#1f1f1f" : "#ffffff")
                  }
                  onChange={(e) => set("styles", { ...draft.styles, [k]: e.target.value })}
                />
                <input
                  aria-label={`${k} color`}
                  className={field}
                  placeholder="Site default"
                  value={draft.styles[k]}
                  onChange={(e) => set("styles", { ...draft.styles, [k]: e.target.value })}
                />
              </div>
            </L>
          ))}
          <h2 className="border-t border-border pt-5 font-semibold">Typography</h2>
          {(["headingFont", "bodyFont"] as const).map((k) => (
            <L key={k} label={k === "headingFont" ? "Heading font" : "Body font"}>
              <select
                className={field}
                value={draft.styles[k]}
                onChange={(e) => set("styles", { ...draft.styles, [k]: e.target.value })}
              >
                <option value="">Site default</option>
                <option>Plus Jakarta Sans</option>
                <option>Playfair Display</option>
                <option>Arial</option>
                <option>Georgia</option>
              </select>
            </L>
          ))}
          <div className="grid gap-5 sm:grid-cols-2">
            <L label="Base text size (px)">
              <input
                type="number"
                min="12"
                max="24"
                className={field}
                value={draft.styles.baseSize}
                onChange={(e) =>
                  set("styles", {
                    ...draft.styles,
                    baseSize: Math.min(24, Math.max(12, Number(e.target.value))),
                  })
                }
              />
            </L>
            <L label="Corner radius (px)">
              <input
                type="number"
                min="0"
                max="32"
                className={field}
                value={draft.styles.radius}
                onChange={(e) =>
                  set("styles", {
                    ...draft.styles,
                    radius: Math.min(32, Math.max(0, Number(e.target.value))),
                  })
                }
              />
            </L>
          </div>
          <Button variant="outline" onClick={() => set("styles", defaultWebsiteConfig.styles)}>
            Reset to site defaults
          </Button>
        </div>
      )}
      {section === "media" && <Media media={draft.media} change={(m) => set("media", m)} />}
      {section === "seo" && <Seo seo={draft.seo} change={(s) => set("seo", s)} />}
      {section === "users" && <EditorUsers />}
    </div>
  );
}
function EditorDashboard({ go }: { go: (s: EditorSection) => void }) {
  const q = useQuery({
    queryKey: ["editor_dashboard"],
    queryFn: async () => {
      const [pages, blogs] = await Promise.all([
        supabase.from("builder_pages").select("id", { count: "exact", head: true }),
        supabase.from("blog_posts").select("id", { count: "exact", head: true }),
      ]);
      if (pages.error || blogs.error) throw new Error("Could not load dashboard");
      return { pages: pages.count ?? 0, blogs: blogs.count ?? 0 };
    },
  });
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            { label: "Pages", value: q.data?.pages ?? "—", section: "pages", icon: FileText },
            {
              label: "Blog articles",
              value: q.data?.blogs ?? "—",
              section: "blogs",
              icon: Newspaper,
            },
            { label: "Site navigation", value: "6 menus", section: "menu", icon: Globe },
            {
              label: "Design system",
              value: "Global styles",
              section: "styles",
              icon: LayoutDashboard,
            },
          ] as const
        ).map((k) => (
          <Button
            variant="outline"
            key={k.label}
            onClick={() => go(k.section)}
            className="h-auto flex-col items-start gap-4 border-border bg-card p-6 text-left"
          >
            <k.icon className="text-primary" />
            <span className="text-2xl font-bold">{k.value}</span>
            <span className="text-muted-foreground">{k.label}</span>
          </Button>
        ))}
      </div>
      <section className="border-t border-border pt-7">
        <h2 className="mb-4 text-lg font-semibold">Website workspace</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              "pages",
              "blogs",
              "header",
              "footer",
              "menu",
              "styles",
              "media",
              "seo",
              "users",
            ] as EditorSection[]
          ).map((s) => (
            <Button
              key={s}
              variant="outline"
              className="justify-between bg-card py-4"
              onClick={() => go(s)}
            >
              {titles[s]}
              <ExternalLink />
            </Button>
          ))}
        </div>
      </section>
    </>
  );
}
const menuNames: Record<WebsiteMenu, string> = {
  header: "Header menu",
  services: "Header services drop-down",
  footerServices: "Footer — Services offered",
  footerCompany: "Footer — Important links",
  footerLegal: "Footer — Legal links",
  about: "Header about drop-down",
};
function defaultMenu(key: WebsiteMenu): WebsiteMenuItem[] {
  const pages =
    key === "about"
      ? sitePages.filter(([, u]) =>
          ["/about", "/about/testimonials", "/faqs", "/careers"].includes(u),
        )
      : key === "footerLegal"
        ? sitePages.filter(([, u]) =>
            ["/privacy-policy", "/terms-of-service", "/workspace-policy"].includes(u),
          )
        : key === "header"
          ? sitePages.filter(([, u]) => !u.startsWith("/services/"))
          : key === "footerCompany"
            ? sitePages.filter(([, u]) =>
                ["/about", "/portfolio", "/contact", "/blog", "/careers", "/faqs"].includes(u),
              )
            : sitePages.filter(([, u]) => u.startsWith("/services/"));
  return pages.map(([name, href], i) => ({ id: `${key}-${i}`, name, href, visible: true }));
}
function Menus({
  menus,
  change,
}: {
  menus: WebsiteConfig["menus"];
  change: (m: WebsiteConfig["menus"]) => void;
}) {
  const catalog = usePageCatalog();
  const [active, setActive] = useState<WebsiteMenu>("header");
  const [page, setPage] = useState("");
  const [drag, setDrag] = useState<number | null>(null);
  const items = menus[active] ?? defaultMenu(active);
  const update = (next: WebsiteMenuItem[]) => change({ ...menus, [active]: next });
  const patch = (i: number, p: Partial<WebsiteMenuItem>) =>
    update(items.map((item, n) => (n === i ? { ...item, ...p } : item)));
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav
        className="space-y-1 rounded-lg border border-border bg-card p-3"
        aria-label="Menu locations"
      >
        {(Object.keys(menuNames) as WebsiteMenu[]).map((k) => (
          <Button
            key={k}
            variant={active === k ? "secondary" : "ghost"}
            onClick={() => setActive(k)}
            className="h-auto w-full justify-start whitespace-normal py-3 text-left"
          >
            {menuNames[k]}
          </Button>
        ))}
      </nav>
      <div className={`${formPanel} space-y-5`}>
        <h2 className="font-semibold">{menuNames[active]}</h2>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Choose a page to add"
            className={`${field} flex-1`}
            value={page}
            onChange={(e) => setPage(e.target.value)}
          >
            <option value="">Choose a page to add…</option>
            {catalog.map((p) => (
              <option key={p.path} value={p.path}>
                {p.title}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            disabled={!page}
            onClick={() => {
              const found = catalog.find((p) => p.path === page);
              if (found)
                update([
                  ...items,
                  { id: crypto.randomUUID(), name: found.title, href: found.path, visible: true },
                ]);
              setPage("");
            }}
          >
            <Plus />
            Add page
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              update([
                ...items,
                { id: crypto.randomUUID(), name: "Custom link", href: "/contact", visible: true },
              ])
            }
          >
            <Plus />
            Custom link
          </Button>
        </div>
        <div className="space-y-3">
          {items.map((item, i) => (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (drag !== null) update(reorderMenu(items, drag, i));
                setDrag(null);
              }}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3"
            >
              <GripVertical className="h-4 w-4 cursor-grab text-muted-foreground" />
              <input
                aria-label={`Menu label ${i + 1}`}
                className={`${field} flex-[1_1_160px]`}
                value={item.name}
                onChange={(e) => patch(i, { name: e.target.value })}
              />
              <input
                aria-label={`Menu link ${i + 1}`}
                className={`${field} flex-[1_1_180px]`}
                value={item.href}
                onChange={(e) => patch(i, { href: e.target.value })}
              />
              <label className="flex items-center gap-1 text-xs">
                <input
                  type="checkbox"
                  checked={item.visible}
                  onChange={(e) => patch(i, { visible: e.target.checked })}
                />
                Show
              </label>
              <Button
                variant="ghost"
                size="icon"
                title="Move up"
                aria-label={`Move ${item.name} up`}
                disabled={i === 0}
                onClick={() => update(reorderMenu(items, i, i - 1))}
              >
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Move down"
                aria-label={`Move ${item.name} down`}
                disabled={i === items.length - 1}
                onClick={() => update(reorderMenu(items, i, i + 1))}
              >
                <ArrowDown />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Remove link"
                aria-label={`Remove ${item.name}`}
                onClick={() => update(items.filter((_, n) => n !== i))}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
        </div>
        <Button
          variant="ghost"
          onClick={() => {
            const next = { ...menus };
            delete next[active];
            change(next);
          }}
        >
          Reset to original links
        </Button>
      </div>
    </div>
  );
}
function Media({
  media,
  change,
}: {
  media: WebsiteConfig["media"];
  change: (m: WebsiteConfig["media"]) => void;
}) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  return (
    <>
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!/^https:\/\/[^\s]+$/i.test(url)) {
            setError("Use a full https image link.");
            return;
          }
          change([...media, { id: crypto.randomUUID(), name: name.trim(), url, alt: name.trim() }]);
          setName("");
          setUrl("");
          setError("");
        }}
      >
        <input
          aria-label="Media name"
          required
          className={`${field} flex-[1_1_160px]`}
          placeholder="Image name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          aria-label="Media URL"
          required
          type="url"
          className={`${field} flex-[2_1_240px]`}
          placeholder="https://…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button type="submit">
          <Plus />
          Add image link
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <label className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          className={field}
          aria-label="Search media"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search media…"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {media
          .filter((m) => m.name.toLowerCase().includes(search.toLowerCase()))
          .map((m) => (
            <article key={m.id} className="overflow-hidden rounded-lg border border-border bg-card">
              <img
                src={m.url}
                alt={m.alt}
                className="aspect-video w-full object-cover"
                loading="lazy"
              />
              <div className="space-y-3 p-4">
                <p className="font-semibold">{m.name}</p>
                <L label="Alternative text">
                  <input
                    className={field}
                    value={m.alt}
                    onChange={(e) =>
                      change(media.map((v) => (v.id === m.id ? { ...v, alt: e.target.value } : v)))
                    }
                  />
                </L>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => void navigator.clipboard.writeText(m.url)}
                    title="Copy image link"
                  >
                    <Copy />
                    Copy link
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${m.name}`}
                    onClick={() => change(media.filter((v) => v.id !== m.id))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </article>
          ))}
      </div>
      {media.length === 0 && (
        <div className="grid min-h-48 place-items-center border border-dashed border-border text-muted-foreground">
          <div className="text-center">
            <Image className="mx-auto mb-3 h-8 w-8" />
            <p>No saved media links</p>
          </div>
        </div>
      )}
    </>
  );
}
function Seo({
  seo,
  change,
}: {
  seo: WebsiteConfig["seo"];
  change: (s: WebsiteConfig["seo"]) => void;
}) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState<301 | 302>(301);
  const [error, setError] = useState("");
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className={`${formPanel} space-y-5`}>
        <h2 className="font-semibold">Google</h2>
        <L label="Google Search Console verification code">
          <input
            className={field}
            value={seo.verification}
            onChange={(e) => change({ ...seo, verification: e.target.value })}
          />
        </L>
        <div className="flex gap-3">
          <a
            className="text-sm text-primary underline"
            href="/sitemap.xml"
            target="_blank"
            rel="noreferrer"
          >
            View sitemap
          </a>
          <a
            className="text-sm text-primary underline"
            href="/robots.txt"
            target="_blank"
            rel="noreferrer"
          >
            View robots.txt
          </a>
        </div>
        <h2 className="border-t border-border pt-5 font-semibold">Robots.txt</h2>
        <L label="Blocked paths (one per line)">
          <textarea
            className={`${field} min-h-24`}
            value={seo.blockedPaths}
            onChange={(e) => change({ ...seo, blockedPaths: e.target.value })}
          />
        </L>
        <h2 className="border-t border-border pt-5 font-semibold">Business details</h2>
        {(["businessName", "phone", "address"] as const).map((k) => (
          <L
            key={k}
            label={k === "businessName" ? "Business name" : k === "phone" ? "Phone" : "Address"}
          >
            <input
              className={field}
              value={seo[k]}
              onChange={(e) => change({ ...seo, [k]: e.target.value })}
            />
          </L>
        ))}
      </div>
      <div className={`${formPanel} space-y-4`}>
        <h2 className="font-semibold">Add redirect</h2>
        <L label="Old address">
          <input
            className={field}
            placeholder="/old-page"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </L>
        <L label="New address">
          <input
            className={field}
            placeholder="/new-page or https://…"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </L>
        <L label="Type">
          <select
            className={field}
            value={status}
            onChange={(e) => setStatus(Number(e.target.value) === 302 ? 302 : 301)}
          >
            <option value={301}>301 Permanent</option>
            <option value={302}>302 Temporary</option>
          </select>
        </L>
        <Button
          className="w-full"
          onClick={() => {
            const err = validateRedirect(from.trim(), to.trim(), seo.redirects);
            if (err) {
              setError(err);
              return;
            }
            change({
              ...seo,
              redirects: [
                ...seo.redirects,
                { id: crypto.randomUUID(), from: from.trim(), to: to.trim(), status },
              ],
            });
            setFrom("");
            setTo("");
            setError("");
          }}
        >
          <Plus />
          Add redirect
        </Button>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {seo.redirects.map((r) => (
          <div className="flex items-center gap-2 border-t border-border pt-3 text-sm" key={r.id}>
            <span className="min-w-0 flex-1 break-all">
              {r.from} → {r.to}
            </span>
            <span className="text-xs text-muted-foreground">{r.status}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete redirect ${r.from}`}
              onClick={() =>
                change({ ...seo, redirects: seo.redirects.filter((x) => x.id !== r.id) })
              }
            >
              <Trash2 />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
function EditorUsers() {
  const load = useServerFn(listEditorUsers);
  const q = useQuery({ queryKey: ["editor_users"], queryFn: () => load() });
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border bg-muted">
          <tr>
            <th className="p-4">Email</th>
            <th className="p-4">Access</th>
            <th className="p-4">Last sign-in</th>
          </tr>
        </thead>
        <tbody>
          {q.data?.map((u) => (
            <tr key={u.id} className="border-b border-border last:border-0">
              <td className="p-4">{u.email}</td>
              <td className="p-4">Administrator</td>
              <td className="p-4 text-muted-foreground">
                {u.lastSignIn ? new Date(u.lastSignIn).toLocaleString() : "Never"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {q.isLoading && <p className="p-6 text-muted-foreground">Loading editor users…</p>}
      {q.isError && (
        <p role="alert" className="p-6 text-destructive">
          Could not load editor users.
        </p>
      )}
    </div>
  );
}
