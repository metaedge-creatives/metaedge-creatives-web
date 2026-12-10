/**
 * Page Builder data model (Elementor-style).
 * A page is a tree of blocks: containers hold children, widgets hold content.
 * `props` = content, `style` = design values (with optional `_tablet` / `_mobile` overrides).
 */
export type BlockType =
  | "container" | "spacer" | "divider"
  | "heading" | "text" | "image" | "button" | "video" | "icon" | "html"
  | "hero" | "cta" | "columns" | "iconBox" | "imageBox" | "iconList" | "counter" | "progress"
  | "testimonial" | "accordion" | "tabs" | "alert" | "rating" | "social" | "gallery" | "map"
  | "countdown" | "form" | "posts" | "logos";

export interface Block {
  id: string;
  type: BlockType;
  props: Record<string, string>;
  style?: Record<string, string>;
  children?: Block[];
}

export type Device = "desktop" | "tablet" | "mobile";
export interface PageSettings {
  seoTitle?: string; seoDescription?: string; background?: string; contentWidth?: "boxed" | "full";
  maxWidth?: string; gap?: string; font?: "sans" | "serif" | "mono";
  colors?: { primary?: string; secondary?: string; text?: string; accent?: string };
}

export interface FieldDef { key: string; label: string; kind: "text" | "textarea" | "url" | "select" | "number" | "color" | "icon" | "datetime"; options?: string[]; help?: string }
export type WidgetCategory = "Layout" | "Basic" | "General" | "Marketing" | "Media" | "Dynamic";

export const ICONS = ["star", "check", "zap", "rocket", "heart", "shield", "globe", "code", "palette", "phone", "mail", "map-pin", "clock", "users", "trophy", "sparkles", "target", "trending-up", "lightbulb", "message-circle"] as const;

const align: FieldDef = { key: "align", label: "Alignment", kind: "select", options: ["left", "center", "right"] };

