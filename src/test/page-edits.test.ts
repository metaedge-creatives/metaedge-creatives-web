import { describe, expect, it } from "vitest";
import { applyPageEdits, createPageEditPreview, editableElement, readPageElement, elementSelector, validPageEdit } from "@/lib/page-edits";
import { readDocument } from "@/components/editor/ArticleContent";
describe("Existing page content editing", () => {
  it("changes a button label while retaining its icon and destination", () => {
    const root = document.createElement("main");
    root.innerHTML = '<a href="/contact"><svg></svg>Contact</a>';
    const link = root.querySelector("a");
    if (!link) throw new Error("Missing fixture");
    applyPageEdits(root, [
      { selector: elementSelector(link, root), text: "Discuss a project", href: "/about" },
    ]);
    expect(link.textContent).toBe("Discuss a project");
    expect(link.getAttribute("href")).toBe("/about");
    expect(link.children.length).toBe(1);
  });
  it("updates featured images and alternative text", () => {
    const root = document.createElement("main");
    root.innerHTML = '<img src="/old.png" alt="Old">';
    applyPageEdits(root, [
      { selector: "img", src: "https://images.example.com/product.png", alt: "Product preview" },
    ]);
    expect(root.querySelector("img")?.getAttribute("src")).toBe(
      "https://images.example.com/product.png",
    );
    expect(root.querySelector("img")?.getAttribute("alt")).toBe("Product preview");
  });
  it("can hide and restore a selected element", () => {
    const root = document.createElement("main");
    root.innerHTML = "<p>Content</p>";
    applyPageEdits(root, [{ selector: "p", hidden: true }]);
    expect(root.querySelector("p")?.hidden).toBe(true);
    applyPageEdits(root, [{ selector: "p", hidden: false }]);
    expect(root.querySelector("p")?.hidden).toBe(false);
  });
  it("rejects script URLs and protocol-relative image addresses", () => {
    expect(validPageEdit({ selector: "a", href: "javascript:alert(1)" })).toBe(false);
    expect(validPageEdit({ selector: "img", src: "//evil.test/x.png" })).toBe(false);
  });
  it("applies styles inside the actual iframe document", () => {
    const frame = document.createElement("iframe");
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    if (!doc) throw new Error("Missing iframe document");
    doc.body.innerHTML = '<main><p>Preview text</p></main>';
    const root = doc.querySelector("main");
    if (!root) throw new Error("Missing preview");
    applyPageEdits(root, [{ selector: "p", color: "#ff0000", fontSize: "32px" }]);
    expect(root.querySelector("p")?.style.fontSize).toBe("32px");
    expect(root.querySelector("p")?.style.color).toBe("rgb(255, 0, 0)");
    frame.remove();
  });
  it("replaces responsive image sources instead of leaving the old srcset active", () => {
    const root = document.createElement("main");
    root.innerHTML = '<picture><source srcset="/old-wide.png"><img src="/old.png" srcset="/old-2x.png 2x"></picture>';
    applyPageEdits(root, [{ selector: "img", src: "/replacement.png" }]);
    expect(root.querySelector("img")?.getAttribute("src")).toBe("/replacement.png");
    expect(root.querySelector("img")?.hasAttribute("srcset")).toBe(false);
    expect(root.querySelector("source")?.hasAttribute("srcset")).toBe(false);
  });
  it("selects linked images and nested text without selecting their outer link", () => {
    const root = document.createElement("main");
    root.innerHTML = '<a href="/about"><img src="/old.png"><span>About us</span></a>';
    const img = root.querySelector("img");
    const span = root.querySelector("span");
    if (!img || !span) throw new Error("Missing fixture");
    expect(editableElement(img, root)).toBe(img);
    expect(readPageElement(img, root).src).toBe("/old.png");
    expect(readPageElement(span, root).text).toBe("About us");
    expect(editableElement(span, root)).toBe(span);
  });
  it("resets text, styles and responsive images without reloading published changes", () => {
    const root = document.createElement("main");
    root.innerHTML = '<p style="font-size: 16px">Original</p><img src="/old.png" srcset="/old-2x.png 2x">';
    const preview = createPageEditPreview(root);
    preview([{ selector: "p", text: "Changed", fontSize: "30px", padding: "12px" }, { selector: "img", src: "/new.png" }]);
    expect(root.querySelector("p")?.style.padding).toBe("12px");
    preview([]);
    expect(root.querySelector("p")?.textContent).toBe("Original");
    expect(root.querySelector("p")?.style.fontSize).toBe("16px");
    expect(root.querySelector("img")?.getAttribute("srcset")).toBe("/old-2x.png 2x");
  });
  it("replaces direct text without duplicating fragments or removing nested formatting", () => {
    const root = document.createElement("main");
    root.innerHTML = '<p>Start <strong>formatted</strong> end</p>';
    applyPageEdits(root, [{ selector: "p", text: "New " }]);
    expect(root.querySelector("p")?.textContent).toBe("New formatted");
    expect(root.querySelector("strong")?.textContent).toBe("formatted");
  });
});
describe("Visual article document persistence", () => {
  it("round-trips rich text and inline image data without dropping formatting", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Article", marks: [{ type: "bold" }] }],
        },
        {
          type: "image",
          attrs: { src: "https://images.example.com/article.png", alt: "Article photo" },
        },
      ],
    };
    expect(readDocument(JSON.stringify(doc))).toEqual(doc);
  });
  it("preserves legacy Markdown as the fallback format", () => {
    expect(readDocument("## Article\n\n**Text**")).toBeNull();
  });
});
