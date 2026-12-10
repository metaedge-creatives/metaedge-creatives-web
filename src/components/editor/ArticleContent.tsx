import { createElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { safeWebsiteLink } from "@/lib/website-config";
type Node = {
  type: string;
  text?: string;
  attrs?: Record<string, any>;
  marks?: { type: string; attrs?: Record<string, any> }[];
  content?: Node[];
};
export function readDocument(value: string): Node | null {
  try {
    const doc = JSON.parse(value);
    return doc?.type === "doc" && Array.isArray(doc.content) ? doc : null;
  } catch {
    return null;
  }
}
function render(n: Node, key: number): ReactNode {
  if (n.type === "text") {
    let t: ReactNode = n.text;
    for (const m of n.marks ?? []) {
      if (m.type === "link" && safeWebsiteLink(m.attrs?.href ?? ""))
        t = (
          <a href={m.attrs?.href} rel="noopener noreferrer">
            {t}
          </a>
        );
      else if (["bold", "italic", "strike", "code", "underline", "highlight"].includes(m.type))
        t = createElement(
          (
            {
              bold: "strong",
              italic: "em",
              strike: "s",
              code: "code",
              underline: "u",
              highlight: "mark",
            } as Record<string, string>
          )[m.type] ?? "span",
          null,
          t,
        );
    }
    return <span key={key}>{t}</span>;
  }
  if (n.type === "image")
    return safeWebsiteLink(n.attrs?.src ?? "") ? (
      <figure
        key={key}
        className={
          n.attrs?.size === "small"
            ? "mx-auto max-w-xs"
            : n.attrs?.size === "medium"
              ? "mx-auto max-w-lg"
              : "w-full"
        }
      >
        <img src={n.attrs?.src} alt={n.attrs?.alt ?? ""} title={n.attrs?.title} loading="lazy" />
        {n.attrs?.caption && (
          <figcaption className="mt-2 text-center text-sm text-muted-foreground">
            {String(n.attrs.caption)}
          </figcaption>
        )}
      </figure>
    ) : null;
  if (n.type === "hardBreak") return <br key={key} />;
  if (n.type === "horizontalRule") return <hr key={key} />;
  const children = n.content?.map(render);
  const tags: Record<string, string> = {
    paragraph: "p",
    bulletList: "ul",
    orderedList: "ol",
    listItem: "li",
    blockquote: "blockquote",
    codeBlock: "pre",
    doc: "div",
    table: "table",
    tableRow: "tr",
    tableCell: "td",
    tableHeader: "th",
  };
  const tag =
    n.type === "heading"
      ? `h${Math.max(1, Math.min(6, Number(n.attrs?.level) || 2))}`
      : (tags[n.type] ?? "div");
  return createElement(
    tag,
    {
      key,
      ...(n.type === "tableCell" || n.type === "tableHeader"
        ? {
            colSpan: Math.max(1, Math.min(20, Number(n.attrs?.colspan) || 1)),
            rowSpan: Math.max(1, Math.min(20, Number(n.attrs?.rowspan) || 1)),
          }
        : {}),
      className: ["left", "center", "right", "justify"].includes(n.attrs?.textAlign)
        ? `article-align-${n.attrs?.textAlign}`
        : undefined,
    },
    n.type === "table" ? <tbody>{children}</tbody> : children,
  );
}
export default function ArticleContent({ content }: { content: string }) {
  const doc = readDocument(content);
  return (
    <div className="article-content">
      {doc ? render(doc, 0) : <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>}
    </div>
  );
}