export const blockCatalog: Record<BlockType, { label: string; icon: string; category: WidgetCategory; defaults: Record<string, string>; fields: FieldDef[] }> = {
  container: {
    label: "Container", icon: "box", category: "Layout",
    defaults: { columns: "1", gap: "24", direction: "grid", valign: "stretch", width: "boxed" },
    fields: [
      { key: "columns", label: "Columns (desktop)", kind: "select", options: ["1", "2", "3", "4", "5", "6"] },
      { key: "columns_tablet", label: "Columns (tablet)", kind: "select", options: ["", "1", "2", "3", "4"] },
      { key: "columns_mobile", label: "Columns (mobile)", kind: "select", options: ["", "1", "2"] },
      { key: "direction", label: "Layout", kind: "select", options: ["grid", "row", "column"] },
      { key: "gap", label: "Gap (px)", kind: "number" },
      { key: "valign", label: "Vertical align", kind: "select", options: ["stretch", "start", "center", "end"] },
      { key: "justify", label: "Horizontal align (row)", kind: "select", options: ["start", "center", "end", "between"] },
      { key: "width", label: "Content width", kind: "select", options: ["boxed", "full"] },
    ],
  },
  spacer: { label: "Spacer", icon: "move-vertical", category: "Layout", defaults: { size: "48" }, fields: [{ key: "size", label: "Height (px)", kind: "number" }] },
  divider: { label: "Divider", icon: "minus", category: "Layout", defaults: { style: "solid", weight: "1", width: "100" }, fields: [{ key: "style", label: "Style", kind: "select", options: ["solid", "dashed", "dotted", "double"] }, { key: "weight", label: "Thickness (px)", kind: "number" }, { key: "width", label: "Width (%)", kind: "number" }] },
  heading: {
    label: "Heading", icon: "heading", category: "Basic",
    defaults: { text: "Add your heading text", tag: "h2", size: "large", align: "left", link: "" },
    fields: [{ key: "text", label: "Title", kind: "textarea" }, { key: "tag", label: "HTML tag", kind: "select", options: ["h1", "h2", "h3", "h4", "h5", "h6", "p"] }, { key: "size", label: "Size", kind: "select", options: ["small", "medium", "large", "xl", "xxl"] }, align, { key: "link", label: "Link", kind: "url" }],
  },
  text: { label: "Text Editor", icon: "type", category: "Basic", defaults: { text: "Write your paragraph here. Use **bold**, *italic* and [links](https://example.com).", align: "left", dropCap: "no" }, fields: [{ key: "text", label: "Text", kind: "textarea", help: "Supports **bold**, *italic*, [link](url) and blank lines for new paragraphs." }, align, { key: "dropCap", label: "Drop cap", kind: "select", options: ["no", "yes"] }] },
  image: { label: "Image", icon: "image", category: "Basic", defaults: { src: "", alt: "", caption: "", link: "", fit: "cover", height: "" }, fields: [{ key: "src", label: "Image link", kind: "url" }, { key: "alt", label: "Alt text", kind: "text" }, { key: "caption", label: "Caption", kind: "text" }, { key: "link", label: "Link", kind: "url" }, { key: "fit", label: "Fit", kind: "select", options: ["cover", "contain"] }, { key: "height", label: "Height (px, empty = auto)", kind: "number" }] },
  button: { label: "Button", icon: "mouse-pointer-click", category: "Basic", defaults: { text: "Click here", link: "/contact", variant: "solid", size: "md", align: "left", icon: "", newTab: "no" }, fields: [{ key: "text", label: "Text", kind: "text" }, { key: "link", label: "Link", kind: "url" }, { key: "variant", label: "Style", kind: "select", options: ["solid", "outline", "ghost", "gradient"] }, { key: "size", label: "Size", kind: "select", options: ["sm", "md", "lg"] }, align, { key: "icon", label: "Icon", kind: "icon" }, { key: "newTab", label: "Open in new tab", kind: "select", options: ["no", "yes"] }] },
  video: { label: "Video", icon: "play", category: "Media", defaults: { url: "", ratio: "16/9" }, fields: [{ key: "url", label: "YouTube or Vimeo link", kind: "url" }, { key: "ratio", label: "Aspect ratio", kind: "select", options: ["16/9", "4/3", "1/1", "9/16"] }] },
  icon: { label: "Icon", icon: "star", category: "Basic", defaults: { icon: "star", size: "48", align: "center", link: "" }, fields: [{ key: "icon", label: "Icon", kind: "icon" }, { key: "size", label: "Size (px)", kind: "number" }, align, { key: "link", label: "Link", kind: "url" }] },
  html: { label: "Custom HTML", icon: "code", category: "Basic", defaults: { code: "<p>Custom HTML</p>" }, fields: [{ key: "code", label: "HTML (scripts are removed)", kind: "textarea" }] },
  hero: {
    label: "Hero Banner", icon: "panel-top", category: "Marketing",
    defaults: { eyebrow: "New", title: "Your big headline", subtitle: "A short line that explains what you offer.", buttonText: "Get Started", buttonLink: "/contact", button2Text: "", button2Link: "", image: "", align: "center", overlay: "60" },
    fields: [{ key: "eyebrow", label: "Small label", kind: "text" }, { key: "title", label: "Headline", kind: "text" }, { key: "subtitle", label: "Subtitle", kind: "textarea" }, { key: "buttonText", label: "Button text", kind: "text" }, { key: "buttonLink", label: "Button link", kind: "url" }, { key: "button2Text", label: "Second button text", kind: "text" }, { key: "button2Link", label: "Second button link", kind: "url" }, { key: "image", label: "Background image link", kind: "url" }, { key: "overlay", label: "Overlay darkness (0-100)", kind: "number" }, { key: "align", label: "Alignment", kind: "select", options: ["left", "center"] }],
  },
  cta: { label: "Call to Action", icon: "megaphone", category: "Marketing", defaults: { title: "Ready to start?", text: "Let's build something great together.", buttonText: "Contact Us", buttonLink: "/contact", tone: "primary" }, fields: [{ key: "title", label: "Title", kind: "text" }, { key: "text", label: "Text", kind: "textarea" }, { key: "buttonText", label: "Button text", kind: "text" }, { key: "buttonLink", label: "Button link", kind: "url" }, { key: "tone", label: "Look", kind: "select", options: ["primary", "dark", "light"] }] },
  columns: { label: "Feature Grid", icon: "layout-grid", category: "Marketing", defaults: { items: "zap | Fast | Built for speed\nsparkles | Modern | Fresh glossy design\nheart | Support | We're here to help", cols: "3" }, fields: [{ key: "items", label: "One per line: icon | Title | Text", kind: "textarea" }, { key: "cols", label: "Columns", kind: "select", options: ["2", "3", "4"] }] },
  iconBox: { label: "Icon Box", icon: "square-dashed", category: "General", defaults: { icon: "rocket", title: "Feature title", text: "Describe this feature in a sentence or two.", position: "top", align: "left", link: "" }, fields: [{ key: "icon", label: "Icon", kind: "icon" }, { key: "title", label: "Title", kind: "text" }, { key: "text", label: "Description", kind: "textarea" }, { key: "position", label: "Icon position", kind: "select", options: ["top", "left"] }, align, { key: "link", label: "Link", kind: "url" }] },
  imageBox: { label: "Image Box", icon: "image-plus", category: "General", defaults: { src: "", title: "Image box title", text: "A short description.", link: "" }, fields: [{ key: "src", label: "Image link", kind: "url" }, { key: "title", label: "Title", kind: "text" }, { key: "text", label: "Description", kind: "textarea" }, { key: "link", label: "Link", kind: "url" }] },
  iconList: { label: "Icon List", icon: "list-checks", category: "General", defaults: { icon: "check", items: "First benefit\nSecond benefit\nThird benefit", layout: "vertical" }, fields: [{ key: "icon", label: "Icon", kind: "icon" }, { key: "items", label: "Items (one per line)", kind: "textarea" }, { key: "layout", label: "Layout", kind: "select", options: ["vertical", "inline"] }] },
  counter: { label: "Counter", icon: "hash", category: "General", defaults: { number: "250", prefix: "", suffix: "+", title: "Happy clients", align: "center" }, fields: [{ key: "number", label: "Number", kind: "number" }, { key: "prefix", label: "Prefix", kind: "text" }, { key: "suffix", label: "Suffix", kind: "text" }, { key: "title", label: "Title", kind: "text" }, align] },
  progress: { label: "Progress Bars", icon: "gauge", category: "General", defaults: { items: "Web Design | 95\nDevelopment | 90\nMarketing | 80" }, fields: [{ key: "items", label: "One per line: Label | Percent", kind: "textarea" }] },
  testimonial: { label: "Testimonial", icon: "quote", category: "General", defaults: { quote: "Working with this team was the best decision we made this year.", name: "Jane Cooper", role: "CEO, Acme Inc.", avatar: "", rating: "5", align: "center" }, fields: [{ key: "quote", label: "Quote", kind: "textarea" }, { key: "name", label: "Name", kind: "text" }, { key: "role", label: "Role / company", kind: "text" }, { key: "avatar", label: "Photo link", kind: "url" }, { key: "rating", label: "Stars", kind: "select", options: ["0", "1", "2", "3", "4", "5"] }, align] },
  accordion: { label: "Accordion", icon: "chevrons-up-down", category: "General", defaults: { items: "What do you offer? | We design and build websites and apps.\nHow long does it take? | Most projects take 2 to 6 weeks.\nDo you offer support? | Yes, ongoing support is available.", openFirst: "yes" }, fields: [{ key: "items", label: "One per line: Question | Answer", kind: "textarea" }, { key: "openFirst", label: "First item open", kind: "select", options: ["yes", "no"] }] },
  tabs: { label: "Tabs", icon: "panels-top-left", category: "General", defaults: { items: "Design | We craft beautiful interfaces.\nBuild | We write fast, clean code.\nGrow | We market your product.", style: "pills" }, fields: [{ key: "items", label: "One per line: Tab title | Content", kind: "textarea" }, { key: "style", label: "Style", kind: "select", options: ["pills", "underline"] }] },
  alert: { label: "Alert", icon: "info", category: "General", defaults: { tone: "info", title: "Heads up!", text: "This is an important message for your visitors." }, fields: [{ key: "tone", label: "Type", kind: "select", options: ["info", "success", "warning", "danger"] }, { key: "title", label: "Title", kind: "text" }, { key: "text", label: "Text", kind: "textarea" }] },
  rating: { label: "Star Rating", icon: "star", category: "General", defaults: { value: "5", max: "5", label: "Rated 5/5 by our clients", align: "left" }, fields: [{ key: "value", label: "Rating", kind: "number" }, { key: "max", label: "Out of", kind: "number" }, { key: "label", label: "Label", kind: "text" }, align] },
  social: { label: "Social Icons", icon: "share-2", category: "General", defaults: { items: "facebook | https://facebook.com\ninstagram | https://instagram.com\nlinkedin | https://linkedin.com\ntwitter | https://x.com", align: "left", shape: "circle" }, fields: [{ key: "items", label: "One per line: network | link", kind: "textarea", help: "Networks: facebook, instagram, linkedin, twitter, youtube, github, website" }, align, { key: "shape", label: "Shape", kind: "select", options: ["circle", "rounded", "square"] }] },
  gallery: { label: "Gallery", icon: "images", category: "Media", defaults: { images: "", cols: "3", gap: "12", ratio: "1/1" }, fields: [{ key: "images", label: "Image links (one per line)", kind: "textarea" }, { key: "cols", label: "Columns", kind: "select", options: ["2", "3", "4", "5"] }, { key: "gap", label: "Gap (px)", kind: "number" }, { key: "ratio", label: "Aspect ratio", kind: "select", options: ["1/1", "4/3", "16/9", "3/4"] }] },
  map: { label: "Google Map", icon: "map", category: "Media", defaults: { address: "312 W 2nd St, Casper, WY 82601", zoom: "14", height: "360" }, fields: [{ key: "address", label: "Address", kind: "text" }, { key: "zoom", label: "Zoom (1-20)", kind: "number" }, { key: "height", label: "Height (px)", kind: "number" }] },
  countdown: { label: "Countdown", icon: "timer", category: "Marketing", defaults: { date: "", label: "Launching soon", expired: "We're live!" }, fields: [{ key: "date", label: "Ends at", kind: "datetime" }, { key: "label", label: "Label", kind: "text" }, { key: "expired", label: "Message when finished", kind: "text" }] },
  form: { label: "Contact Form", icon: "file-input", category: "Marketing", defaults: { title: "Get in touch", buttonText: "Send message", success: "Thanks! We'll be in touch soon.", showPhone: "yes", showCompany: "no" }, fields: [{ key: "title", label: "Title", kind: "text" }, { key: "buttonText", label: "Button text", kind: "text" }, { key: "success", label: "Success message", kind: "text" }, { key: "showPhone", label: "Phone field", kind: "select", options: ["yes", "no"] }, { key: "showCompany", label: "Company field", kind: "select", options: ["no", "yes"] }] },
  posts: { label: "Blog Posts", icon: "newspaper", category: "Dynamic", defaults: { count: "3", cols: "3", tag: "", showExcerpt: "yes" }, fields: [{ key: "count", label: "Number of posts", kind: "number" }, { key: "cols", label: "Columns", kind: "select", options: ["1", "2", "3", "4"] }, { key: "tag", label: "Only this tag (optional)", kind: "text" }, { key: "showExcerpt", label: "Show excerpt", kind: "select", options: ["yes", "no"] }] },
  logos: { label: "Logo Strip", icon: "gallery-horizontal", category: "Media", defaults: { images: "", title: "Trusted by great teams", grayscale: "yes" }, fields: [{ key: "title", label: "Title", kind: "text" }, { key: "images", label: "Logo image links (one per line)", kind: "textarea" }, { key: "grayscale", label: "Grayscale", kind: "select", options: ["yes", "no"] }] },
};

