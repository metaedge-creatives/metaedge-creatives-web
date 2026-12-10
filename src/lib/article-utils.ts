import developmentAsset from "@/assets/journal-design.webp.asset.json";
import automationAsset from "@/assets/journal-automation.webp.asset.json";
import marketingAsset from "@/assets/journal-search.webp.asset.json";
import crmAsset from "@/assets/journal-crm.webp.asset.json";
const development = developmentAsset.url;
const automation = automationAsset.url;
const marketing = marketingAsset.url;
const crm = crmAsset.url;
const design = development;

type ContentNode = {
  type?: string;
  text?: string;
  attrs?: { level?: number };
  content?: ContentNode[];
};
export function articleText(content: string): string {
  try {
    const doc: ContentNode = JSON.parse(content);
    const text = (node: ContentNode): string =>
      [node.text ?? "", ...(node.content ?? []).map(text)].filter(Boolean).join(" ");
    if (doc.type === "doc") return text(doc);
  } catch {
    /* Legacy Markdown. */
  }
  return content
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#*_`>|]/g, " ");
}
export function articleStats(content: string) {
  const words = articleText(content).trim().split(/\s+/).filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.ceil(words / 200)) };
}
export function articleHeadings(content: string): string[] {
  try {
    const doc: ContentNode = JSON.parse(content);
    const headings: string[] = [];
    const visit = (node: ContentNode) => {
      if (node.type === "heading")
        headings.push((node.content ?? []).map((n) => n.text ?? "").join(""));
      (node.content ?? []).forEach(visit);
    };
    if (doc.type === "doc") {
      visit(doc);
      return headings;
    }
  } catch {
    /* Legacy Markdown. */
  }
  return [...content.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => m[1] ?? "");
}
export function articleCover(post: {
  coverImage?: string | null;
  title: string;
  tags?: string[] | null;
}): string {
  if (post.coverImage) return post.coverImage;
  const topic = `${post.title} ${(post.tags ?? []).join(" ")}`.toLowerCase();
  if (/crm/.test(topic)) return crm;
  if (/seo|market|growth/.test(topic)) return marketing;
  if (/\bai\b|automat/.test(topic)) return automation;
  if (/design|brand|ux/.test(topic)) return design;
  if (/seo|market|growth/.test(topic)) return marketing;
  return development;
}
