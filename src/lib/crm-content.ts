// What the CRM may send to /api/public/crm/content, and how keyed website settings
// (text, images, menus, header, footer) map onto site_settings.website_editor.
import { z } from "zod";
import type { PageEdit } from "./page-edits";
import { validPageEdit } from "./page-edits";
import { safeWebsiteLink, type WebsiteConfig, type WebsiteMenu } from "./website-config";

export const tableCollections = ["blog_posts", "faqs", "careers", "products", "portfolio_projects"] as const;
export const settingCollections = ["site_text", "site_images", "menus", "header", "footer"] as const;
export const crmCollections = [...settingCollections, ...tableCollections] as const;
export type CrmCollection = (typeof crmCollections)[number];
export type TableCollection = (typeof tableCollections)[number];

export const crmEventSchema = z.object({
  event_id: z.string().trim().min(1).max(200),
  action: z.enum(["upsert", "delete", "test"]),
  collection: z.enum(crmCollections).nullish(),
  record_id: z.string().trim().min(1).max(1200).nullish(),
  data: z.record(z.string(), z.unknown()).default({}),
  sent_at: z.string().max(100).optional(),
});
export type CrmEvent = z.infer<typeof crmEventSchema>;

const imageUrl = z.string().trim().max(2000).regex(/^(https:\/\/|\/(?!\/))[^\s]+$/, "Must be an https:// or site address");
const link = z.string().trim().max(2000).refine(safeWebsiteLink, "Unsafe link");
const text = (max: number) => z.string().max(max);
const list = z.array(z.string().max(2000)).max(200);
const slug = z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes");

/** Fields each content table accepts. Required fields are enforced only when creating. */
export const tableSchemas = {
  blog_posts: z.object({
    title: text(300).min(1), slug, excerpt: text(2000), content: text(200000),
    cover_image: imageUrl.nullable(), tags: list, published: z.boolean(), published_at: z.string().datetime({ offset: true }).nullable(),
  }),
  faqs: z.object({ question: text(1000).min(1), answer: text(10000).min(1), display_order: z.number().int(), is_active: z.boolean() }),
  careers: z.object({
    title: text(300).min(1), slug, type: text(100), location: text(200), description: text(20000),
    responsibilities: list, requirements: list, published: z.boolean(),
  }),
  products: z.object({
    slug, name: text(300).min(1), tagline: text(500), description: text(20000), category: text(100),
    price: z.number().nonnegative().nullable(), sale_price: z.number().nonnegative().nullable(),
    image_url: imageUrl.nullable(), demo_url: link.nullable(), buy_url: link.nullable(), features: list, published: z.boolean(),
  }),
  portfolio_projects: z.object({
    slug, title: text(300).min(1), category: text(100).min(1), client: text(200).nullable(), industry: text(200).nullable(),
    summary: text(5000), overview: text(20000), challenge: text(20000), solution: text(20000), results: text(20000),
    image_url: imageUrl.nullable(), gallery: z.array(imageUrl).max(100), technologies: list, features: list,
    live_url: link.nullable(), duration: text(100).nullable(), year: text(20).nullable(), published: z.boolean(),
  }),
} satisfies Record<TableCollection, z.ZodObject>;

/** CRM field names that differ from this website's column names. */
const aliases: Partial<Record<TableCollection, Record<string, string>>> = {
  blog_posts: { cover_image_url: "cover_image", featured_image: "cover_image" },
  faqs: { published: "is_active", order: "display_order" },
  products: { title: "name", cover_image_url: "image_url" },
  portfolio_projects: { cover_image_url: "image_url" },
};