export const STYLE_GROUPS: { title: string; fields: FieldDef[]; responsive?: boolean }[] = [
  { title: "Typography", responsive: true, fields: [
    { key: "color", label: "Text color", kind: "color" }, { key: "fontSize", label: "Font size (px)", kind: "number" },
    { key: "fontWeight", label: "Weight", kind: "select", options: ["", "300", "400", "500", "600", "700", "800", "900"] },
    { key: "lineHeight", label: "Line height", kind: "text" }, { key: "letterSpacing", label: "Letter spacing (px)", kind: "number" },
    { key: "textAlign", label: "Align", kind: "select", options: ["", "left", "center", "right", "justify"] },
    { key: "textTransform", label: "Transform", kind: "select", options: ["", "uppercase", "lowercase", "capitalize"] },
    { key: "fontFamily", label: "Font", kind: "select", options: ["", "sans", "serif", "mono"] },
  ] },
  { title: "Background", fields: [
    { key: "bg", label: "Background color", kind: "color" }, { key: "bgGradient", label: "Gradient", kind: "select", options: ["", "sunset", "ocean", "midnight", "brand", "glass"] },
    { key: "bgImage", label: "Background image link", kind: "url" }, { key: "bgOverlay", label: "Image overlay (0-100)", kind: "number" },
  ] },
  { title: "Border & shadow", fields: [
    { key: "radius", label: "Corner radius (px)", kind: "number" }, { key: "borderWidth", label: "Border width (px)", kind: "number" },
    { key: "borderColor", label: "Border color", kind: "color" }, { key: "borderStyle", label: "Border style", kind: "select", options: ["", "solid", "dashed", "dotted"] },
    { key: "shadow", label: "Shadow", kind: "select", options: ["", "sm", "md", "lg", "xl", "glow"] },
  ] },
  { title: "Hover", fields: [
    { key: "hoverColor", label: "Hover text color", kind: "color" }, { key: "hoverBg", label: "Hover background", kind: "color" },
    { key: "hoverEffect", label: "Hover effect", kind: "select", options: ["", "lift", "grow", "shrink", "glow"] },
  ] },
];

