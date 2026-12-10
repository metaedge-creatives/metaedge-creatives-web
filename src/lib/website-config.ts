import type { PageLayout } from "./page-import";
import type { PageEdit } from "./page-edits";
export type WebsiteMenuItem = { id: string; name: string; href: string; visible: boolean };
export type WebsiteMenu =
  "header" | "services" | "footerServices" | "footerCompany" | "footerLegal" | "about";
export type WebsiteConfig = {
  header: { logo: string; buttonText: string; buttonLink: string; showAccounts: boolean };
  savedSections: { id: string; name: string; blocks: PageLayout["blocks"] }[];
  pageLayouts: Record<string, PageLayout>;
  pageEdits: Record<string, PageEdit[]>;
  footer: {
    email: string;
    phone: string;
    address: string;
    servicesTitle: string;
    companyTitle: string;
    legalTitle: string;
    newsletterTitle: string;
    newsletterText: string;
    newsletterButton: string;
    logo: string;
    showNewsletter: boolean;
    about: string;
    copyright: string;
    socials: Record<string, string>;
  };
  menus: Partial<Record<WebsiteMenu, WebsiteMenuItem[]>>;
  styles: {
    primary: string;
    text: string;
    background: string;
    headingFont: string;
    bodyFont: string;
    baseSize: number;
    radius: number;
  };
  media: { id: string; name: string; url: string; alt: string }[];
  seo: {
    verification: string;
    blockedPaths: string;
    businessName: string;
    phone: string;
    address: string;
    redirects: { id: string; from: string; to: string; status: 301 | 302 }[];
  };
};
export const defaultWebsiteConfig: WebsiteConfig = {
  header: { logo: "", buttonText: "", buttonLink: "/contact", showAccounts: true },
  savedSections: [],
  pageLayouts: {},
  pageEdits: {},
  footer: {
    email: "",
    phone: "",
    address: "",
    servicesTitle: "Services",
    companyTitle: "Company",
    legalTitle: "Legal",
    newsletterTitle: "Get the Latest Insights",
    newsletterText:
      "Join our exclusive list to receive digital trends, case studies, and agency updates directly to your inbox.",
    newsletterButton: "Subscribe",
    logo: "",
    showNewsletter: true,
    about:
      "Innovate, Create, Elevate. We transform bold ideas into exceptional digital experiences that drive growth.",
    copyright: "MetaEdge Creatives. All rights reserved.",
    socials: {},
  },
  menus: {},
  styles: {
    primary: "",
    text: "",
    background: "",
    headingFont: "",
    bodyFont: "",
    baseSize: 16,
    radius: 8,
  },
  media: [],
  seo: {
    verification: "",
    blockedPaths: "/admin\n/client",
    businessName: "MetaEdge Creatives",
    phone: "+1 (307) 310-7196",
    address: "312 W 2nd St Unit #A8985 Casper, WY 82601",
    redirects: [],
  },
};
export const sitePages = [
  ["Home", "/"],
  ["Testimonials", "/about/testimonials"],
  ["Products", "/products"],
  ["Privacy Policy", "/privacy-policy"],
  ["Terms of Service", "/terms-of-service"],
  ["Workspace Policy", "/workspace-policy"],
  ["About Us", "/about"],
  ["Services", "/services"],
  ["Portfolio", "/portfolio"],
  ["Contact Us", "/contact"],
  ["Blog", "/blog"],
  ["FAQs", "/faqs"],
  ["Careers", "/careers"],
  ["Academy", "/academy"],
  ["Web Development", "/services/web-development"],
  ["Custom CRM", "/services/custom-crm"],
  ["Mobile App Development", "/services/mobile-app-development"],
  ["AI Automation", "/services/ai-automation"],
  ["SEO and GEO", "/services/seo-and-geo"],
  ["Digital Marketing", "/services/digital-marketing"],
  ["Graphic Design", "/services/graphic-design"],
  ["Video Editing", "/services/video-editing"],
  ["UI/UX Design", "/services/ui-ux-design"],
  ["LLC Services", "/services/llc-services"],
] as const;
export function mergeWebsiteConfig(value?: Partial<WebsiteConfig> | null): WebsiteConfig {
  return {
    ...defaultWebsiteConfig,
    ...value,
    header: { ...defaultWebsiteConfig.header, ...value?.header },
    footer: { ...defaultWebsiteConfig.footer, ...value?.footer },
    styles: { ...defaultWebsiteConfig.styles, ...value?.styles },
    seo: { ...defaultWebsiteConfig.seo, ...value?.seo },
    savedSections: value?.savedSections ?? [],
    pageLayouts: value?.pageLayouts ?? {},
    pageEdits: value?.pageEdits ?? {},
    menus: value?.menus ?? {},
    media: value?.media ?? [],
  };
}
export function safeWebsiteLink(link: string): boolean {
  return (
    (/^\/(?!\/)/.test(link) && !/[\r\n\\]/.test(link)) ||
    /^https?:\/\/[^\s]+$/i.test(link) ||
    /^(mailto:|tel:)[^\s]+$/i.test(link)
  );
}
export function validateRedirect(
  from: string,
  to: string,
  redirects: WebsiteConfig["seo"]["redirects"],
): string | null {
  if (
    !/^\/(?!\/)/.test(from) ||
    /[?#\s\\]/.test(from) ||
    from.startsWith("/admin") ||
    from.startsWith("/api") ||
    from.startsWith("/lovable") ||
    from.startsWith("/_server")
  )
    return "Enter a public site path, such as /old-page.";
  if (!safeWebsiteLink(to) || /^(mailto:|tel:)/.test(to))
    return "Enter a site path or a full https address.";
  if (from === to) return "The new address must be different.";
  if (redirects.some((r) => r.from === from)) return "This old address already has a redirect.";
  let target = to;
  const visited = new Set([from]);
  while (target.startsWith("/")) {
    if (visited.has(target)) return "This redirect would create a loop.";
    visited.add(target);
    const next = redirects.find((r) => r.from === target);
    if (!next) break;
    target = next.to;
  }
  return null;
}
export function reorderMenu(items: WebsiteMenuItem[], from: number, to: number): WebsiteMenuItem[] {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length) return items;
  const next = [...items];
  const item = next.splice(from, 1)[0];
  if (item) next.splice(to, 0, item);
  return next;
}
