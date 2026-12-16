import { projects as builtInProjects } from "@/data/portfolio";
import { platforms } from "@/data/platforms";
import { createMiddleware } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { mergeWebsiteConfig, safeWebsiteLink, sitePages, validateRedirect } from "./website-config";
import type { WebsiteConfig } from "./website-config";
import { websiteOrigin } from "./website-origin";
let cached: { config: WebsiteConfig; expires: number } | undefined;
const xmlEscape = (s: string) =>
  s.replace(
    /[<>&"']/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c] ?? c,
  );
export const websiteSeoMiddleware = createMiddleware().server(async ({ request, next }) => {
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    /^\/(lovable|admin|client|api|_server|@|src|node_modules|assets)(\/|$)/.test(url.pathname)
  )
    return next();
  if (/\.[a-z0-9]+$/i.test(url.pathname) && !["/robots.txt", "/sitemap.xml"].includes(url.pathname))
    return next();
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const host = process.env["SUPABASE_URL"] || import.meta.env.VITE_SUPABASE_URL;
  if (!key || !host) return next();
  const client = createClient(host, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  let config = cached && cached.expires > Date.now() ? cached.config : undefined;
  if (!config) {
    const { data, error } = await client
      .from("site_settings")
      .select("value")
      .eq("key", "website_editor")
      .maybeSingle();
    if (error) return next();
    config = mergeWebsiteConfig(data?.value);
    cached = { config, expires: Date.now() + 5000 };
  }
  const rule = config.seo.redirects.find((r) => r.from === url.pathname);
  if (
    rule &&
    !validateRedirect(
      rule.from,
      rule.to,
      config.seo.redirects.filter((r) => r.id !== rule.id),
    )
  ) {
    return Response.redirect(new URL(rule.to, url.origin).href, rule.status === 302 ? 302 : 301);
  }
  if (url.pathname === "/robots.txt") {
    const paths = config.seo.blockedPaths
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.startsWith("/") && !/[\r\n]/.test(s));
    return new Response(
      [
        "User-agent: *",
        ...paths.map((s) => `Disallow: ${s}`),
        `Sitemap: ${websiteOrigin(request.url)}/sitemap.xml`,
      ].join("\n"),
      { headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }
  if (url.pathname === "/sitemap.xml") {
    const readSlugs = async (table: string) => {
      const rows: { slug: string }[] = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await client
          .from(table)
          .select("slug")
          .eq("published", true)
          .order("slug")
          .range(offset, offset + 499);
        if (error) throw new Error("Could not read public sitemap content");
        rows.push(...(data ?? []));
        if (!data || data.length < 500) return rows;
      }
    };
    let content: { slug: string }[][];
    try {
      content = await Promise.all(
        ["builder_pages", "blog_posts", "careers", "products", "portfolio_projects"].map(readSlugs),
      );
    } catch {
      return new Response("Sitemap temporarily unavailable", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "60" },
      });
    }
    const [pages = [], blogs = [], careers = [], products = [], projects = []] = content;
    const paths = [
      ...sitePages.map(([, p]) => p),
      ...platforms.map((p) => `/platforms/${p.slug}`),
      ...builtInProjects.map((p) => `/portfolio/${p.slug}`),
      ...pages.map((p) => `/p/${p.slug}`),
      ...blogs.map((p) => `/blog/${p.slug}`),
      ...careers.map((p) => `/careers/${p.slug}`),
      ...products.map((p) => `/products/${p.slug}`),
      ...projects.map((p) => `/portfolio/${p.slug}`),
    ];
    const origin = websiteOrigin(request.url);
    const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[
      ...new Set(paths),
    ]
      .filter(safeWebsiteLink)
      .map((p) => `<url><loc>${xmlEscape(origin + p)}</loc></url>`)
      .join("")}</urlset>`;
    return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }
  return next();
});