export const ADVANCED_GROUPS: { title: string; fields: FieldDef[]; responsive?: boolean }[] = [
  { title: "Spacing", responsive: true, fields: [
    { key: "padding", label: "Padding (px, e.g. 24 or 24 48)", kind: "text" }, { key: "margin", label: "Margin (px, e.g. 0 auto)", kind: "text" },
  ] },
  { title: "Size & position", responsive: true, fields: [
    { key: "maxWidth", label: "Max width (px)", kind: "number" }, { key: "minHeight", label: "Min height (px)", kind: "number" },
    { key: "zIndex", label: "Z-index", kind: "number" }, { key: "opacity", label: "Opacity (0-100)", kind: "number" },
  ] },
  { title: "Motion effects", fields: [
    { key: "animation", label: "Entrance animation", kind: "select", options: ["", "fade", "fade-up", "fade-down", "zoom", "slide-left", "slide-right"] },
    { key: "animationDelay", label: "Delay (ms)", kind: "number" }, { key: "animationDuration", label: "Duration (ms)", kind: "number" },
  ] },
  { title: "Responsive visibility", fields: [
    { key: "hideDesktop", label: "Hide on desktop", kind: "select", options: ["", "yes"] },
    { key: "hideTablet", label: "Hide on tablet", kind: "select", options: ["", "yes"] },
    { key: "hideMobile", label: "Hide on mobile", kind: "select", options: ["", "yes"] },
  ] },
  { title: "Attributes", fields: [
    { key: "cssId", label: "Anchor ID (for #links)", kind: "text" }, { key: "cssClass", label: "CSS classes", kind: "text" },
    { key: "customCss", label: "Custom CSS (use 'selector' for this element)", kind: "textarea" },
  ] },
];

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newBlock(type: BlockType): Block {
  const b: Block = { id: uid(), type, props: { ...blockCatalog[type].defaults }, style: {} };
  if (type === "container") b.children = [];
  return b;
}