export function normalizeTableData(collection: TableCollection, data: Record<string, unknown>) {
  const map = aliases[collection] ?? {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) out[map[k] ?? k] = v;
  return out;
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; issues: { path: string; message: string }[] };
export function validateTableData(collection: TableCollection, data: Record<string, unknown>, creating: boolean): ValidationResult<Record<string, unknown>> {
  const schema = tableSchemas[collection];
  const parsed = schema.partial().safeParse(normalizeTableData(collection, data));
  if (!parsed.success) return { ok: false, issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) };
  const value = parsed.data as Record<string, unknown>;
  const missing = creating ? requiredFields[collection].filter((k) => value[k] === undefined) : [];
  if (missing.length) return { ok: false, issues: missing.map((k) => ({ path: k, message: "Required" })) };
  return { ok: true, value };
}
const requiredFields: Record<TableCollection, string[]> = {
  blog_posts: ["title", "slug"], faqs: ["question", "answer"], careers: ["title", "slug"],
  products: ["slug", "name"], portfolio_projects: ["slug", "title", "category"],
};

// ---- Keyed website settings ----
export const menuKeys = ["header", "services", "footerServices", "footerCompany", "footerLegal", "about"] as const satisfies readonly WebsiteMenu[];
const menuItem = z.object({ id: z.string().max(100).optional(), name: text(100).min(1), href: link, visible: z.boolean().default(true) });
export const settingSchemas = {
  header: z.object({ logo: z.union([imageUrl, z.literal("")]), buttonText: text(100), buttonLink: link, showAccounts: z.boolean() }).partial(),
  footer: z.object({
    email: text(255), phone: text(60), address: text(500), servicesTitle: text(100), companyTitle: text(100), legalTitle: text(100),
    newsletterTitle: text(200), newsletterText: text(1000), newsletterButton: text(60), logo: z.union([imageUrl, z.literal("")]),
    showNewsletter: z.boolean(), about: text(2000), copyright: text(300), socials: z.record(z.string().max(40), z.union([link, z.literal("")])),
  }).partial(),
  menus: z.object({ items: z.array(menuItem).max(50) }),
  site_text: z.object({ path: z.string().max(500).optional(), selector: z.string().max(1000).optional(), text: text(20000) }),
  site_images: z.object({
    path: z.string().max(500).optional(), selector: z.string().max(1000).optional(),
    name: text(200).optional(), url: imageUrl.optional(), src: imageUrl.optional(), alt: text(500).optional(),
  }),
};

export class ContentError extends Error {
  constructor(public code: string, public status = 400, public issues?: { path: string; message: string }[]) { super(code); }
}
function parse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const r = schema.safeParse(data);
  if (!r.success) throw new ContentError("invalid_fields", 400, r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
  return r.data;
}

const editId = (path: string, selector: string) => `${path}::${selector}`;
function splitEditId(id: string) {
  const i = id.indexOf("::");
  return i > 0 ? { path: id.slice(0, i), selector: id.slice(i + 2) } : null;
}

export function readSettingRecords(config: WebsiteConfig) {
  const site_text: Record<string, unknown>[] = [];
  const site_images: Record<string, unknown>[] = [];
  for (const [path, edits] of Object.entries(config.pageEdits)) {
    for (const e of edits) {
      if (e.text !== undefined) site_text.push({ id: editId(path, e.selector), path, selector: e.selector, text: e.text });
      if (e.src !== undefined) site_images.push({ id: editId(path, e.selector), path, selector: e.selector, src: e.src, alt: e.alt ?? "" });
    }
  }
  for (const m of config.media) site_images.push({ id: `media:${m.id}`, name: m.name, url: m.url, alt: m.alt });
  return {
    site_text, site_images,
    menus: menuKeys.map((key) => ({ key, items: config.menus[key] ?? null, uses_defaults: !config.menus[key] })),
    header: [{ key: "header", ...config.header }],
    footer: [{ key: "footer", ...config.footer }],
  };
}

function upsertEdit(config: WebsiteConfig, path: string, selector: string, patch: Partial<PageEdit>) {
  const edits = [...(config.pageEdits[path] ?? [])];
  const idx = edits.findIndex((e) => e.selector === selector);
  const next: PageEdit = { ...(idx >= 0 ? edits[idx] : { selector }), ...patch, selector };
  if (!validPageEdit(next)) throw new ContentError("invalid_fields", 400, [{ path: "selector", message: "Invalid page element" }]);
  if (idx >= 0) edits[idx] = next; else edits.push(next);
  return { ...config, pageEdits: { ...config.pageEdits, [path]: edits } };
}
function clearEditFields(config: WebsiteConfig, path: string, selector: string, fields: (keyof PageEdit)[]) {
  const edits = (config.pageEdits[path] ?? []).flatMap((e) => {
    if (e.selector !== selector) return [e];
    const copy = { ...e };
    for (const f of fields) delete copy[f];
    return Object.keys(copy).length > 1 ? [copy] : [];
  });
  return { ...config, pageEdits: { ...config.pageEdits, [path]: edits } };
}

