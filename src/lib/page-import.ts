import {
  newBlock,
  type Block,
  type PageSettings,
  blockCatalog,
  cloneBlock,
} from "./builder-blocks";
import { safeWebsiteLink } from "./website-config";
export type PageLayout = { title: string; blocks: Block[]; settings: PageSettings };
export function pageDraftSlug(path: string): string {
  let hash = 2166136261;
  for (const c of path) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  return `site-${path === "/" ? "home" : path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}-${(hash >>> 0).toString(36)}`;
}
export function importPageBlocks(root: Element): Block[] {
  if (/Loading (questions|pages|projects|articles|careers)/i.test(root.textContent ?? ""))
    return [];
  const win = root.ownerDocument.defaultView;
  const text = (el: Element): string =>
    Array.from(el.childNodes)
      .map((n) =>
        n.nodeType === 3
          ? (n.textContent ?? "")
          : n.nodeType === 1
            ? (n as Element).tagName === "BR"
              ? "\n"
              : text(n as Element)
            : "",
      )
      .join("")
      .replace(/[ \t]+/g, " ")
      .trim();
  const style = (el: Element, b: Block) => {
    const s = win?.getComputedStyle(el);
    if (!s) return b;
    b.style = {
      ...b.style,
      color: s.color,
      fontSize: String(parseFloat(s.fontSize) || 16),
      fontWeight: s.fontWeight,
      fontSize_mobile: String(Math.min(parseFloat(s.fontSize) || 16, 32)),
      textAlign: s.textAlign,
      padding: s.padding,
      margin: s.margin,
      radius: String(parseFloat(s.borderRadius) || 0),
    };
    if (s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent")
      b.style["bg"] = s.backgroundColor;
    return b;
  };
  const walk = (el: Element, depth: number): Block[] => {
    if (
      depth > 18 ||
      /^(SCRIPT|STYLE|SVG|PATH|NOSCRIPT|INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ||
      el.hasAttribute("hidden") ||
      el.getAttribute("aria-hidden") === "true"
    )
      return [];
    const s = win?.getComputedStyle(el);
    if (s?.display === "none") return [];
    if (el.tagName === "FORM") {
      const b = newBlock("form");
      b.props["title"] = "Get in touch";
      return [b];
    }
    if (/^H[1-6]$/.test(el.tagName)) {
      const b = newBlock("heading");
      b.props = { ...b.props, text: text(el), tag: el.tagName.toLowerCase() };
      return text(el) ? [style(el, b)] : [];
    }
    if (el.tagName === "IMG") {
      const src = el.getAttribute("src") ?? "";
      if (!safeWebsiteLink(src)) return [];
      const b = newBlock("image");
      b.props = { ...b.props, src, alt: el.getAttribute("alt") ?? "", fit: "contain" };
      return [b];
    }
    if (el.tagName === "A" && text(el)) {
      const b = newBlock("button");
      b.props = {
        ...b.props,
        text: text(el),
        link: el.getAttribute("href") ?? "/contact",
        variant: "outline",
      };
      return [b];
    }
    if (["P", "LI", "BLOCKQUOTE"].includes(el.tagName) || (!el.children.length && text(el))) {
      const b = newBlock("text");
      b.props["text"] = text(el);
      return text(el) ? [style(el, b)] : [];
    }
    if (el.tagName === "BUTTON") return [];
    const children = Array.from(el.children).flatMap((c) => walk(c, depth + 1));
    if (!children.length) return [];
    if (children.length === 1 && !["SECTION", "ARTICLE"].includes(el.tagName)) return children;
    const b = newBlock("container");
    b.children = children;
    b.props["_name"] =
      el.getAttribute("data-testid") ??
      el.getAttribute("id") ??
      (el.tagName === "SECTION" ? "Section" : "Container");
    b.style = { ...b.style, padding_mobile: "16", margin_mobile: "0" };
    b.props["gap"] = String(parseFloat(s?.gap ?? "") || 16);
    if (s?.display === "grid") {
      const columns = (s.gridTemplateColumns.match(/\d+(\.\d+)?px/g) ?? []).length;
      b.props["columns"] = String(Math.min(6, Math.max(1, columns)));
      b.props["columns_tablet"] = "2";
      b.props["columns_mobile"] = "1";
    } else
      b.props["direction"] = s?.display === "flex" && s.flexDirection === "row" ? "row" : "column";
    return [style(el, b)];
  };
  return Array.from(root.children).flatMap((el) => walk(el, 0));
}
export function parseLayoutImport(input: string): PageLayout {
  const value = JSON.parse(input) as PageLayout;
  let count = 0;
  const valid = (b: Block, depth: number): boolean => {
    count++;
    return (
      count <= 1500 &&
      depth <= 20 &&
      !!b &&
      typeof b.id === "string" &&
      Object.prototype.hasOwnProperty.call(blockCatalog, b.type) &&
      !!b.props &&
      Object.values(b.props).every((v) => typeof v === "string") &&
      (!b.style || Object.values(b.style).every((v) => typeof v === "string")) &&
      (!b.children || (Array.isArray(b.children) && b.children.every((c) => valid(c, depth + 1))))
    );
  };
  if (
    !value ||
    typeof value.title !== "string" ||
    !Array.isArray(value.blocks) ||
    !value.blocks.every((b) => valid(b, 0))
  )
    throw new Error("Choose a valid Website editor layout file.");
  return {
    title: value.title,
    blocks: value.blocks.map(cloneBlock),
    settings: value.settings && typeof value.settings === "object" ? value.settings : {},
  };
}