/** Deep copy of a block with fresh ids (used by duplicate and paste). */
export function cloneBlock(b: Block): Block {
  return { ...b, id: uid(), props: { ...b.props }, style: { ...(b.style ?? {}) }, ...(b.children ? { children: b.children.map(cloneBlock) } : {}) };
}

export function findBlock(tree: Block[], id: string): Block | null {
  for (const b of tree) {
    if (b.id === id) return b;
    const hit = b.children ? findBlock(b.children, id) : null;
    if (hit) return hit;
  }
  return null;
}

/** Returns [parentId or null, index] of a block. */
export function locate(tree: Block[], id: string, parent: string | null = null): [string | null, number] | null {
  for (let i = 0; i < tree.length; i++) {
    const b = tree[i]!;
    if (b.id === id) return [parent, i];
    const hit = b.children ? locate(b.children, id, b.id) : null;
    if (hit) return hit;
  }
  return null;
}

export function updateBlock(tree: Block[], id: string, fn: (b: Block) => Block): Block[] {
  return tree.map((b) => (b.id === id ? fn(b) : b.children ? { ...b, children: updateBlock(b.children, id, fn) } : b));
}

export function removeBlock(tree: Block[], id: string): Block[] {
  return tree.filter((b) => b.id !== id).map((b) => (b.children ? { ...b, children: removeBlock(b.children, id) } : b));
}