/** Applies a keyed-setting change and returns the new config and the saved record id. */
export function applySettingChange(
  config: WebsiteConfig, collection: (typeof settingCollections)[number], action: "upsert" | "delete",
  recordId: string | null | undefined, data: Record<string, unknown>, newId: () => string,
): { config: WebsiteConfig; recordId: string } {
  if (collection === "header" || collection === "footer") {
    if (action === "delete") throw new ContentError("invalid_fields", 400, [{ path: "action", message: `${collection} can't be deleted` }]);
    if (collection === "header") return { config: { ...config, header: { ...config.header, ...parse(settingSchemas.header, data) } as WebsiteConfig["header"] }, recordId: "header" };
    const f = parse(settingSchemas.footer, data);
    return { config: { ...config, footer: { ...config.footer, ...f, socials: { ...config.footer.socials, ...f.socials } } as WebsiteConfig["footer"] }, recordId: "footer" };
  }
  if (collection === "menus") {
    const key = recordId ?? (typeof data["key"] === "string" ? data["key"] : "");
    if (!(menuKeys as readonly string[]).includes(key)) throw new ContentError("invalid_fields", 400, [{ path: "record_id", message: `Menu must be one of ${menuKeys.join(", ")}` }]);
    const menus = { ...config.menus };
    if (action === "delete") delete menus[key as WebsiteMenu];
    else menus[key as WebsiteMenu] = parse(settingSchemas.menus, data).items.map((i) => ({ id: i.id ?? newId(), name: i.name, href: i.href, visible: i.visible }));
    return { config: { ...config, menus }, recordId: key };
  }
  if (collection === "site_images" && (recordId?.startsWith("media:") || (!recordId && !data["selector"]))) {
    const id = recordId ? recordId.slice(6) : newId();
    if (action === "delete") return { config: { ...config, media: config.media.filter((m) => m.id !== id) }, recordId: `media:${id}` };
    const d = parse(settingSchemas.site_images, data);
    const existing = config.media.find((m) => m.id === id);
    const url = d.url ?? d.src ?? existing?.url;
    if (!url) throw new ContentError("invalid_fields", 400, [{ path: "url", message: "Required" }]);
    const item = { id, name: d.name ?? existing?.name ?? "Image", url, alt: d.alt ?? existing?.alt ?? "" };
    const media = existing ? config.media.map((m) => (m.id === id ? item : m)) : [...config.media, item];
    return { config: { ...config, media }, recordId: `media:${id}` };
  }
  // Page element text or image, identified by "<page path>::<element selector>".
  const target = recordId ? splitEditId(recordId) : null;
  const path = target?.path ?? (typeof data["path"] === "string" ? data["path"] : "");
  const selector = target?.selector ?? (typeof data["selector"] === "string" ? data["selector"] : "");
  if (!/^\/(?!\/)/.test(path) || !selector) throw new ContentError("invalid_fields", 400, [{ path: "record_id", message: "Use <page path>::<element selector> or send path and selector" }]);
  const id = editId(path, selector);
  if (collection === "site_text") {
    if (action === "delete") return { config: clearEditFields(config, path, selector, ["text"]), recordId: id };
    return { config: upsertEdit(config, path, selector, { text: parse(settingSchemas.site_text, data).text }), recordId: id };
  }
  if (action === "delete") return { config: clearEditFields(config, path, selector, ["src", "alt"]), recordId: id };
  const d = parse(settingSchemas.site_images, data);
  const src = d.src ?? d.url;
  return { config: upsertEdit(config, path, selector, { ...(src ? { src } : {}), ...(d.alt !== undefined ? { alt: d.alt } : {}) }), recordId: id };
}