/** Insert `block` into `parentId` (null = page root) at `index`. */
export function insertBlock(tree: Block[], parentId: string | null, index: number, block: Block): Block[] {
  if (parentId === null) { const n = tree.slice(); n.splice(Math.max(0, Math.min(index, n.length)), 0, block); return n; }
  return tree.map((b) => b.id === parentId
    ? { ...b, children: insertBlock(b.children ?? [], null, index, block) }
    : b.children ? { ...b, children: insertBlock(b.children, parentId, index, block) } : b);
}

/** Move a block to a new parent/index. Ignores moves into itself or its own children. */
export function moveBlock(tree: Block[], id: string, parentId: string | null, index: number): Block[] {
  const block = findBlock(tree, id);
  if (!block) return tree;
  if (parentId && (parentId === id || findBlock(block.children ?? [], parentId))) return tree;
  const from = locate(tree, id)!;
  let to = index;
  if (from[0] === parentId && from[1] < index) to -= 1;
  return insertBlock(removeBlock(tree, id), parentId, to, block);
}

export function duplicateBlock(tree: Block[], id: string): { tree: Block[]; newId: string | null } {
  const b = findBlock(tree, id); const at = locate(tree, id);
  if (!b || !at) return { tree, newId: null };
  const copy = cloneBlock(b);
  return { tree: insertBlock(tree, at[0], at[1] + 1, copy), newId: copy.id };
}

export function countBlocks(tree: Block[]): number {
  return tree.reduce((n, b) => n + 1 + (b.children ? countBlocks(b.children) : 0), 0);
}

/** Move the item at `from` so it ends up at index `to`. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, item as T);
  return next;
}

export function videoEmbed(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

export const pageSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** Split "a | b | c" lines into trimmed cells, skipping empty lines. */
export const rows = (s?: string) => (s ?? "").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0]);

// ---------- CSS generation ----------
const px = (v: string) => (/^-?\d+(\.\d+)?$/.test(v.trim()) ? `${v.trim()}px` : v);
const spacing = (v: string) => v.trim().split(/\s+/).map(px).join(" ");
const GRADIENTS: Record<string, string> = {
  sunset: "linear-gradient(135deg,#ff6a88,#ff99ac 50%,#fcb69f)",
  ocean: "linear-gradient(135deg,#2e3192,#1bffff)",
  midnight: "linear-gradient(135deg,#0b1020,#1b2340 60%,#3a1c4a)",
  brand: "linear-gradient(135deg,hsl(var(--primary)),hsl(350 78% 62%))",
  glass: "linear-gradient(135deg,rgba(255,255,255,.85),rgba(255,255,255,.55))",
};
const SHADOWS: Record<string, string> = {
  sm: "0 1px 3px rgba(0,0,0,.08)", md: "0 6px 18px rgba(0,0,0,.08)", lg: "0 16px 40px rgba(0,0,0,.12)",
  xl: "0 30px 70px rgba(0,0,0,.18)", glow: "0 10px 40px hsl(var(--primary) / .35)",
};
const FONTS: Record<string, string> = { sans: "var(--font-sans)", serif: "var(--font-serif)", mono: "var(--font-mono)" };

function decls(s: Record<string, string>, suffix: "" | "_tablet" | "_mobile"): string {
  const g = (k: string) => (s[k + suffix] ?? "").trim();
  const out: string[] = [];
  const add = (prop: string, v: string) => { if (v) out.push(`${prop}:${v}`); };
  add("color", g("color"));
  if (g("fontSize")) add("font-size", px(g("fontSize")));
  add("font-weight", g("fontWeight")); add("line-height", g("lineHeight"));
  if (g("letterSpacing")) add("letter-spacing", px(g("letterSpacing")));
  add("text-align", g("textAlign")); add("text-transform", g("textTransform"));
  if (g("fontFamily")) add("font-family", FONTS[g("fontFamily")] ?? "");
  if (g("padding")) add("padding", spacing(g("padding")));
  if (g("margin")) add("margin", spacing(g("margin")));
  if (g("maxWidth")) { add("max-width", px(g("maxWidth"))); if (!g("margin")) add("margin-inline", "auto"); }
  if (g("minHeight")) add("min-height", px(g("minHeight")));
  if (suffix === "") {
    const bgLayers: string[] = [];
    if (s["bgImage"]) {
      const o = Math.max(0, Math.min(100, Number(s["bgOverlay"] || 0))) / 100;
      if (o) bgLayers.push(`linear-gradient(rgba(0,0,0,${o}),rgba(0,0,0,${o}))`);
      bgLayers.push(`url("${s["bgImage"].replace(/["\\]/g, "")}") center/cover no-repeat`);
    }
    if (s["bgGradient"] && GRADIENTS[s["bgGradient"]]) bgLayers.push(GRADIENTS[s["bgGradient"]]!);
    if (bgLayers.length) add("background", bgLayers.join(",") + (s["bg"] ? ` ${s["bg"]}` : ""));
    else add("background-color", s["bg"] ?? "");
    if (s["radius"]) { add("border-radius", px(s["radius"])); add("overflow", "hidden"); }
    if (s["borderWidth"]) add("border", `${px(s["borderWidth"])} ${s["borderStyle"] || "solid"} ${s["borderColor"] || "hsl(var(--border))"}`);
    add("box-shadow", SHADOWS[s["shadow"] ?? ""] ?? "");
    if (s["zIndex"]) { add("position", "relative"); add("z-index", s["zIndex"]); }
    if (s["opacity"]) add("opacity", String(Number(s["opacity"]) / 100));
    if (s["animationDelay"]) add("animation-delay", `${Number(s["animationDelay"])}ms`);
    if (s["animationDuration"]) add("animation-duration", `${Number(s["animationDuration"])}ms`);
    if (s["hoverEffect"] || s["hoverBg"] || s["hoverColor"]) add("transition", "all .25s ease");
  }
  return out.join(";");
}

const HOVER: Record<string, string> = { lift: "transform:translateY(-6px)", grow: "transform:scale(1.03)", shrink: "transform:scale(.97)", glow: "box-shadow:0 14px 44px hsl(var(--primary) / .35)" };

/** Scoped CSS for every block. Uses container queries so the editor's device preview matches the live page. */
export function treeCss(tree: Block[]): string {
  const desk: string[] = [], tab: string[] = [], mob: string[] = [];
  const walk = (list: Block[]) => list.forEach((b) => {
    const s = b.style ?? {}; const sel = `.b-${b.id}`;
    const d = decls(s, ""); if (d) desk.push(`${sel}{${d}}`);
    if (s["color"] || s["fontSize"] || s["fontFamily"] || s["fontWeight"]) desk.push(`${sel} :where(h1,h2,h3,h4,h5,h6,p,li,span,a,blockquote){color:inherit;font-size:inherit;font-family:inherit;font-weight:inherit}`);
    const hv: string[] = [];
    if (s["hoverColor"]) hv.push(`color:${s["hoverColor"]}`);
    if (s["hoverBg"]) hv.push(`background:${s["hoverBg"]}`);
    if (s["hoverEffect"] && HOVER[s["hoverEffect"]]) hv.push(HOVER[s["hoverEffect"]]!);
    if (hv.length) desk.push(`${sel}:hover{${hv.join(";")}}`);
    if (s["hideDesktop"] === "yes") desk.push(`@container bpage (min-width:1025px){${sel}{display:none!important}}`);
    const t = decls(s, "_tablet"); if (t) tab.push(`${sel}{${t}}`);
    if (s["hideTablet"] === "yes") tab.push(`@container bpage (min-width:768px){${sel}{display:none!important}}`);
    const m = decls(s, "_mobile"); if (m) mob.push(`${sel}{${m}}`);
    if (s["hideMobile"] === "yes") mob.push(`${sel}{display:none!important}`);
    if (b.type === "container") {
      if (b.props["columns_tablet"]) tab.push(`${sel}>.bld-inner{grid-template-columns:repeat(${Number(b.props["columns_tablet"])},minmax(0,1fr))}`);
      if (b.props["columns_mobile"]) mob.push(`${sel}>.bld-inner{grid-template-columns:repeat(${Number(b.props["columns_mobile"])},minmax(0,1fr))}`);
    }
    if (s["customCss"]) desk.push(s["customCss"].replace(/<\/?style[^>]*>/gi, "").replace(/selector/g, sel));
    if (b.children) walk(b.children);
  });
  walk(tree);
  // hideTablet rule above should only apply within tablet range
  return [
    desk.join("\n"),
    tab.length ? `@container bpage (max-width:1024px){${tab.join("\n")}}` : "",
    mob.length ? `@container bpage (max-width:767px){${mob.join("\n")}}` : "",
  ].join("\n");
}

export const DEVICE_WIDTH: Record<Device, number | null> = { desktop: null, tablet: 820, mobile: 390 };

/** Light markdown for the Text widget: **bold**, *italic*, [text](url). Escapes HTML first. */
export function miniMarkdown(src: string): string {
  const esc = src.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.split(/\n{2,}/).map((p) => `<p>${p
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[(.+?)\]\(((?:https?:\/\/|\/|#|mailto:)[^)\s]*)\)/g, '<a href="$2" class="text-primary underline">$1</a>')
    .replace(/\n/g, "<br/>")}</p>`).join("");
}

/** Strips scripts, inline handlers and javascript: links from Custom HTML. */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<(script|iframe|object|embed|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|iframe|object|embed)[^>]*\/?>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'>\s]*/gi, "$1=$2#");
}
